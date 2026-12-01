import { Zip, ZipPassThrough } from "fflate";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { downloadBlob } from "@/lib/downloadBlob";
import type { ParticipantProjection } from "@/lib/type";
import { buildParticipantsPdf, type ParticipantExportCourse } from "./participantsPdf";

GlobalWorkerOptions.workerSrc = workerUrl;

const PNG_SCALE = 2;

function courseFolder({ id, label }: ParticipantExportCourse) {
  const name = label.replace(/[<>:"/\\|?*\p{Cc}]+/gu, "-").trim().slice(0, 100).replace(/[. ]+$/, "");
  return `${name || "Course"}-${id}/`;
}

function pngBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Impossible de créer l’image."));
        return;
      }
      blob.arrayBuffer().then((data) => resolve(new Uint8Array(data)), reject);
    }, "image/png");
  });
}

async function addCoursePages(
  rows: ParticipantProjection[],
  title: string,
  courses: readonly ParticipantExportCourse[],
  folder: string,
  addEntry: (name: string, data: Uint8Array) => void,
) {
  const doc = await buildParticipantsPdf(rows, { title, courses, includeCheckbox: false });
  const loadingTask = getDocument({ data: doc.output("arraybuffer") });
  const canvas = document.createElement("canvas");
  try {
    const pdf = await loadingTask.promise;
    const digits = Math.max(3, String(pdf.numPages).length);
    for (let number = 1; number <= pdf.numPages; number += 1) {
      const page = await pdf.getPage(number);
      const viewport = page.getViewport({ scale: PNG_SCALE });
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvas, viewport, background: "#fff" }).promise;
      const pageName = `page-${String(number).padStart(digits, "0")}.png`;
      addEntry(folder + pageName, await pngBytes(canvas));
      page.cleanup();
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    await loadingTask.destroy();
  }
}

export async function exportParticipantsImages(
  rows: ParticipantProjection[],
  { title, filename, courses, selectedCourseId }: {
    title: string;
    filename: string;
    courses: readonly ParticipantExportCourse[];
    selectedCourseId: number | "all";
  },
) {
  if (!rows.length) return;
  const groups = new Map<number, ParticipantProjection[]>();
  for (const row of rows) {
    const group = groups.get(row.courseId);
    if (group) group.push(row);
    else groups.set(row.courseId, [row]);
  }
  const selectedCourses = selectedCourseId === "all"
    ? courses
    : courses.filter((course) => course.id === selectedCourseId);
  const courseIds = new Set(selectedCourses.map((course) => course.id));
  if ([...groups.keys()].some((id) => !courseIds.has(id))) {
    throw new Error("Impossible d’associer les participants aux courses sélectionnées.");
  }

  const chunks: BlobPart[] = [];
  let zipError: Error | null = null;
  const zip = new Zip((error, chunk) => {
    if (error) zipError = error;
    else chunks.push(new Uint8Array(chunk));
  });
  function addEntry(name: string, data: Uint8Array) {
    const entry = new ZipPassThrough(name);
    zip.add(entry);
    entry.push(data, true);
    if (zipError) throw zipError;
  }

  try {
    for (const course of selectedCourses) {
      const folder = selectedCourseId === "all" ? courseFolder(course) : "";
      if (folder) addEntry(folder, new Uint8Array());
      const group = groups.get(course.id);
      if (group) await addCoursePages(group, title, [course], folder, addEntry);
    }
    zip.end();
    if (zipError) throw zipError;
    downloadBlob(new Blob(chunks, { type: "application/zip" }), filename);
  } finally {
    zip.terminate();
  }
}
