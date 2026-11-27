export interface RenderResponse<T> {
  code: number;
  data?: T;
  message?: string;
  error?: string;
}

export interface CourseListItem {
  id: number;
  libelle: string;
  distance: number;
  denivele_positif: number;
  tarif: number | null;
  description: string | null;
  type_course: string;
}

export interface CategoryListItem {
  id: number;
  libelle: string;
  alias: string;
  age_min: number | null;
  age_max: number | null;
}

export interface EligibleCategoryItem {
  categorie_id?: number;
  libelle_categorie: string;
}

export interface CourseEligibleCategories {
  course_id?: number;
  libelle_course: string;
  nom_course: string;
  categories_eligibles: EligibleCategoryItem[];
}

export interface EventInformation {
  name?: string;
  title?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  location?: string;
}

export interface PublicRace {
  id: number | string;
  label?: string;
  status?: string;
  type?: string;
  distance?: number;
  elevation?: number;
  startAt?: string;
  nomSequence?: string;
  dureeBarriereHoraire?: string;
  tarif?: number;
  description?: string;
}

export interface Account {
  id?: number | string;
  username?: string;
  email: string;
  phone?: string;
}

export interface User {
  id?: number | string;
  email: string;
  displayName?: string;
  role?: string;
  enabled?: boolean;
  phone?: string;
}

export interface AuthResponse {
  token?: string;
  accessToken?: string;
  user?: User;
  account?: Account;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  phone: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UpdateAccountRequest {
  username: string;
  email: string;
  phone: string;
  password?: string;
}

export interface Registration {
  id: number | string;
  courseId?: number | string;
  courseLabel?: string;
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  gender?: string;
  genderId?: number;
  tShirtSize?: string;
  tShirtSizeId?: number;
  tShirtSizeBinome?: string;
  tShirtSizeBinomeId?: number;
  identityDocumentUrl?: string;
  medicalCertificateUrl?: string;
  parentalAuthorizationUrl?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  phone?: string;
  accountId?: number | string;
  accountEmail?: string;
  accountPhone?: string;
  accountDisplayName?: string;
  status?: string;
  createdAt?: string;
  paymentMethod?: string;
  paymentReference?: string;
  totalAmount?: number;
}

export interface CreateRegistrationRequest {
  courseId: number;
  lastName: string;
  firstName?: string;
  birthDate: string;
  genderId: number;
  tShirtSizeId: number;
  tShirtSizeBinomeId?: number;
  identityDocumentUrl?: string;
  medicalCertificateUrl?: string;
  parentalAuthorizationUrl?: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  status?: string;
}

export interface InscriptionResponse {
  id: number;
  courseId: number;
  courseLabel: string;
  firstName?: string;
  lastName: string;
  birthDate: string;
  genderId: number;
  gender: string;
  tShirtSizeId: number;
  tShirtSize: string;
  tShirtSizeBinomeId?: number | null;
  tShirtSizeBinome?: string | null;
  identityDocumentUrl?: string | null;
  medicalCertificateUrl?: string | null;
  parentalAuthorizationUrl?: string | null;
  emergencyContactName: string;
  emergencyContactPhone: string;
  status: string;
  submittedAt?: string | null;
  paymentMethod: string;
  paymentReference: string;
  totalAmount: number;
  /** Dossard du participant lié, renseigné après validation. */
  numDossard?: string | null;
  /** Libellé de catégorie du participant lié, renseigné après validation. */
  category?: string | null;
  /** identite / certificat / autorisation → EN_COURS ou ECHEC tant que Drive n’a pas fini. */
  documentStates?: Partial<Record<"identite" | "certificat" | "autorisation", string>> | null;
  /** Dernier motif du log « Refusée ». Absent ou vide hors de ce statut. */
  refusalComment?: string | null;
}

export interface OrganizerDashboard {
  raceCount?: number;
  registrationCount?: number;
  pendingValidationCount?: number;
  validatedCount?: number;
  refusedCount?: number;
}

export {
  INSCRIPTION_STATUS,
  inscriptionStatusPresentation,
  type InscriptionStatusPresentation,
  type InscriptionStatusTone,
} from "./inscriptionStatus";


const courseDistanceFormat = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 20 });

export function formatCourseOptionLabel(name: string, distance?: number | null): string {
  return typeof distance === "number" && Number.isFinite(distance)
    ? `${name} - ${courseDistanceFormat.format(distance)} km`
    : name;
}
