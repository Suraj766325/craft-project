import toast from "react-hot-toast";
import { FiCheck, FiTruck } from "react-icons/fi";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useApi } from "../hooks/useApi.js";
import { api } from "../services/api.js";
import { currency, date } from "../utils/format.js";

export default function SellerPurchases() {
  const { data, loading, reload } = useApi("/seller/purchases", { initialData: { purchases: [] } });
  const updateStatus = async (id, status) => {
    try {
      await api.put(`/purchases/${id}/status`, { status });
      toast.success(`Purchase marked ${status.replaceAll("_", " ")}`);
      reload();
    } catch (error) {
      toast.error(error.response?.data?.message || "Status update failed");
    }
  };

  if (loading) return <EmptyState title="Loading purchases" />;
  return (
    <div className="space-y-5">
      <div><p className="text-xs font-bold uppercase text-turmeric">Seller Purchases</p><h2 className="text-3xl font-black text-ink">Confirm and deliver</h2></div>
      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase text-stone-500"><tr><th className="p-3">Product</th><th>Buyer</th><th>Price</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>{data.purchases?.map((purchase) => <tr key={purchase._id} className="border-t border-stone-100"><td className="p-3 font-bold">{purchase.productId?.name}</td><td>{purchase.buyerId?.fullName}</td><td>{currency(purchase.purchasePrice)}</td><td><StatusBadge status={purchase.status} /></td><td>{date(purchase.purchaseDate)}</td><td className="flex gap-2 py-3"><button className="btn btn-secondary px-3" onClick={() => updateStatus(purchase._id, "CONFIRMED")}><FiCheck /></button><button className="btn btn-secondary px-3" onClick={() => updateStatus(purchase._id, "SHIPPED")}><FiTruck /></button><button className="btn btn-primary px-3" onClick={() => updateStatus(purchase._id, "DELIVERED")}>Delivered</button></td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
