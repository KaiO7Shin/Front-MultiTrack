import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download } from "lucide-react";
import { Alert } from "@/components/ui/feedback";
import type { ParticipantProjection } from "@/lib/type";
import type { ParticipantListSource } from "./participantListSource";
import { exportParticipantsPdf, type ParticipantExportCourse } from "./participantsPdf";

export function ParticipantsExportMenu({
  rows, courses, selectedCourseId, source, loading,
}: {
  rows: ParticipantProjection[];
  courses: readonly ParticipantExportCourse[];
  selectedCourseId: number | "all";
  source: ParticipantListSource;
  loading: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);
  const disabled = loading || exporting || rows.length === 0;

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  async function runExport(format: "PDF" | "IMG") {
    if (disabled || busy.current) return;
    trigger.current?.focus();
    setOpen(false);
    busy.current = true;
    setExporting(true);
    setError(null);
    const title = source === "INSCRIPTION" ? "Liste des inscriptions" : "Liste des participants";
    const baseName = source === "INSCRIPTION" ? "inscriptions" : "participants";
    try {
      if (format === "PDF") {
        await exportParticipantsPdf(rows, { title, courses, filename: `${baseName}.pdf` });
      } else {
        const { exportParticipantsImages } = await import("./participantsImages");
        await exportParticipantsImages(rows, {
          title, courses, selectedCourseId, filename: `${baseName}.zip`,
        });
      }
    } catch {
      setError(`Impossible de préparer l’export ${format}. Réessayez.`);
    } finally {
      busy.current = false;
      setExporting(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div
        className="relative"
        ref={root}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            event.preventDefault();
            setOpen(false);
            trigger.current?.focus();
          }
        }}
      >
        <button
          ref={trigger}
          type="button"
          onClick={() => setOpen((current) => !current)}
          disabled={disabled}
          aria-expanded={open && !disabled}
          className="btn-secondary px-3 py-2 text-sm disabled:opacity-40"
        >
          <Download className="h-4 w-4" aria-hidden />
          Exporter
          <ChevronDown className="h-4 w-4" aria-hidden />
        </button>
        {open && !disabled && (
          <div className="absolute right-0 z-20 mt-1 min-w-28 rounded-lg border border-border bg-white py-1 shadow-lg">
            {(["PDF", "IMG"] as const).map((format) => (
              <button
                key={format}
                type="button"
                className="block w-full px-3 py-2 text-left text-sm text-foreground hover:bg-muted focus-visible:bg-muted"
                onClick={() => void runExport(format)}
              >
                {format}
              </button>
            ))}
          </div>
        )}
      </div>
      {exporting && <span role="status" className="text-sm text-slate-500">Préparation de l’export…</span>}
      {error && <Alert variant="error" role="alert">{error}</Alert>}
    </div>
  );
}
