import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiDownload, FiEye, FiFileText, FiPlus } from "react-icons/fi";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useApi } from "../hooks/useApi.js";
import { api } from "../services/api.js";
import { date } from "../utils/format.js";

export default function SellerProducts() {
  const { data, loading, reload } = useApi("/seller/products", { initialData: { products: [] } });
  const products = data?.products || [];

  const generateQr = async (product) => {
    try {
      const { data: response } = await api.get(`/qr/${product._id}`);
      toast.success("QR card ready");
      window.open(response.data.qrPdfUrl, "_blank");
      reload();
    } catch (error) {
      toast.error(error.response?.data?.message || "QR unavailable");
    }
  };

  if (loading) return <EmptyState title="Loading products" />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div><p className="text-xs font-bold uppercase text-turmeric">My Products</p><h2 className="text-3xl font-black text-ink">Digital Passports</h2></div>
        <Link className="btn btn-primary" to="/seller/products/create"><FiPlus /> Create</Link>
      </div>
      {!products.length ? <EmptyState title="No products yet" text="Create your first Digital Product Passport." /> : (
        <div className="panel overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500"><tr><th className="p-3">Product</th><th>Product ID</th><th>Category</th><th>Status</th><th>Material Evidence</th><th>Rating</th><th>Purchases</th><th>QR</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id} className="border-t border-stone-100">
                  <td className="p-3 font-bold">{product.name}</td>
                  <td>{product.productId}</td>
                  <td>{product.category}</td>
                  <td><StatusBadge status={product.status} /></td>
                  <td>{product.materials?.some((m) => m.evidenceStatus !== "MISSING") ? "AVAILABLE" : "MISSING"}</td>
                  <td>{Number(product.averageRating || 0).toFixed(1)}</td>
                  <td>{product.totalPurchases}</td>
                  <td>{product.qrGenerated ? "Ready" : "Pending"}</td>
                  <td>{date(product.createdAt)}</td>
                  <td className="flex gap-2 py-3">
                    <Link title="View Passport" className="btn btn-secondary px-3" to={`/seller/products/${product._id}/passport`}><FiEye /></Link>
                    <button title="Download QR" className="btn btn-secondary px-3" onClick={() => generateQr(product)}><FiDownload /></button>
                    <Link title="View Evidence" className="btn btn-secondary px-3" to="/seller/invoices"><FiFileText /></Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
