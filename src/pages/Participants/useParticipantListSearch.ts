import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { searchParticipants } from "@/services/participants";
import type { ParticipantProjection } from "@/lib/type";
import { ALL_STATUTS, type ParticipantListSource } from "./participantListSource";

type UseParticipantListSearchArgs = {
  source: ParticipantListSource;
  courseId: number | "all";
  categoryId: number | "all";
  gender: string;
  status: string;
};

export function useParticipantListSearch({
  source,
  courseId,
  categoryId,
  gender,
  status,
}: UseParticipantListSearchArgs) {
  const params = useMemo(() => ({
    source,
    courseId: courseId === "all" ? undefined : courseId,
    categorieId: source === "PARTICIPANT" && categoryId !== "all" ? categoryId : undefined,
    genre: gender === "all" ? undefined : gender,
    statut: !status || status === ALL_STATUTS ? undefined : status,
  }), [source, courseId, categoryId, gender, status]);
  const [rows, setRows] = useState<ParticipantProjection[]>([]);
  const [completedParams, setCompletedParams] = useState<typeof params | null>(null);
  const [error, setError] = useState<string | null>(null);
  const requestSequence = useRef(0);
  const activeParams = useRef(params);

  const reload = useCallback(async () => {
    const requestedParams = activeParams.current;
    const request = ++requestSequence.current;
    setCompletedParams(null);
    setError(null);
    try {
      const data = await searchParticipants(requestedParams);
      if (request === requestSequence.current) setRows(data);
    } catch (err: unknown) {
      if (request !== requestSequence.current) return;
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      setRows([]);
      setError(
        e.response?.data?.message || e.message || "Impossible de charger la liste."
      );
    } finally {
      if (request === requestSequence.current) setCompletedParams(requestedParams);
    }
  }, []);

  useEffect(() => {
    activeParams.current = params;
    void reload();
    return () => {
      requestSequence.current += 1;
    };
  }, [params, reload]);

  return { rows, loading: completedParams !== params, error, setError, reload };
}

/** Recherche libre côté client : id, dossard, nom, prénom. */
export function filterParticipantsByQuery(
  rows: ParticipantProjection[],
  query: string
): ParticipantProjection[] {
  const q = query.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((p) => {
    const id = String(p.id);
    const dossard = (p.numDossard || "").trim().toLowerCase();
    const nom = (p.nom || "").toLowerCase();
    const prenom = (p.prenom || "").toLowerCase();
    return (
      id.includes(q) ||
      (dossard.length > 0 && dossard.includes(q)) ||
      nom.includes(q) ||
      prenom.includes(q)
    );
  });
}
