import { formatCourseOptionLabel } from "@multitrack/types";
import { ApiError, toErrorMessage } from "@multitrack/api-client";
import { useEffect, useMemo, useState } from "react";
import { Field } from "../components/form";
import { Page } from "../components/Layout";
import { LoadingOverlay } from "../components/LoadingOverlay";
import { useCourses } from "../hooks/useCourses";
import { usePublicFlags } from "../hooks/usePublicFlags";
import { loadPublicResults, type ResultRow } from "../services/publicResults";
import { hidePublicResults } from "../services/publicSite";
import { InscritsPager } from "./InscritsPager";
import { pageOf, type PageSizeOption } from "./inscritsView";
import { ResultsTable } from "./ResultsTable";
import { prepareResults, type ResultSort, type ResultSortKey } from "./resultsView";
import "./results.css";

const DEFAULT_SORT: ResultSort = { key: "rang", direction: "asc" };
const RESULT_LABELS = { singular: "résultat", plural: "résultats" };

export function ResultsPage() {
  const { flags, ready, error: flagsError } = usePublicFlags(true);
  const published = flags?.pubResultat === true;

  return (
    <Page title="Résultats" intro="Classement et temps de course." compact>
      <LoadingOverlay visible={!ready} />
      {flagsError && <p className="form-error" role="alert">{flagsError}</p>}
      {ready && !published && !flagsError && (
        <p className="form-error" role="status">Résultats non publiés.</p>
      )}
      {published && <PublishedResults />}
    </Page>
  );
}

function PublishedResults() {
  const { courses, loading: coursesLoading, error: coursesError } = useCourses();
  const [courseId, setCourseId] = useState("");
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeOption>(20);
  const [rows, setRows] = useState<ResultRow[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!courseId) return;
    const controller = new AbortController();
    loadPublicResults(Number(courseId), controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setRows(data);
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        if (reason instanceof ApiError && reason.status === 404) {
          hidePublicResults();
          return;
        }
        setError(toErrorMessage(reason));
      });
    return () => controller.abort();
  }, [courseId]);

  const { genres, categories } = useMemo(() => {
    const genres = new Set<string>();
    const categories = new Map<number, string>();
    for (const row of rows ?? []) {
      if (row.genre) genres.add(row.genre);
      if (row.categorieId !== null && row.categorieAlias) {
        categories.set(row.categorieId, row.categorieAlias);
      }
    }
    return {
      genres: [...genres].sort((a, b) => a.localeCompare(b, "fr")),
      categories: [...categories].sort((a, b) => a[1].localeCompare(b[1], "fr")),
    };
  }, [rows]);

  const filtered = useMemo(
    () => prepareResults(rows ?? [], query, genre, category, sort),
    [rows, query, genre, category, sort],
  );
  const current = pageOf(filtered, page, pageSize, RESULT_LABELS);

  function changeCourse(next: string) {
    setCourseId(next);
    setRows(null);
    setError("");
    setQuery("");
    setGenre("");
    setCategory("");
    setSort(DEFAULT_SORT);
    setPage(1);
  }

  function changeSort(key: ResultSortKey) {
    setSort((previous) => ({
      key,
      direction: previous.key === key && previous.direction === "asc" ? "desc" : "asc",
    }));
    setPage(1);
  }

  return (
    <>
      <LoadingOverlay visible={coursesLoading || Boolean(courseId && !rows && !error)} />
      {(coursesError || error) && <p className="form-error" role="alert">{coursesError || error}</p>}
      <div className="results-toolbar">
        <Field label="Course">
          <select value={courseId} required disabled={coursesLoading} onChange={(event) => changeCourse(event.target.value)}>
            <option value="">Choisir une course</option>
            {courses.map((course) => <option key={course.id} value={course.id}>{formatCourseOptionLabel(course.libelle, course.distance)}</option>)}
          </select>
        </Field>
        <Field label="Recherche">
          <input
            type="search" value={query} placeholder="Nom, prénom ou dossard"
            disabled={!rows}
            onChange={(event) => { setQuery(event.target.value); setPage(1); }}
          />
        </Field>
        <Field label="Genre">
          <select value={genre} disabled={!rows} onChange={(event) => { setGenre(event.target.value); setPage(1); }}>
            <option value="">Tous genres</option>
            {genres.map((value) => <option key={value}>{value}</option>)}
          </select>
        </Field>
        <Field label="Catégorie">
          <select value={category} disabled={!rows} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
            <option value="">Toutes catégories</option>
            {categories.map(([id, alias]) => <option key={id} value={id}>{alias}</option>)}
          </select>
        </Field>
      </div>
      {!courseId && !coursesLoading && !coursesError && (
        <p className="section-lead">Choisissez une course pour afficher les résultats.</p>
      )}
      {rows && (
        <>
          <ResultsTable
            rows={current.slice} sort={sort} onSort={changeSort}
            emptyLabel={rows.length ? "Aucun résultat ne correspond à ces filtres." : "Aucun résultat pour cette course."}
          />
          {filtered.length > 0 && (
            <InscritsPager
              page={current.page} pages={current.pages} label={current.label} pageSize={pageSize}
              onPage={setPage} onPageSize={(size) => { setPageSize(size); setPage(1); }}
            />
          )}
        </>
      )}
    </>
  );
}
