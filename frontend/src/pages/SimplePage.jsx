import EmptyState from "../components/EmptyState.jsx";

export default function SimplePage({ title, text }) {
  return (
    <div className="space-y-5">
      <div><p className="text-xs font-bold uppercase text-turmeric">CraftPass</p><h2 className="text-3xl font-black text-ink">{title}</h2></div>
      <EmptyState title={title} text={text || "This prototype route is wired for the hackathon flow and can be expanded from the shared API services."} />
    </div>
  );
}
