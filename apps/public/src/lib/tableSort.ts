export type TableSort<Key extends string> = { key: Key; direction: "asc" | "desc" };

const alphabet = new Intl.Collator("fr", { sensitivity: "base" });
const bibOrder = new Intl.Collator("fr", { numeric: true, sensitivity: "base" });

export function nextTableSort<Key extends string>(key: Key, previous: TableSort<Key> | null): TableSort<Key> {
  return { key, direction: previous?.key === key && previous.direction === "asc" ? "desc" : "asc" };
}

export function compareTableValues(
  left: string | number | null,
  right: string | number | null,
  { key, direction }: TableSort<string>,
) {
  const leftMissing = left === null || (typeof left === "string" && !left.trim());
  const rightMissing = right === null || (typeof right === "string" && !right.trim());
  if (leftMissing || rightMissing) return Number(leftMissing) - Number(rightMissing);
  const comparison = typeof left === "number" && typeof right === "number"
    ? left - right
    : (key === "dossard" ? bibOrder : alphabet).compare(String(left), String(right));
  return direction === "asc" ? comparison : -comparison;
}
