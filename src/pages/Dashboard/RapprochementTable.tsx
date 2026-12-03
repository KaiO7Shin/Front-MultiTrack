import { Fragment, useEffect, useState } from "react";
import { createSearchParams, Link } from "react-router-dom";
import { Alert, EmptyState } from "@/components/ui/feedback";
import { CURRENCY } from "@/config/site";
import { fetchRapprochement } from "@/services/dashboard";
import { DashboardPanel } from "./DashboardPanel";
import type { Rapprochement } from "./dashboardTypes";
import { formatCount } from "./dashboardView";

function formatAmount(value: number) {
  return `${formatCount(value)}\u00a0${CURRENCY.suffix}`;
}

export function RapprochementTable({ refreshTick }: { refreshTick: number }) {
  const [result, setResult] = useState<{ data: Rapprochement } | { error: string }>();

  useEffect(() => {
    const controller = new AbortController();
    fetchRapprochement(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ data });
      })
      .catch((err: Error) => {
        if (!controller.signal.aborted) setResult({ error: err.message });
      });
    return () => controller.abort();
  }, [refreshTick]);

  return (
    <DashboardPanel
      title="Rapprochement financier"
      description="Montants théoriques des inscriptions validées sur tout l’historique."
    >
      {!result ? (
        <p role="status" className="text-sm text-muted-foreground">Chargement du rapprochement…</p>
      ) : "error" in result ? (
        <Alert variant="error" role="alert">{result.error}</Alert>
      ) : result.data.courses.length === 0 ? (
        <EmptyState title="Aucune course" description="Les totaux apparaîtront ici dès qu’une course sera disponible." />
      ) : (
        <div className="table-scroll">
          <table aria-label="Montants théoriques et participants par course et moyen de paiement">
            <colgroup span={1} />
            {result.data.moyensPaiement.map((moyen) => <colgroup key={moyen} span={2} />)}
            <thead>
              <tr>
                <th scope="col" rowSpan={2} className="px-3 py-2 text-left">Course (tarif)</th>
                {result.data.moyensPaiement.map((moyen) => (
                  <th key={moyen} scope="colgroup" colSpan={2} className="border-l border-border px-3 py-2 text-center">
                    {moyen}
                  </th>
                ))}
              </tr>
              <tr>
                {result.data.moyensPaiement.map((moyen) => (
                  <Fragment key={moyen}>
                    <th scope="col" className="border-l border-border px-3 py-2 text-right">Total théorique</th>
                    <th scope="col" className="px-3 py-2 text-right">Participants</th>
                  </Fragment>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {result.data.courses.map((row) => (
                <tr key={row.courseId} className="hover:bg-[#8c9962]/5">
                  <th scope="row" className="px-3 py-2 text-left font-medium">
                    {row.course}{" "}
                    <span className="whitespace-nowrap text-muted-foreground">({formatAmount(row.tarif ?? 0)})</span>
                  </th>
                  {result.data.moyensPaiement.map((moyen) => {
                    const total = row.totaux[moyen];
                    return (
                      <Fragment key={moyen}>
                        <td className="whitespace-nowrap border-l border-border px-3 py-2 text-right tabular-nums">
                          {formatAmount(total.montant)}{" "}
                          <Link
                            to={{
                              pathname: `/dashboard/rapprochement/${row.courseId}`,
                              search: createSearchParams({ moyenPaiement: moyen }).toString(),
                            }}
                            className="ml-1 text-xs font-medium text-brand underline underline-offset-2"
                            aria-label={`Détail du rapprochement ${moyen} pour ${row.course}`}
                          >
                            Détail
                          </Link>
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">{formatCount(total.nombreParticipants)}</td>
                      </Fragment>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-border bg-muted/50 font-semibold">
              <tr>
                <th scope="row" className="px-3 py-2 text-left">Total toutes courses</th>
                {result.data.moyensPaiement.map((moyen) => {
                  const total = result.data.courses.reduce((sum, row) => {
                    const { montant, nombreParticipants } = row.totaux[moyen];
                    return {
                      montantCentimes: sum.montantCentimes + Math.round(montant * 100),
                      nombreParticipants: sum.nombreParticipants + nombreParticipants,
                    };
                  }, { montantCentimes: 0, nombreParticipants: 0 });

                  return (
                    <Fragment key={moyen}>
                      <td className="whitespace-nowrap border-l border-border px-3 py-2 text-right tabular-nums">
                        {formatAmount(total.montantCentimes / 100)}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">{formatCount(total.nombreParticipants)}</td>
                    </Fragment>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </DashboardPanel>
  );
}
