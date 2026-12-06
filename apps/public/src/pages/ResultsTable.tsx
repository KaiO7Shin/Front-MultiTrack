import type { ResultRow } from "../services/publicResults";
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

type ResultsTableProps = {
  courseLabel: string;
  rows: ResultRow[];
} | {
  rows: RankedResult[];
  sort: ResultSort;
  onSort: (key: ResultSortKey) => void;
  emptyLabel: string;
};

export function ResultsTable(props: ResultsTableProps) {
  const personal = "courseLabel" in props;
  const rankLabel = personal ? "Rang général" : "Rang";
  return (
    <div className="registration-table-wrap results-table-wrap" role="region" aria-label={personal ? props.courseLabel : "Classement de la course"} tabIndex={0}>
      <table className="registration-table inscrits-table results-table">
        <thead>
          <tr>
            {SORTABLE_COLUMNS.map(([key, label, alignment]) => personal ? (
              key !== "ecart" && <th key={key} scope="col" className={alignment}>{key === "rang" ? rankLabel : label}</th>
            ) : (
              <SortableTableHeader
                key={key} label={label} alignment={alignment}
                direction={props.sort.key === key ? props.sort.direction : undefined}
                onSort={() => props.onSort(key)}
              />
            ))}
            <th scope="col" className="col-code">Clt genre</th>
            <th scope="col" className="col-code">Clt cat</th>
            <th scope="col" className="col-code">Statut</th>
          </tr>
        </thead>
        <tbody>
          {!personal && props.rows.length === 0 ? (
            <tr><td colSpan={9} className="empty-table">{props.emptyLabel}</td></tr>
          ) : props.rows.map((row) => (
            <tr key={row.dossard ?? `${row.rang}-${row.nom}-${row.prenom}`} className={row.rang === 1 ? "result-winner" : undefined}>
              <td data-label={rankLabel} className="col-num result-rank">{formatRank(row.rang)}</td>
              <td data-label="Dossard" className="col-num">{row.dossard || "—"}</td>
              <td data-label="Nom" className="col-text"><strong>{row.nom || "—"}</strong></td>
              <td data-label="Prénom" className="col-text">{row.prenom || "—"}</td>
              <td data-label="Temps" className="col-num result-time">{("seconds" in row && row.seconds === null) ? "—" : row.temps || "—"}</td>
              {!personal && "ecart" in row && <td className="col-num result-gap">{formatGap(row.ecart)}</td>}
              <td data-label="Clt genre" className="col-code">{formatRank(row.cltGenre, row.genre === "Homme" ? "H" : row.genre === "Femme" ? "F" : null)}</td>
              <td data-label="Clt cat" className="col-code">{formatRank(row.cltCategorie, row.categorieAlias)}</td>
              <td data-label="Statut" className="col-code">{row.statut ? <span className="result-status">{row.statut}</span> : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
