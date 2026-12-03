import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Alert, EmptyState, PageLoading } from "@/components/ui/feedback";
import { formatPhone } from "@/pages/Participants/detailShared";
import { fetchRapprochementDetail } from "@/services/dashboard";
import type { RapprochementDetail } from "./dashboardTypes";
import { formatCount, formatDashboardDate } from "./dashboardView";

export function RapprochementDetailPage() {
  const { courseId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const moyenPaiement = searchParams.get("moyenPaiement") ?? "";
  return <RapprochementDetailContent key={JSON.stringify([courseId, moyenPaiement])} courseId={courseId} moyenPaiement={moyenPaiement} />;
}

function RapprochementDetailContent({ courseId, moyenPaiement }: { courseId: string; moyenPaiement: string }) {
  const [result, setResult] = useState<{ data: RapprochementDetail } | { error: string }>();

  useEffect(() => {
    const controller = new AbortController();
    fetchRapprochementDetail(courseId, moyenPaiement, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ data });
      })
      .catch((err: Error) => {
        if (!controller.signal.aborted) setResult({ error: err.message });
      });
    return () => controller.abort();
  }, [courseId, moyenPaiement]);

  const detail = result && "data" in result ? result.data : undefined;

  return (
    <section className="page-section">
      <div className="page-header">
        <div className="min-w-0">
          <h1 className="page-title">Détail du rapprochement financier</h1>
          {detail && <p className="page-subtitle">{detail.course} · {detail.moyenPaiement}</p>}
        </div>
        <Link to="/dashboard" className="btn-secondary w-fit">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour au tableau de bord
        </Link>
      </div>

      {!result ? (
        <PageLoading message="Chargement des inscriptions…" />
      ) : "error" in result ? (
        <Alert variant="error" role="alert">{result.error}</Alert>
      ) : result.data.inscriptions.length === 0 ? (
        <EmptyState title="Aucune inscription validée" description="Aucune inscription validée pour cette course et ce moyen de paiement." />
      ) : (
        <div className="page-card min-w-0 p-4 sm:p-5">
          <div className="table-scroll">
            <table aria-label="Inscriptions validées">
              <thead>
                <tr>
                  <th scope="col" className="px-3 py-2 text-right">ID</th>
                  <th scope="col" className="px-3 py-2 text-center">Date</th>
                  <th scope="col" className="px-3 py-2 text-left">Nom et prénom</th>
                  <th scope="col" className="px-3 py-2 text-center">Téléphone du compte</th>
                  <th scope="col" className="px-3 py-2 text-center">Référence</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {result.data.inscriptions.map((row) => (
                  <tr key={row.id} className="hover:bg-[#8c9962]/5">
                    <td className="px-3 py-2 text-right tabular-nums">{formatCount(row.id)}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-center">{formatDashboardDate(row.date, "long")}</td>
                    <td className="px-3 py-2 text-left">{[row.nom, row.prenom].filter(Boolean).join(" ")}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-center tabular-nums">{formatPhone(row.telephone)}</td>
                    <td className="px-3 py-2 text-center">{row.reference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
