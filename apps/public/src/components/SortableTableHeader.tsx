import type { TableSort } from "../lib/tableSort";

const SORT_ICONS = {
  asc: "M12 19V5m-7 7 7-7 7 7",
  desc: "M12 5v14m-7-7 7 7 7-7",
  inactive: "M8 20V4m-4 4 4-4 4 4m4-4v16m-4-4 4 4 4-4",
};

export function SortableTableHeader({ label, alignment, direction, onSort }: {
  label: string;
  alignment: string;
  direction?: TableSort<string>["direction"];
  onSort: () => void;
}) {
  return (
    <th
      scope="col" className={alignment}
      aria-sort={direction === "asc" ? "ascending" : direction === "desc" ? "descending" : undefined}
    >
      <button type="button" className="table-sort" onClick={onSort} aria-label={`Trier par ${label}`}>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={SORT_ICONS[direction ?? "inactive"]} />
        </svg>
        {label}
      </button>
    </th>
  );
}
