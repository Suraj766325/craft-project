import { ResponsiveContainer } from "recharts";

export default function ChartCard({ title, children, empty }) {
  return (
    <section className="panel p-4">
      <h3 className="mb-3 text-sm font-bold text-ink">{title}</h3>
      {empty ? (
        <div className="flex h-56 items-center justify-center rounded-md border border-dashed border-stone-300 text-sm text-stone-500">No data yet</div>
      ) : (
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            {children}
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
