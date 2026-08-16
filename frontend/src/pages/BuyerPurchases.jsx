import toast from "react-hot-toast";
import { FiStar } from "react-icons/fi";
import EmptyState from "../components/EmptyState.jsx";
import { useApi } from "../hooks/useApi.js";
import { api } from "../services/api.js";
import { PurchaseTable } from "./BuyerDashboard.jsx";

export default function BuyerPurchases() {
  const { data, loading, reload } = useApi("/buyer/purchases", { initialData: { purchases: [] } });
  const submitReview = async (purchase) => {
    const rating = window.prompt("Overall rating 1-5", "5");
    if (!rating) return;
    try {
      await api.post("/reviews", {
        purchaseId: purchase._id,
        overallRating: Number(rating),
        passportMatched: true,
        materialMatched: "YES",
        comment: "Verified buyer review submitted from demo flow."
      });
      toast.success("Verified review published");
      reload();
    } catch (error) {
      toast.error(error.response?.data?.message || "Review failed");
    }
  };

  if (loading) return <EmptyState title="Loading purchases" />;
  return (
    <div className="space-y-5">
      <div><p className="text-xs font-bold uppercase text-turmeric">Purchases</p><h2 className="text-3xl font-black text-ink">Purchase history</h2></div>
      <PurchaseTable purchases={data.purchases || []} />
      <div className="grid gap-3 md:grid-cols-2">
        {(data.purchases || []).filter((p) => p.status === "DELIVERED").map((purchase) => (
          <button key={purchase._id} className="btn btn-secondary justify-start" onClick={() => submitReview(purchase)}><FiStar /> Rate {purchase.productId?.name}</button>
        ))}
      </div>
    </div>
  );
}
