import { Navigate, Route, Routes } from "react-router-dom";
import DashboardLayout from "./layouts/DashboardLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import PublicVerify from "./pages/PublicVerify.jsx";
import SellerDashboard from "./pages/SellerDashboard.jsx";
import CreateProduct from "./pages/CreateProduct.jsx";
import SellerProducts from "./pages/SellerProducts.jsx";
import SellerPurchases from "./pages/SellerPurchases.jsx";
import ProductPassport from "./pages/ProductPassport.jsx";
import BuyerDashboard from "./pages/BuyerDashboard.jsx";
import BuyerPurchases from "./pages/BuyerPurchases.jsx";
import Profile from "./pages/Profile.jsx";
import TrustScore from "./pages/TrustScore.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminList from "./pages/AdminList.jsx";
import SimplePage from "./pages/SimplePage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Navigate to="/register/buyer" replace />} />
      <Route path="/register/:role" element={<Register />} />
      <Route path="/verify/:publicToken" element={<PublicVerify />} />

      <Route element={<ProtectedRoute roles={["SELLER"]}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/seller/dashboard" element={<SellerDashboard />} />
        <Route path="/seller/profile" element={<Profile />} />
        <Route path="/seller/products" element={<SellerProducts />} />
        <Route path="/seller/products/create" element={<CreateProduct />} />
        <Route path="/seller/products/:id" element={<ProductPassport />} />
        <Route path="/seller/products/:id/passport" element={<ProductPassport />} />
        <Route path="/seller/products/:id/qr" element={<ProductPassport />} />
        <Route path="/seller/invoices" element={<SimplePage title="Material Evidence / Invoices" />} />
        <Route path="/seller/purchases" element={<SellerPurchases />} />
        <Route path="/seller/reviews" element={<SimplePage title="Reviews" />} />
        <Route path="/seller/complaints" element={<SimplePage title="Complaints" />} />
        <Route path="/seller/trust-score" element={<TrustScore />} />
        <Route path="/seller/warranty" element={<SimplePage title="Warranty" />} />
      </Route>

      <Route element={<ProtectedRoute roles={["BUYER"]}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/buyer/dashboard" element={<BuyerDashboard />} />
        <Route path="/buyer/profile" element={<Profile />} />
        <Route path="/buyer/purchases" element={<BuyerPurchases />} />
        <Route path="/buyer/reviews" element={<SimplePage title="Reviews" />} />
        <Route path="/buyer/complaints" element={<SimplePage title="Report a Concern" />} />
        <Route path="/buyer/warranty" element={<SimplePage title="Warranty" />} />
      </Route>

      <Route element={<ProtectedRoute roles={["ADMIN"]}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/sellers" element={<AdminList type="sellers" />} />
        <Route path="/admin/products" element={<AdminList type="products" />} />
        <Route path="/admin/invoices" element={<AdminList type="invoices" />} />
        <Route path="/admin/complaints" element={<AdminList type="complaints" />} />
        <Route path="/admin/reviews" element={<AdminList type="reviews" />} />
        <Route path="/admin/warranty" element={<SimplePage title="Warranty Claims" />} />
        <Route path="/admin/scan-alerts" element={<SimplePage title="QR Scan Alerts" />} />
        <Route path="/admin/audit-logs" element={<AdminList type="audit-logs" />} />
        <Route path="/admin/blacklist" element={<SimplePage title="Blacklist" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
