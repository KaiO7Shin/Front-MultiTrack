import { API, apiRequest } from "@multitrack/api-client";
import type { RenderResponse } from "@multitrack/types";

export type PublicFlags = {
  finInscription: boolean;
  pubInscrits: boolean;
  pubResultat: boolean;
};

export type PublicInscrit = {
  dossard: string;
  nom: string;
  prenom: string;
  course: string;
  genre: string;
  categorie: string;
};

let flagsCache: PublicFlags | undefined;
const flagEvents = new EventTarget();
let flagsRequest: Promise<PublicFlags> | undefined;

const inscritsCache = new Map<number, PublicInscrit[]>();
const inscritsRequests = new Map<number, Promise<PublicInscrit[]>>();

function publishFlags(flags: PublicFlags) {
  flagsCache = flags;
  flagEvents.dispatchEvent(new CustomEvent("flags", { detail: flags }));
}

export function onPublicFlagsChange(listener: (flags: PublicFlags) => void) {
  const handleChange = (event: Event) => listener((event as CustomEvent<PublicFlags>).detail);
  flagEvents.addEventListener("flags", handleChange);
  return () => flagEvents.removeEventListener("flags", handleChange);
}

export function hidePublicResults() {
  if (flagsCache?.pubResultat) publishFlags({ ...flagsCache, pubResultat: false });
}

export function loadPublicFlags(refresh = false): Promise<PublicFlags> {
  if (!refresh && flagsCache) return Promise.resolve(flagsCache);
  flagsRequest ??= apiRequest<RenderResponse<PublicFlags>>(API.publicParametres, { cache: "no-store" })
    .then((payload) => {
      if (!payload.data) {
        throw new Error(payload.message || "Impossible de lire les paramètres.");
      }
      publishFlags(payload.data);
      return payload.data;
    })
    .finally(() => {
      flagsRequest = undefined;
    });
  return flagsRequest;
}

export function loadInscrits(courseId: number): Promise<PublicInscrit[]> {
  const cached = inscritsCache.get(courseId);
  if (cached) return Promise.resolve(cached);
  const running = inscritsRequests.get(courseId);
  if (running) return running;

  const request = apiRequest<RenderResponse<PublicInscrit[]>>(
    `${API.publicInscrits}?courseId=${courseId}`,
  )
    .then((payload) => {
      if (!payload.data) {
        throw new Error(payload.message || "Impossible de charger les inscrits.");
      }
      inscritsCache.set(courseId, payload.data);
      return payload.data;
    })
    .finally(() => {
      inscritsRequests.delete(courseId);
    });
  inscritsRequests.set(courseId, request);
  return request;
}
