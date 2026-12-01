import { SortableTableHeader } from "../components/SortableTableHeader";
import { formatGap, type RankedResult, type ResultSort, type ResultSortKey } from "./resultsView";

const SORTABLE_COLUMNS = [
  ["rang", "Rang", "col-num"],
  ["dossard", "Dossard", "col-num"],
  ["nom", "Nom", "col-text"],
  ["prenom", "Prénom", "col-text"],
  ["temps", "Temps", "col-num"],
  ["ecart", "Écart", "col-num"],
] as const;

function formatRank(rank: number | null, suffix?: string | null) {
  if (rank === null) return "—";
  return rank.toLocaleString("fr-FR") + (suffix ? ` ${suffix}` : "");
}

export function ResultsTable({ rows, sort, onSort, emptyLabel }: {
  rows: RankedResult[];
  sort: ResultSort;
  onSort: (key: ResultSortKey) => void;
  emptyLabel: string;
}) {
  return (
    <div className="registration-table-wrap results-table-wrap" role="region" aria-label="Classement de la course" tabIndex={0}>
      <table className="registration-table inscrits-table results-table">
        <thead>
          <tr>
            {SORTABLE_COLUMNS.map(([key, label, alignment]) => (
              <SortableTableHeader
                key={key} label={label} alignment={alignment}
                direction={sort.key === key ? sort.direction : undefined}
                onSort={() => onSort(key)}
              />
            ))}
            <th scope="col" className="col-code">Clt genre</th>
            <th scope="col" className="col-code">Clt cat</th>
            <th scope="col" className="col-code">Statut</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={9} className="empty-table">{emptyLabel}</td></tr>
          ) : rows.map((row) => (
            <tr key={row.dossard ?? `${row.rang}-${row.nom}-${row.prenom}`} className={row.rang === 1 ? "result-winner" : undefined}>
              <td className="col-num result-rank">{formatRank(row.rang)}</td>
              <td className="col-num">{row.dossard || "—"}</td>
              <td className="col-text"><strong>{row.nom || "—"}</strong></td>
              <td className="col-text">{row.prenom || "—"}</td>
              <td className="col-num result-time">{row.seconds === null ? "—" : row.temps}</td>
              <td className="col-num result-gap">{formatGap(row.ecart)}</td>
              <td className="col-code">{formatRank(row.cltGenre, row.genre === "Homme" ? "H" : row.genre === "Femme" ? "F" : null)}</td>
              <td className="col-code">{formatRank(row.cltCategorie, row.categorieAlias)}</td>
              <td className="col-code">{row.statut ? <span className="result-status">{row.statut}</span> : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
