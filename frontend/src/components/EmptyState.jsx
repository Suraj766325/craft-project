import { FiBox } from "react-icons/fi";

export default function EmptyState({ title = "Nothing here yet", text = "Once activity starts, it will appear here." }) {
  return (
    <div className="panel flex flex-col items-center justify-center p-10 text-center">
      <FiBox className="mb-3 text-3xl text-stone-400" />
      <h3 className="font-bold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-stone-500">{text}</p>
    </div>
  );
}
