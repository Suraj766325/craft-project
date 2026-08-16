import { Bar, BarChart, Cell, Pie, PieChart, Tooltip, XAxis, YAxis } from "recharts";
import { FiAlertTriangle, FiBox, FiCheckCircle, FiShield, FiUser, FiUsers } from "react-icons/fi";
import ChartCard from "../components/ChartCard.jsx";
import StatCard from "../components/StatCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useApi } from "../hooks/useApi.js";

export default function AdminDashboard() {
  const { data, loading } = useApi("/admin/dashboard", { initialData: { summary: {}, charts: {} } });
  if (loading) return <EmptyState title="Loading admin overview" />;
  const s = data.summary || {};
  const charts = data.charts || {};
  return (
    <div className="space-y-6">
      <div><p className="text-xs font-bold uppercase text-turmeric">Admin Dashboard</p><h2 className="text-3xl font-black text-ink">Cooperative verification console</h2></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={FiUsers} label="Total Sellers" value={s.totalSellers} />
        <StatCard icon={FiUser} label="Verified Sellers" value={s.verifiedSellers} />
        <StatCard icon={FiBox} label="Total Products" value={s.totalProducts} />
        <StatCard icon={FiCheckCircle} label="Verified Products" value={s.verifiedProducts} />
        <StatCard icon={FiAlertTriangle} label="Pending Products" value={s.pendingProducts} tone="amber" />
        <StatCard icon={FiAlertTriangle} label="Active Complaints" value={s.activeComplaints} tone="red" />
        <StatCard icon={FiShield} label="Suspended Sellers" value={s.suspendedSellers} tone="red" />
        <StatCard icon={FiShield} label="Blacklisted Sellers" value={s.blacklistedSellers} tone="red" />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard title="Approvals / Rejections" empty={!charts.approvals?.length}><PieChart><Pie data={charts.approvals} dataKey="value" nameKey="name" outerRadius={86}>{charts.approvals?.map((_, i) => <Cell key={i} fill={["#116149", "#b91c1c", "#c77d19"][i]} />)}</Pie><Tooltip /></PieChart></ChartCard>
        <ChartCard title="Product Categories" empty={!charts.productCategories?.length}><BarChart data={charts.productCategories}><XAxis dataKey="category" /><YAxis /><Tooltip /><Bar dataKey="count" fill="#9f4f2f" /></BarChart></ChartCard>
      </div>
    </div>
  );
}
