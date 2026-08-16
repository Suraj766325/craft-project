import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { FiAlertTriangle, FiBarChart2, FiBox, FiFileText, FiHome, FiLogOut, FiMessageCircle, FiShield, FiShoppingBag, FiStar, FiUser } from "react-icons/fi";
import { api } from "../services/api.js";
import { clearCredentials } from "../slices/authSlice.js";

const navByRole = {
  SELLER: [
    ["/seller/dashboard", "Dashboard", FiHome],
    ["/seller/products/create", "Create Passport", FiFileText],
    ["/seller/products", "My Products", FiBox],
    ["/seller/purchases", "Purchases", FiShoppingBag],
    ["/seller/reviews", "Reviews", FiStar],
    ["/seller/complaints", "Complaints", FiAlertTriangle],
    ["/seller/trust-score", "Trust Score", FiShield],
    ["/seller/profile", "Profile", FiUser]
  ],
  BUYER: [
    ["/buyer/dashboard", "Dashboard", FiHome],
    ["/buyer/purchases", "Purchases", FiShoppingBag],
    ["/buyer/reviews", "Reviews", FiStar],
    ["/buyer/complaints", "Concerns", FiMessageCircle],
    ["/buyer/warranty", "Warranty", FiShield]
  ],
  ADMIN: [
    ["/admin/dashboard", "Overview", FiBarChart2],
    ["/admin/sellers", "Sellers", FiUser],
    ["/admin/products", "Products", FiBox],
    ["/admin/invoices", "Evidence", FiFileText],
    ["/admin/complaints", "Complaints", FiAlertTriangle],
    ["/admin/audit-logs", "Audit Logs", FiShield]
  ]
};

export default function DashboardLayout() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const nav = navByRole[user?.role] || [];

  const logout = async () => {
    await api.post("/auth/logout").catch(() => {});
    dispatch(clearCredentials());
    toast.success("Logged out");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-linen">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-stone-200 bg-white p-4 lg:block">
        <NavLink to="/" className="mb-8 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-leaf font-bold text-white">CP</span>
          <span>
            <span className="block text-lg font-black text-ink">CraftPass</span>
            <span className="text-xs text-stone-500">Digital Product Passport</span>
          </span>
        </NavLink>
        <nav className="space-y-1">
          {nav.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold ${isActive ? "bg-leaf text-white" : "text-stone-600 hover:bg-stone-100"}`}>
              <Icon /> {label}
            </NavLink>
          ))}
        </nav>
        <button onClick={logout} className="btn btn-secondary absolute bottom-4 left-4 right-4">
          <FiLogOut /> Logout
        </button>
      </aside>
      <main className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-stone-200 bg-white/90 px-4 py-3 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase text-turmeric">{user?.role}</p>
              <h1 className="text-lg font-black text-ink">{user?.fullName}</h1>
            </div>
            <button onClick={logout} className="btn btn-secondary lg:hidden">
              <FiLogOut />
            </button>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto lg:hidden">
            {nav.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `whitespace-nowrap rounded-md px-3 py-2 text-xs font-bold ${isActive ? "bg-leaf text-white" : "bg-stone-100 text-stone-700"}`}>
                {label}
              </NavLink>
            ))}
          </div>
        </header>
        <div className="p-4 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
