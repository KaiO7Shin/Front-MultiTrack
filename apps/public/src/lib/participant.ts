import { EVENT_INFO } from "../data/catalog";
import type { Runner, RunnerDraft } from "../types";
import { needsPartnerTShirt, partnerTShirtChoiceMessage } from "./duoCourses";
import { isValidPhone } from "./utils";
import type { RegistrationFileKey } from "./registrationDraftStorage";

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const FILE_SIGNATURES = new Map<string, number[]>([
  ["pdf", [0x25, 0x50, 0x44, 0x46]],
  ["png", [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
  ["jpg", JPEG_SIGNATURE],
  ["jpeg", JPEG_SIGNATURE],
]);
const REGISTRATION_FILES = {
  identityFile: { maxBytes: 5 * 1024 * 1024, label: "La pièce d’identité" },
  medicalFile: { maxBytes: 10 * 1024 * 1024, label: "Le certificat médical" },
  parentalFile: { maxBytes: 5 * 1024 * 1024, label: "L’autorisation parentale" },
};

/** Mineur TBB : né en (année de l’événement − 17) ou après. Ex. 2026 → ≥ 2009. */
export function isMinor(birthDate: string, eventDate = EVENT_INFO.date) {
  if (!birthDate) return false;
  const birthYear = Number.parseInt(birthDate.slice(0, 4), 10);
  const eventYear = Number.parseInt(eventDate.slice(0, 4), 10);
  if (!Number.isFinite(birthYear) || !Number.isFinite(eventYear)) return false;
  return birthYear >= eventYear - 17;
}

export function participantFullName(runner: Pick<Runner, "lastName" | "firstName">) {
  return [runner.lastName, runner.firstName].filter((part) => part.trim()).join(" ").trim() || "—";
}

export function getAgeOnEvent(birthDate: string, eventDate = EVENT_INFO.date) {
  const birth = new Date(birthDate);
  const event = new Date(eventDate);
  let age = event.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    event.getMonth() < birth.getMonth() ||
    (event.getMonth() === birth.getMonth() && event.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

export function getCategory(birthDate: string, gender: string) {
  if (!birthDate) return "";
  const age = getAgeOnEvent(birthDate);
  const band = age < 16 ? "Cadet" : age < 18 ? "Junior" : age < 40 ? "Senior" : "Master";
  if (gender === "Femme") return `${band} Femme`;
  if (gender === "Homme") return `${band} Homme`;
  return band;
}

export function isDraftComplete(draft: RunnerDraft) {
  return Boolean(
    draft.firstName.trim() &&
    draft.lastName.trim() &&
    draft.birthDate &&
    draft.gender &&
    draft.courseId &&
    draft.identityFile &&
    draft.tshirtSize &&
    (!needsPartnerTShirt(draft.race) || draft.tshirtSizeBinome) &&
    draft.emergencyContactName.trim() &&
    isValidPhone(draft.emergencyContactPhone),
  );
}

export type RegistrationEditInput = {
  courseId: number;
  lastName: string;
  firstName: string;
  birthDate: string;
  gender: string;
  race: string;
  tshirtSize: string;
  tshirtSizeBinome: string;
  identityFile: File | null;
  medicalFile: File | null;
  parentalFile: File | null;
  emergencyContactName: string;
  emergencyContactPhone: string;
};

/** Mêmes contraintes que la création, sans pièce d’identité obligatoire. */
export function validateRegistrationEdit(input: RegistrationEditInput): string | null {
  if (!input.courseId) return "Choisissez une course.";
  if (!input.lastName.trim()) return "Saisissez le nom du participant.";
  if (input.lastName.trim().length > 100) return "Le nom ne doit pas dépasser 100 caractères.";
  if (!input.firstName.trim()) return "Saisissez le prénom du participant.";
  if (input.firstName.trim().length > 75) return "Le prénom ne doit pas dépasser 75 caractères.";
  if (!input.birthDate) return "Saisissez la date de naissance.";
  if (input.birthDate >= new Date().toISOString().slice(0, 10)) {
    return "La date de naissance doit être dans le passé.";
  }
  if (!input.gender) return "Choisissez un genre.";
  if (input.identityFile) {
    const identityError = validateRegistrationFileMetadata("identityFile", input.identityFile);
    if (identityError) return identityError;
  }
  if (input.medicalFile) {
    const medicalError = validateRegistrationFileMetadata("medicalFile", input.medicalFile);
    if (medicalError) return medicalError;
  }
  if (isMinor(input.birthDate) && input.parentalFile) {
    const parentalError = validateRegistrationFileMetadata("parentalFile", input.parentalFile);
    if (parentalError) return parentalError;
  }
  if (!input.tshirtSize) return "Choisissez une taille de t-shirt.";
  if (needsPartnerTShirt(input.race) && !input.tshirtSizeBinome) {
    return partnerTShirtChoiceMessage(input.race);
  }
  if (!input.emergencyContactName.trim()) return "Saisissez le nom du contact d’urgence.";
  if (input.emergencyContactName.trim().length > 175) {
    return "Le nom du contact d’urgence ne doit pas dépasser 175 caractères.";
  }
  if (!isValidPhone(input.emergencyContactPhone)) {
    return "Saisissez un numéro de téléphone valide pour le contact d’urgence.";
  }
  return null;
}

export function validateDraft(draft: RunnerDraft): string | null {
  if (!draft.lastName.trim()) return "Saisissez le nom du participant.";
  if (!draft.firstName.trim()) return "Saisissez le prénom du participant.";
  if (!draft.birthDate) return "Saisissez la date de naissance.";
  if (!draft.gender) return "Choisissez un genre.";
  if (!draft.courseId) return "Choisissez une course.";
  if (!draft.identityFile) return "La pièce d’identité est obligatoire.";
  const identityError = validateRegistrationFileMetadata("identityFile", draft.identityFile);
  if (identityError) return identityError;
  if (draft.medicalFile) {
    const medicalError = validateRegistrationFileMetadata("medicalFile", draft.medicalFile);
    if (medicalError) return medicalError;
  }
  if (isMinor(draft.birthDate) && draft.parentalFile) {
    const parentalError = validateRegistrationFileMetadata("parentalFile", draft.parentalFile);
    if (parentalError) return parentalError;
  }
  if (!draft.tshirtSize) return "Choisissez une taille de t-shirt.";
  if (needsPartnerTShirt(draft.race) && !draft.tshirtSizeBinome) {
    return partnerTShirtChoiceMessage(draft.race);
  }
  if (!draft.emergencyContactName.trim()) return "Saisissez le nom du contact d’urgence.";
  if (!isValidPhone(draft.emergencyContactPhone)) {
    return "Saisissez un numéro de téléphone valide pour le contact d’urgence.";
  }
  return null;
}

function fileSignature(file: File) {
  const name = file.name.trim();
  const dot = name.lastIndexOf(".");
  return dot < 0 ? undefined : FILE_SIGNATURES.get(name.slice(dot + 1).toLowerCase());
}

export function validateRegistrationFileMetadata(key: RegistrationFileKey, file: File): string | null {
  const { maxBytes, label } = REGISTRATION_FILES[key];
  if (!fileSignature(file)) return invalidFormat(label);
  if (file.size === 0) return `${label} est vide. Choisissez un autre fichier.`;
  if (file.size > maxBytes) {
    return `${label} dépasse ${maxBytes / (1024 * 1024)} Mo. Choisissez un fichier plus léger.`;
  }
  return null;
}

function invalidFormat(label: string) {
  return `${label} : format de fichier refusé. Exportez le document en PDF, JPG/JPEG ou PNG, puis remplacez le fichier.`;
}

export async function validateRegistrationFiles(
  identityFile: File | null,
  medicalFile: File | null,
  parentalFile: File | null,
): Promise<string | null> {
  const files = [
    ["identityFile", identityFile],
    ["medicalFile", medicalFile],
    ["parentalFile", parentalFile],
  ] as const;

  for (const [key, file] of files) {
    if (!file) continue;
    const { label } = REGISTRATION_FILES[key];
    const error = validateRegistrationFileMetadata(key, file);
    if (error) return error;
    const signature = fileSignature(file);
    if (!signature) return invalidFormat(label);

    let bytes: Uint8Array;
    try {
      bytes = new Uint8Array(await file.slice(0, signature.length).arrayBuffer());
    } catch {
      return `${label} ne peut pas être lu. Sélectionnez de nouveau le fichier.`;
    }
    if (!signature.every((value, index) => value === bytes[index])) return invalidFormat(label);
  }
  return null;
}

export function draftToRunner(draft: RunnerDraft): Runner {
  return {
    id: Date.now(),
    firstName: draft.firstName.trim(),
    lastName: draft.lastName.trim(),
    birthDate: draft.birthDate,
    gender: draft.gender,
    category: getCategory(draft.birthDate, draft.gender),
    race: draft.race,
    identityDocument: draft.identityFile?.name ?? "",
    medicalCertificate: draft.medicalFile?.name ?? "",
    parentalAuthorization: isMinor(draft.birthDate) ? draft.parentalFile?.name || undefined : undefined,
    tshirtSize: draft.tshirtSize,
    tshirtSizeBinome: draft.tshirtSizeBinome || undefined,
    emergencyContactName: draft.emergencyContactName.trim(),
    emergencyContactPhone: draft.emergencyContactPhone,
  };
}
