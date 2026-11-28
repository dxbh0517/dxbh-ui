import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "data-table",
  title: "Data Table",
  description:
    "Table primitives for reading figures: a sticky header, scroll-edge fades instead of hard dividers, sortable headers with aria-sort, and digits that line up.",
  tier: 1,
  sources: [{ repo: "Vesrelle", path: "components/data/data-table.tsx", sha: "4619651f805b58c148c5a8eb9a4148ed261bb38e" }],
  polishNotes: [
    "Header cells stick when the table scrolls, and rows fade out beneath them with a scroll-edge mask that only appears once scrolled.",
    "Left and right edges fade only while there is more to scroll that way; scroll state is written straight to the element, not through React.",
    "Sortable headers are real buttons with aria-sort on the sorted column, a 0.97 press, and a hover/focus hint on unsorted columns.",
    "Sorting is stable, natural for text, and keeps empty values last in both directions.",
    "Numeric cells are right-aligned with tabular-nums so columns line up on their digits.",
    "Adds the missing tbody (DataBody) so the markup is valid and hydrates cleanly.",
    "Brand rule and ink classes replaced with shadcn border and foreground tokens.",
  ],
  props: [
    { name: "caption", type: "ReactNode", required: true, description: "What the table is. Screen-reader only unless showCaption." },
    { name: "showCaption", type: "boolean", default: "false", description: "Show the caption visually." },
    { name: "minWidth", type: "number | string", description: "Scroll horizontally below this width." },
    { name: "maxHeight", type: "number | string", description: "Scroll vertically past this height; the header sticks." },
    { name: "inset", type: "boolean", default: "false", description: "Pad the first and last columns for an edge-to-edge table." },
    { name: "DataTh.numeric / DataCell.numeric", type: "boolean", default: "false", description: "Right-align with tabular digits." },
    { name: "DataTh.sorted", type: '"ascending" | "descending" | null', description: "This column's current sort." },
    { name: "DataTh.onSort", type: "() => void", description: "Make the header a sort button." },
    { name: "useDataSort(rows, { initial, accessor })", type: "{ rows, sort, setSort, sortProps(key, firstDirection?) }", description: "Client-side sorting; spread sortProps(key) onto a DataTh." },
  ],
});
