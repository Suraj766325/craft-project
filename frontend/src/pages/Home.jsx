import { Link } from "react-router-dom";
import { FiArrowRight, FiCheckCircle, FiShield, FiTrendingUp } from "react-icons/fi";
import StatusBadge from "../components/StatusBadge.jsx";
import { useApi } from "../hooks/useApi.js";
import { currency } from "../utils/format.js";

export default function Home() {
  const { data } = useApi("/dashboard/marketplace", { toast: false, initialData: { products: [] } });
  const products = data?.products || [];

  return (
    <main className="min-h-screen bg-linen">
      <section className="relative overflow-hidden border-b border-stone-200 bg-[url('https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1800&q=80')] bg-cover bg-center">
        <div className="absolute inset-0 bg-ink/65" />
        <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 py-5">
          <Link to="/" className="text-xl font-black text-white">CraftPass</Link>
          <div className="flex gap-2">
            <Link className="btn bg-white/10 text-white hover:bg-white/20" to="/login">Login</Link>
            <Link className="btn bg-white text-ink hover:bg-stone-100" to="/register/seller">Register Seller</Link>
          </div>
        </nav>
        <div className="relative z-10 mx-auto grid min-h-[78vh] max-w-7xl content-center px-4 pb-20 pt-16">
          <div className="max-w-3xl text-white">
            <h1 className="text-4xl font-black leading-tight md:text-6xl">Digital Product Passport for Traditional Crafts</h1>
            <p className="mt-5 max-w-2xl text-lg text-stone-100">
              Evidence-backed verification for origin, material claims, artisan attribution, fair compensation, QR scans, purchases, warranty, reviews, and concerns.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="btn btn-primary bg-turmeric text-ink hover:bg-amber-500" to="/register/seller">
                Create Digital Passport <FiArrowRight />
              </Link>
              <Link className="btn bg-white text-ink hover:bg-stone-100" to="/register/buyer">Buyer Verification</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-10 md:grid-cols-3">
        {[
          [FiShield, "Authenticity Status", "Evidence-backed verification without claiming impossible physical certainty."],
          [FiCheckCircle, "Tamper-Evident Audit Trail", "Critical edits, approvals, complaints, and trust actions are hashed in sequence."],
          [FiTrendingUp, "Fair Compensation", "Every passport shows artisan, cooperative, platform, and cost distribution."]
        ].map(([Icon, title, text]) => (
          <div key={title} className="panel p-5">
            <Icon className="mb-4 text-2xl text-leaf" />
            <h2 className="font-black text-ink">{title}</h2>
            <p className="mt-2 text-sm text-stone-600">{text}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-14">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-turmeric">Live Passports</p>
            <h2 className="text-2xl font-black text-ink">Approved craft examples</h2>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {products.map((product) => (
            <Link to={product.publicToken ? `/verify/${product.publicToken}` : "#"} key={product._id} className="panel overflow-hidden transition hover:-translate-y-1 hover:shadow-soft">
              <img src={product.images?.[0]} alt={product.name} className="h-48 w-full object-cover" />
              <div className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-black text-ink">{product.name}</h3>
                  <StatusBadge status={product.status} />
                </div>
                <p className="mt-2 text-sm text-stone-500">{product.sellerId?.artisanDetails?.artisanName || product.sellerId?.fullName}</p>
                <p className="mt-3 font-bold text-leaf">{currency(product.pricing?.sellingPrice, product.pricing?.currency)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
