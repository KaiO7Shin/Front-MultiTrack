import { SortableTableHeader } from "../components/SortableTableHeader";
import type { PublicInscrit } from "../services/publicSite";
import type { InscritSort, InscritSortKey } from "./inscritsView";

const COLUMNS = [
  ["dossard", "Dossard", "col-num"],
  ["nom", "Nom", "col-text"],
  ["prenom", "Prénom", "col-text"],
  ["course", "Course", "col-text"],
  ["genre", "Genre", "col-code"],
  ["categorie", "Catégorie", "col-code"],
] as const;

export function InscritsTable({ rows, sort, onSort, emptyLabel }: {
  rows: PublicInscrit[];
  sort: InscritSort | null;
  onSort: (key: InscritSortKey) => void;
  emptyLabel: string;
}) {
  return (
    <div className="registration-table-wrap">
      <table className="registration-table inscrits-table">
        <thead>
          <tr>
            {COLUMNS.map(([key, label, alignment]) => key === "course" ? (
              <th key={key} scope="col" className={alignment}>{label}</th>
            ) : (
              <SortableTableHeader
                key={key} label={label} alignment={alignment}
                direction={sort?.key === key ? sort.direction : undefined}
                onSort={() => onSort(key)}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={COLUMNS.length} className="empty-table">{emptyLabel}</td>
            </tr>
          ) : rows.map((row, index) => (
            <tr key={`${row.dossard}-${row.nom}-${row.prenom}-${index}`}>
              <td className="col-num">{row.dossard || "—"}</td>
              <td className="col-text"><strong>{row.nom}</strong></td>
              <td className="col-text">{row.prenom}</td>
              <td className="col-text">{row.course}</td>
              <td className="col-code">{row.genre}</td>
              <td className="col-code">{row.categorie}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
