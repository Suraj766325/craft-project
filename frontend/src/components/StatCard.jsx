export default function StatCard({ icon: Icon, label, value, tone = "leaf" }) {
  const toneClass = tone === "amber" ? "bg-amber-100 text-amber-800" : tone === "red" ? "bg-red-100 text-red-800" : "bg-emerald-100 text-emerald-800";
  return (
    <div className="panel p-4">
      <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-md ${toneClass}`}>{Icon ? <Icon /> : null}</div>
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-ink">{value}</p>
    </div>
  );
}
