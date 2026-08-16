import toast from "react-hot-toast";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useApi } from "../hooks/useApi.js";
import { api } from "../services/api.js";
import { date } from "../utils/format.js";

const config = {
  sellers: { url: "/admin/sellers", key: "sellers", title: "Sellers" },
  products: { url: "/admin/products", key: "products", title: "Products" },
  invoices: { url: "/admin/invoices", key: "invoices", title: "Evidence / Invoices" },
  complaints: { url: "/admin/complaints", key: "complaints", title: "Complaints" },
  reviews: { url: "/admin/reviews", key: "reviews", title: "Reviews" },
  "audit-logs": { url: "/admin/audit-logs", key: "auditLogs", title: "Tamper-Evident Audit Trail" }
};

export default function AdminList({ type }) {
  const cfg = config[type];
  const { data, loading, reload } = useApi(cfg.url, { initialData: { [cfg.key]: [] } });
  const rows = data?.[cfg.key] || [];

  const post = async (url, message) => {
    try {
      await api.post(url);
      toast.success(message);
      reload();
    } catch (error) {
      toast.error(error.response?.data?.message || "Action failed");
    }
  };

  if (loading) return <EmptyState title={`Loading ${cfg.title}`} />;
  return (
    <div className="space-y-5">
      <div><p className="text-xs font-bold uppercase text-turmeric">Admin</p><h2 className="text-3xl font-black text-ink">{cfg.title}</h2></div>
      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase text-stone-500"><tr><th className="p-3">Name / Action</th><th>Status</th><th>Context</th><th>Created</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row._id} className="border-t border-stone-100">
                <td className="p-3 font-bold">{row.fullName || row.name || row.invoiceNumber || row.category || row.action || row.comment}</td>
                <td><StatusBadge status={row.status || row.verificationStatus || row.verification?.decision || row.state} /></td>
                <td className="max-w-md truncate text-stone-600">{row.email || row.productId?.name || row.supplierName || row.description || row.entityType || row.sellerId?.fullName}</td>
                <td>{date(row.createdAt)}</td>
                <td className="flex flex-wrap gap-2 py-3">
                  {type === "sellers" && <><button className="btn btn-secondary px-3" onClick={() => post(`/admin/sellers/${row._id}/verify`, "Seller verified")}>Verify</button><button className="btn btn-danger px-3" onClick={() => post(`/admin/sellers/${row._id}/suspend`, "Seller suspended")}>Suspend</button></>}
                  {type === "products" && <><button className="btn btn-secondary px-3" onClick={() => post(`/admin/products/${row._id}/approve`, "Product approved")}>Approve</button><button className="btn btn-danger px-3" onClick={() => post(`/admin/products/${row._id}/reject`, "Product rejected")}>Reject</button></>}
                  {type === "invoices" && <><button className="btn btn-secondary px-3" onClick={() => post(`/admin/invoices/${row._id}/verify`, "Evidence verified")}>Verify</button><button className="btn btn-danger px-3" onClick={() => post(`/admin/invoices/${row._id}/reject`, "Evidence rejected")}>Reject</button></>}
                  {type === "complaints" && <button className="btn btn-secondary px-3" onClick={() => post(`/complaints/${row._id}/resolve`, "Complaint resolved")}>Resolve</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
