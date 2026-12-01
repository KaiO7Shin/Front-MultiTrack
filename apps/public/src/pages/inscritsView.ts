import { compareTableValues, type TableSort } from "../lib/tableSort";
import type { PublicInscrit } from "../services/publicSite";

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100, 500] as const;
export type PageSizeOption = (typeof PAGE_SIZE_OPTIONS)[number] | "all";
export type InscritSortKey = Exclude<keyof PublicInscrit, "course">;
export type InscritSort = TableSort<InscritSortKey>;

export function filterInscrits(rows: PublicInscrit[], query: string) {
  const needle = query.trim().toLocaleLowerCase("fr");
  if (!needle) return rows;
  return rows.filter((row) =>
    [row.nom, row.prenom, row.dossard].some((value) =>
      value.toLocaleLowerCase("fr").includes(needle),
    ),
  );
}

export function sortInscrits(rows: PublicInscrit[], sort: InscritSort | null) {
  if (!sort) return rows;
  return [...rows].sort((a, b) => compareTableValues(a[sort.key], b[sort.key], sort));
}

export function pageOf<T>(
  rows: T[],
  page: number,
  pageSize: PageSizeOption,
  labels = { singular: "inscrit", plural: "inscrits" },
) {
  if (rows.length === 0) {
    return { page: 1, pages: 1, slice: rows, label: `0 ${labels.singular}` };
  }
  if (pageSize === "all") {
    const label = `${rows.length} ${rows.length > 1 ? labels.plural : labels.singular}`;
    return { page: 1, pages: 1, slice: rows, label };
  }
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(Math.max(page, 1), pages);
  const start = (current - 1) * pageSize;
  const slice = rows.slice(start, start + pageSize);
  const to = start + slice.length;
  return {
    page: current,
    pages,
    slice,
    label: `${start + 1}–${to} sur ${rows.length}`,
  };
}
