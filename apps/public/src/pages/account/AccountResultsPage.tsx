import { ApiError, toErrorMessage } from "@multitrack/api-client";
import { useEffect, useState } from "react";
import { LoadingOverlay } from "../../components/LoadingOverlay";
import { usePublicFlags } from "../../hooks/usePublicFlags";
import { loadAccountResults, type AccountCourseResults } from "../../services/publicResults";
import { hidePublicResults } from "../../services/publicSite";
import { ResultsTable } from "../ResultsTable";
import "../results.css";

export function AccountResultsPage() {
  const { flags, ready, error } = usePublicFlags(true);
  return (
    <div className="account-content">
      <h2>Mes résultats</h2>
      <LoadingOverlay visible={!ready} />
      {error && <p className="form-error" role="alert">{error}</p>}
      {flags && (flags.pubResultat
        ? <PublishedAccountResults />
        : <p role="status">Résultats non publiés.</p>)}
    </div>
  );
}

function PublishedAccountResults() {
  const [courses, setCourses] = useState<AccountCourseResults[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    loadAccountResults(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setCourses(data);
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
  }, []);

  if (error) return <p className="form-error" role="alert">{error}</p>;
  if (!courses) return <LoadingOverlay visible />;
  if (!courses.length) return <p role="status">Aucun résultat pour vos inscriptions.</p>;
  return courses.map((course) => (
    <section key={course.courseId}>
      <h3>{course.courseLibelle}</h3>
      <ResultsTable courseLabel={course.courseLibelle} rows={course.lignes} />
    </section>
  ));
}
