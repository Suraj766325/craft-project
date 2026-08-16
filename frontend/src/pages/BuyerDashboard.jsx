import { FiAlertTriangle, FiCheckCircle, FiMessageCircle, FiShield, FiShoppingBag, FiStar } from "react-icons/fi";
import EmptyState from "../components/EmptyState.jsx";
import StatCard from "../components/StatCard.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useApi } from "../hooks/useApi.js";
import { date } from "../utils/format.js";

export default function BuyerDashboard() {
  const { data, loading } = useApi("/buyer/dashboard", { initialData: { summary: {}, purchases: [] } });
  if (loading) return <EmptyState title="Loading buyer dashboard" />;
  const summary = data.summary || {};

  return (
    <div className="space-y-6">
      <div><p className="text-xs font-bold uppercase text-turmeric">Buyer Dashboard</p><h2 className="text-3xl font-black text-ink">Verification history</h2></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={FiShoppingBag} label="Purchases" value={summary.purchases} />
        <StatCard icon={FiCheckCircle} label="Delivered" value={summary.delivered} />
        <StatCard icon={FiStar} label="Reviews" value={summary.reviews} tone="amber" />
        <StatCard icon={FiMessageCircle} label="Concerns" value={summary.concerns} tone="red" />
        <StatCard icon={FiShield} label="Active Warranty" value={summary.activeWarranty} />
        <StatCard icon={FiAlertTriangle} label="Warranty Claims" value={summary.warrantyClaims} tone="amber" />
      </div>
      <section className="panel overflow-hidden">
        <div className="border-b border-stone-200 p-4"><h3 className="font-black">Recent purchases</h3></div>
        <PurchaseTable purchases={data.purchases || []} />
      </section>
    </div>
  );
}

export function PurchaseTable({ purchases }) {
  if (!purchases.length) return <div className="p-4"><EmptyState title="No purchases yet" /></div>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-stone-50 text-xs uppercase text-stone-500"><tr><th className="p-3">Product</th><th>Seller</th><th>Status</th><th>Purchase Date</th><th>Warranty</th></tr></thead>
        <tbody>{purchases.map((purchase) => <tr key={purchase._id} className="border-t border-stone-100"><td className="p-3 font-bold">{purchase.productId?.name}</td><td>{purchase.sellerId?.artisanDetails?.artisanName || purchase.sellerId?.fullName}</td><td><StatusBadge status={purchase.status} /></td><td>{date(purchase.purchaseDate)}</td><td>{purchase.warrantyEndDate ? date(purchase.warrantyEndDate) : "Not started"}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
