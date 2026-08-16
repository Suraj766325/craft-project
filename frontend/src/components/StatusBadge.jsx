import { prettyStatus, statusColors } from "../constants/status.js";

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold ${statusColors[status] || "border-stone-200 bg-stone-100 text-stone-700"}`}>
      {prettyStatus(status)}
    </span>
  );
}
