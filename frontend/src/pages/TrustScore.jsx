import { useApi } from "../hooks/useApi.js";
import EmptyState from "../components/EmptyState.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

export default function TrustScore() {
  const { data, loading } = useApi("/seller/trust-score", { initialData: { trustScore: null } });
  if (loading) return <EmptyState title="Loading trust score" />;
  const trust = data.trustScore;
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div><p className="text-xs font-bold uppercase text-turmeric">Trust Score</p><h2 className="text-3xl font-black text-ink">{trust?.score || 0}/100</h2></div>
      <section className="panel p-6">
        <StatusBadge status={trust?.state} />
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {Object.entries(trust?.breakdown || {}).map(([key, value]) => (
            <div key={key}><div className="mb-1 flex justify-between text-sm font-bold"><span>{key.replace(/([A-Z])/g, " $1")}</span><span>{value}/100</span></div><div className="h-3 rounded-full bg-stone-100"><div className="h-3 rounded-full bg-leaf" style={{ width: `${value}%` }} /></div></div>
          ))}
        </div>
        <p className="mt-5 text-sm text-stone-500">The score combines seller verification, product approval rate, buyer rating, verified complaints, rejected evidence, resolved disputes, and product history. Severe trust actions are admin verified.</p>
      </section>
    </div>
  );
}
