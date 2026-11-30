import type { ResultRow } from "../services/publicResults";

export type ResultSortKey = "rang" | "dossard" | "nom" | "prenom" | "temps" | "ecart";
export type ResultSort = { key: ResultSortKey; direction: "asc" | "desc" };
export type RankedResult = ResultRow & { seconds: number | null; ecart: number | null };

const alphabet = new Intl.Collator("fr", { sensitivity: "base" });
const bibOrder = new Intl.Collator("fr", { numeric: true, sensitivity: "base" });

function searchable(value: string | null): string {
  return (value ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("fr");
}

function parseDuration(value: string | null): number | null {
  const match = value?.trim().match(/^(\d+):([0-5]\d):([0-5]\d)$/);
  if (!match) return null;
  const seconds = Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
  return Number.isSafeInteger(seconds) ? seconds : null;
}

export function formatGap(seconds: number | null): string {
  if (seconds === null) return "—";
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return `+${parts.map((part) => String(part).padStart(2, "0")).join(":")}`;
}

export function prepareResults(
  rows: ResultRow[], query: string, genre: string, category: string, sort: ResultSort,
): RankedResult[] {
  const needle = searchable(query.trim());
  const filtered = rows
    .filter((row) =>
      (!genre || row.genre === genre) &&
      (!category || String(row.categorieId) === category) &&
      (!needle || [row.dossard, row.nom, row.prenom].some((value) => searchable(value).includes(needle))),
    )
    .map((row) => ({ ...row, seconds: parseDuration(row.temps) }));

  let leader: (typeof filtered)[number] | undefined;
  let leaderRank = Infinity;
  for (const row of filtered) {
    if (row.rang !== null && row.seconds !== null && row.rang < leaderRank) {
      leader = row;
      leaderRank = row.rang;
    }
  }

  const reference = leader?.seconds ?? null;
  return filtered
    .map((row) => ({
      ...row,
      ecart: row !== leader && row.rang !== null && row.seconds !== null && reference !== null
        ? row.seconds - reference
        : null,
    }))
    .sort((a, b) => compareResults(a, b, sort));
}

function compareResults(a: RankedResult, b: RankedResult, { key, direction }: ResultSort) {
  const left = key === "temps" ? a.seconds : a[key];
  const right = key === "temps" ? b.seconds : b[key];
  const leftMissing = left === null || (typeof left === "string" && !left.trim());
  const rightMissing = right === null || (typeof right === "string" && !right.trim());
  if (leftMissing || rightMissing) return Number(leftMissing) - Number(rightMissing);
  const comparison = typeof left === "number" && typeof right === "number"
    ? left - right
    : (key === "dossard" ? bibOrder : alphabet).compare(String(left), String(right));
  return direction === "asc" ? comparison : -comparison;
}
