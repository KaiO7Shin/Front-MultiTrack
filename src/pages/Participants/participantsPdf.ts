import jsPDF from "jspdf";
import autoTable, { type Styles } from "jspdf-autotable";
import { addPdfFooter, formatPdfNumber, PDF_FOOTER_MARGIN, PDF_TABLE_TOP_MARGIN } from "@/lib/pdfExport";
import type { ParticipantProjection } from "@/lib/type";

const NAVY: [number, number, number] = [15, 23, 43];
const MARGIN_X = 14;
/** Hauteur mini d’une ligne (mm). Le texte qui déborde agrandit la ligne. */
const ROW_HEIGHT = 10;
const COLUMNS = [
  { dataKey: "checkbox", header: "", cellWidth: 12, halign: "center" },
  { dataKey: "bib", header: "Dossard", cellWidth: 18, halign: "right" },
  { dataKey: "lastName", header: "Nom", cellWidth: 74, halign: "left" },
  { dataKey: "firstName", header: "Prénom", cellWidth: 56, halign: "left" },
  { dataKey: "gender", header: "Genre", cellWidth: 22, halign: "center" },
  { dataKey: "category", header: "Catégorie", cellWidth: 20, halign: "center" },
  { dataKey: "signature", header: "Signature", cellWidth: 64, halign: "left" },
] as const;
const IMAGE_COLUMNS = COLUMNS.slice(1, -1);
const IMAGE_COLUMN_WIDTHS: Partial<Record<(typeof COLUMNS)[number]["dataKey"], number>> = {
  lastName: 112,
  firstName: 94,
};
const ALPHABET = new Intl.Collator("fr", { sensitivity: "base" });

export type ParticipantExportCourse = { id: number; label: string; distanceKm?: number };

type DocumentOptions = {
  title: string;
  courses?: readonly ParticipantExportCourse[];
  format?: "pdf" | "img";
};

type CourseGroup = {
  courseId: number;
  courseLabel: string;
  rows: ParticipantProjection[];
};

export async function exportParticipantsPdf(
  rows: ParticipantProjection[],
  options: DocumentOptions & { filename: string },
) {
  if (rows.length === 0) return;
  const doc = await buildParticipantsPdf(rows, options);
  doc.save(options.filename);
}

export async function buildParticipantsPdf(
  rows: ParticipantProjection[],
  { title, courses = [], format = "pdf" }: DocumentOptions,
) {
  const groups = groupByCourse(rows);
  const compareParticipants = format === "img" ? compareByBib : compareByName;
  const distanceByCourse = new Map(courses.map(({ id, distanceKm }) => [id, distanceKm]));
  const doc = new jsPDF("l", "mm", "a4");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...NAVY);
  doc.text(title, MARGIN_X, 14);

  let startY = 20;

  for (const group of groups) {
    startY = ensureSpaceForSection(doc, startY, 24);
    const distance = distanceByCourse.get(group.courseId);
    const subtitle = typeof distance === "number" && Number.isFinite(distance)
      ? `${group.courseLabel} - ${formatPdfNumber(distance, { maximumFractionDigits: 20 })} km`
      : group.courseLabel;
    startY = drawCourseHeading(doc, subtitle, startY);
    group.rows.sort(compareParticipants);
    drawParticipantsTable(doc, group.rows, startY, format);
    startY = (doc.lastAutoTable?.finalY ?? startY) + 8;
  }

  await addPdfFooter(doc);
  return doc;
}

function groupByCourse(rows: ParticipantProjection[]): CourseGroup[] {
  const byCourse = new Map<number, CourseGroup>();

  for (const row of rows) {
    const courseId = row.courseId ?? Number.MAX_SAFE_INTEGER;
    const courseLabel = row.courseLibelle || row.nomCourse || "—";
    const existing = byCourse.get(courseId);
    if (existing) {
      existing.rows.push(row);
    } else {
      byCourse.set(courseId, { courseId, courseLabel, rows: [row] });
    }
  }

  return [...byCourse.values()].sort((a, b) => a.courseId - b.courseId);
}

function compareByName(a: ParticipantProjection, b: ParticipantProjection) {
  return ALPHABET.compare(a.nom, b.nom) || ALPHABET.compare(a.prenom, b.prenom);
}

function compareByBib(a: ParticipantProjection, b: ParticipantProjection) {
  const dossardA = parseDossard(a.numDossard);
  const dossardB = parseDossard(b.numDossard);
  if (dossardA != null && dossardB != null && dossardA !== dossardB) {
    return dossardA - dossardB;
  }
  return a.nom.localeCompare(b.nom, "fr") || a.prenom.localeCompare(b.prenom, "fr");
}

function parseDossard(value: string | undefined) {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  const n = Number.parseInt(trimmed, 10);
  return Number.isFinite(n) ? n : null;
}

function ensureSpaceForSection(doc: jsPDF, startY: number, neededHeight: number) {
  const pageHeight = doc.internal.pageSize.getHeight();
  if (startY + neededHeight <= pageHeight - PDF_FOOTER_MARGIN) return startY;
  doc.addPage();
  return PDF_TABLE_TOP_MARGIN;
}

function drawCourseHeading(doc: jsPDF, label: string, y: number) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text(label, MARGIN_X, y);
  return y + 5;
}

function drawParticipantsTable(
  doc: jsPDF,
  rows: ParticipantProjection[],
  startY: number,
  format: NonNullable<DocumentOptions["format"]>,
) {
  const columns = format === "img" ? IMAGE_COLUMNS : COLUMNS;
  const columnStyles: Record<number, Partial<Styles>> = Object.fromEntries(
    columns.map(({ dataKey, cellWidth, halign }, index) => [
      index,
      { cellWidth: format === "img" ? (IMAGE_COLUMN_WIDTHS[dataKey] ?? cellWidth) : cellWidth, halign },
    ]),
  );
  autoTable(doc, {
    startY,
    theme: "grid",
    head: [columns.map(({ header }) => header)],
    body: rows.map((p) => {
      const cells = {
        checkbox: "",
        bib: p.numDossard?.trim() || "—",
        lastName: p.nom || "—",
        firstName: p.prenom || "—",
        gender: p.genre || "—",
        category: p.aliasCategorie || "—",
        signature: "",
      };
      return columns.map(({ dataKey }) => cells[dataKey]);
    }),
    margin: { top: PDF_TABLE_TOP_MARGIN, left: MARGIN_X, right: MARGIN_X, bottom: PDF_FOOTER_MARGIN },
    styles: {
      fontSize: 9,
      cellPadding: { top: 1.6, bottom: 1.6, left: 2, right: 2 },
      minCellHeight: ROW_HEIGHT,
      valign: "middle",
      overflow: "linebreak",
      textColor: NAVY,
      lineColor: [210, 214, 220],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: NAVY,
      textColor: 255,
      fontStyle: "bold",
      minCellHeight: 7,
      valign: "middle",
    },
    columnStyles,
    didParseCell: (data) => {
      const column = columns[data.column.index];
      if (data.section === "head" && column && column.dataKey !== "checkbox") {
        data.cell.styles.halign = column.halign;
      }
    },
    didDrawCell: (data) => {
      if (columns[data.column.index]?.dataKey !== "checkbox") return;
      if (data.section !== "head" && data.section !== "body") return;
      drawCheckbox(
        doc,
        data.cell,
        data.section === "head" ? [255, 255, 255] : NAVY,
      );
    },
  });
}

function drawCheckbox(
  doc: jsPDF,
  cell: { x: number; y: number; width: number; height: number },
  stroke: [number, number, number],
) {
  const size = 3.2;
  const x = cell.x + (cell.width - size) / 2;
  const y = cell.y + (cell.height - size) / 2;
  doc.setDrawColor(...stroke);
  doc.setLineWidth(0.4);
  doc.rect(x, y, size, size);
}

declare module "jspdf" {
  interface jsPDF {
    lastAutoTable?: { finalY: number };
  }
}
