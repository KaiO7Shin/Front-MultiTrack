import { API, apiRequest } from "@multitrack/api-client";
import type { RenderResponse } from "@multitrack/types";

export type ResultRow = {
  rang: number | null;
  dossard: string | null;
  nom: string | null;
  prenom: string | null;
  categorieId: number | null;
  categorieAlias: string | null;
  genre: string | null;
  temps: string | null;
  cltGenre: number | null;
  cltCategorie: number | null;
  statut: string | null;
};

export async function loadPublicResults(courseId: number, signal: AbortSignal) {
  const payload = await apiRequest<RenderResponse<ResultRow[]>>(
    API.publicClassement(courseId),
    { signal, cache: "no-store" },
  );
  if (!Array.isArray(payload.data)) {
    throw new Error(payload.message || "Impossible de charger les résultats.");
  }
  return payload.data;
}

export type AccountCourseResults = {
  courseId: number;
  courseLibelle: string;
  lignes: ResultRow[];
};

export async function loadAccountResults(signal: AbortSignal) {
  const payload = await apiRequest<RenderResponse<AccountCourseResults[]>>(
    API.myResults, { signal, cache: "no-store" },
  );
  if (!Array.isArray(payload.data)) {
    throw new Error(payload.message || "Impossible de charger vos résultats.");
  }
  return payload.data;
}
