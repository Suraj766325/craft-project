import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, Tooltip, XAxis, YAxis } from "recharts";
import { FiAlertTriangle, FiBox, FiCheckCircle, FiDollarSign, FiShoppingBag, FiStar, FiShield } from "react-icons/fi";
import ChartCard from "../components/ChartCard.jsx";
import StatCard from "../components/StatCard.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useApi } from "../hooks/useApi.js";
import { currency } from "../utils/format.js";

export default function SellerDashboard() {
  const { data, loading } = useApi("/seller/dashboard", { initialData: { summary: {}, charts: {}, recentProducts: [] } });
  const summary = data?.summary || {};
  const charts = data?.charts || {};

  if (loading) return <EmptyState title="Loading dashboard" text="Gathering product, purchase, review, and trust data." />;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase text-turmeric">Seller Dashboard</p>
        <h2 className="text-3xl font-black text-ink">Digital Product Passport operations</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={FiBox} label="Total Products" value={summary.totalProducts} />
        <StatCard icon={FiCheckCircle} label="Verified Products" value={summary.verifiedProducts} />
        <StatCard icon={FiShoppingBag} label="Total Purchases" value={summary.totalPurchases} />
        <StatCard icon={FiDollarSign} label="Total Revenue" value={currency(summary.totalRevenue)} />
        <StatCard icon={FiStar} label="Average Rating" value={Number(summary.averageRating || 0).toFixed(1)} tone="amber" />
        <StatCard icon={FiAlertTriangle} label="Active Complaints" value={summary.activeComplaints} tone="red" />
        <StatCard icon={FiShield} label="Trust Score" value={`${summary.trustScore || 0}/100`} />
        <StatCard icon={FiBox} label="Pending Products" value={summary.pendingProducts} tone="amber" />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard title="Products Registered By Month" empty={!charts.productsByMonth?.length}>
          <BarChart data={charts.productsByMonth}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip /><Bar dataKey="count" fill="#116149" /></BarChart>
        </ChartCard>
        <ChartCard title="Verified vs Pending Products" empty={!charts.verifiedVsPending?.length}>
          <PieChart><Pie data={charts.verifiedVsPending} dataKey="value" nameKey="name" outerRadius={82}>{charts.verifiedVsPending?.map((_, i) => <Cell key={i} fill={["#116149", "#c77d19"][i]} />)}</Pie><Tooltip /></PieChart>
        </ChartCard>
        <ChartCard title="Purchases By Month" empty={!charts.purchasesByMonth?.length}>
          <BarChart data={charts.purchasesByMonth}><XAxis dataKey="month" /><YAxis /><Tooltip /><Bar dataKey="count" fill="#9f4f2f" /></BarChart>
        </ChartCard>
        <ChartCard title="Complaint Distribution" empty={!charts.complaintDistribution?.length}>
          <BarChart data={charts.complaintDistribution}><XAxis dataKey="category" /><YAxis /><Tooltip /><Bar dataKey="count" fill="#b91c1c" /></BarChart>
        </ChartCard>
      </div>
      <section className="panel overflow-hidden">
        <div className="border-b border-stone-200 p-4">
          <h3 className="font-black text-ink">Recent products</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500"><tr><th className="p-3">Product</th><th>ID</th><th>Status</th><th>QR</th></tr></thead>
            <tbody>
              {data.recentProducts?.map((product) => (
                <tr key={product._id} className="border-t border-stone-100"><td className="p-3 font-semibold">{product.name}</td><td>{product.productId}</td><td><StatusBadge status={product.status} /></td><td>{product.qrGenerated ? "Ready" : "Pending"}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
