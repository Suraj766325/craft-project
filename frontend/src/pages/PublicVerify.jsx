import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { FiAlertTriangle, FiCheckCircle, FiFlag, FiShoppingBag, FiShield, FiStar } from "react-icons/fi";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useApi } from "../hooks/useApi.js";
import { api } from "../services/api.js";
import { currency, date, percent } from "../utils/format.js";

export default function PublicVerify() {
  const { publicToken } = useParams();
  const { user } = useSelector((state) => state.auth);
  const { data, loading } = useApi(`/passport/verify/${publicToken}`, { initialData: null });
  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const [concernOpen, setConcernOpen] = useState(false);
  const [purchase, setPurchase] = useState({ purchaseDate: new Date().toISOString().slice(0, 10), transactionReference: "" });
  const [concern, setConcern] = useState({ category: "WRONG_MATERIAL", description: "" });

  if (loading) return <main className="p-6"><EmptyState title="Checking passport" text="Loading Buyer Verification." /></main>;
  if (!data?.passport) return <main className="p-6"><EmptyState title="Invalid QR" text="This verification token could not be found." /></main>;

  const { passport } = data;
  const product = passport.product;
  const fair = passport.fairTrade || {};

  const registerPurchase = async (event) => {
    event.preventDefault();
    if (!user) return toast.error("Login as buyer to register purchase");
    try {
      await api.post("/purchases", { productId: product._id || product.id, purchasePrice: fair.sellingPrice, ...purchase });
      toast.success("Purchase submitted. Seller confirmation is pending.");
      setPurchaseOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Purchase registration failed");
    }
  };

  const reportConcern = async (event) => {
    event.preventDefault();
    if (!user) return toast.error("Login as buyer to report a concern");
    try {
      await api.post("/complaints", { productId: product._id || data.productId, ...concern });
      toast.success("Concern reported");
      setConcernOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Concern submission failed");
    }
  };

  return (
    <main className="min-h-screen bg-linen">
      <nav className="border-b border-stone-200 bg-white px-4 py-4"><Link className="font-black text-leaf" to="/">CraftPass</Link></nav>
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="panel overflow-hidden">
          <img src={product.images?.[0] || "https://picsum.photos/seed/craftpass/1000/700"} alt={product.name} className="h-80 w-full object-cover" />
          <div className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-xs font-bold uppercase text-turmeric">Buyer Verification</p><h1 className="text-3xl font-black text-ink">{product.name}</h1></div>
              <StatusBadge status={product.status} />
            </div>
            <p className="mt-3 text-stone-600">{product.description}</p>
            <div className="mt-5 grid gap-3 text-sm md:grid-cols-2">
              <Info label="Digital Passport ID" value={product.productId} />
              <Info label="Passport Version" value={`v${product.passportVersion}`} />
              <Info label="Origin" value={`${product.origin?.village || ""}, ${product.origin?.district || ""}, ${product.origin?.state || ""}`} />
              <Info label="Technique" value={product.technique} />
              <Info label="Production Date" value={date(product.productionDate)} />
              <Info label="Care Instructions" value={product.careInstructions} />
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <section className="panel p-5">
            <div className="flex items-center gap-4">
              <img src={passport.artisan.profilePhoto} alt="" className="h-16 w-16 rounded-md object-cover" />
              <div><h2 className="font-black text-ink">{passport.artisan.artisanName}</h2><p className="text-sm text-stone-500">{passport.artisan.craftType}</p></div>
            </div>
            <div className="mt-4 flex gap-2"><StatusBadge status={passport.artisan.verificationStatus} /><span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold">Trust Score {passport.artisan.trustScore}/100</span></div>
          </section>
          <section className="panel p-5">
            <h2 className="mb-3 flex items-center gap-2 font-black"><FiShield /> Authenticity Status</h2>
            <p className="text-sm text-stone-600">{passport.verification.explanation}</p>
            <p className="mt-3 rounded-md bg-amber-50 p-3 text-xs text-amber-900">Evidence-backed verification. Physical material verification is not guaranteed by AI.</p>
          </section>
          <div className="grid gap-3 sm:grid-cols-2">
            <button className="btn btn-primary" onClick={() => setPurchaseOpen(true)}><FiShoppingBag /> Register Purchase</button>
            <button className="btn btn-secondary" onClick={() => setConcernOpen(true)}><FiFlag /> Report a Concern</button>
          </div>
        </aside>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-10 lg:grid-cols-3">
        <Panel title="Materials">
          {passport.materials?.map((material) => (
            <div key={material.materialName} className="rounded-md border border-stone-200 p-3 text-sm">
              <p className="font-bold">{material.materialName}</p>
              <p>{material.quantity} {material.unit} · {material.sourceType}</p>
              <p className="mt-1 text-stone-500">Seller Claim: YES · Evidence: {material.evidenceStatus}</p>
            </div>
          ))}
        </Panel>
        <Panel title="Evidence">
          {passport.evidence?.map((evidence) => (
            <div key={`${evidence.material}-${evidence.invoice}`} className="rounded-md border border-stone-200 p-3 text-sm">
              <p className="font-bold"><FiCheckCircle className="mr-1 inline text-leaf" /> {evidence.title}: {evidence.status}</p>
              <p>Supplier: {evidence.supplier}</p>
              <p>Material: {evidence.material}</p>
              <p>Invoice: {evidence.invoice}</p>
            </div>
          ))}
        </Panel>
        <Panel title="Fair Compensation">
          {["artisanShare", "cooperativeShare", "platformShare", "otherCosts"].map((key) => (
            <div key={key} className="flex justify-between border-b border-stone-100 py-2 text-sm"><span>{key.replace("Share", "")}</span><b>{currency(fair[key], fair.currency)} · {percent(fair[key], fair.sellingPrice)}</b></div>
          ))}
        </Panel>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10">
        <Panel title="Reviews">
          {!passport.reviews?.length ? <p className="text-sm text-stone-500">No reviews yet.</p> : passport.reviews.map((review) => (
            <div key={review._id} className="rounded-md border border-stone-200 p-3">
              <p className="font-bold"><FiStar className="mr-1 inline text-turmeric" /> {review.overallRating}/5 by {review.buyerId?.fullName}</p>
              <p className="text-sm text-stone-600">{review.comment}</p>
            </div>
          ))}
        </Panel>
      </section>

      {purchaseOpen && <Modal title="Register Purchase" onClose={() => setPurchaseOpen(false)}><form onSubmit={registerPurchase} className="space-y-3"><Info label="Product" value={product.name} /><Info label="Price" value={currency(fair.sellingPrice, fair.currency)} /><label><span className="label">Purchase Date</span><input className="field" type="date" value={purchase.purchaseDate} onChange={(e) => setPurchase({ ...purchase, purchaseDate: e.target.value })} /></label><label><span className="label">Transaction Reference</span><input className="field" value={purchase.transactionReference} onChange={(e) => setPurchase({ ...purchase, transactionReference: e.target.value })} /></label><button className="btn btn-primary w-full">Submit</button></form></Modal>}
      {concernOpen && <Modal title="Report a Concern" onClose={() => setConcernOpen(false)}><form onSubmit={reportConcern} className="space-y-3"><label><span className="label">Category</span><select className="field" value={concern.category} onChange={(e) => setConcern({ ...concern, category: e.target.value })}><option>WRONG_MATERIAL</option><option>COUNTERFEIT_PRODUCT</option><option>WRONG_ORIGIN</option><option>FALSE_DESCRIPTION</option><option>DAMAGED_PRODUCT</option><option>FAKE_EVIDENCE</option><option>QR_PROBLEM</option><option>SELLER_BEHAVIOR</option><option>WARRANTY_ISSUE</option><option>OTHER</option></select></label><label><span className="label">Description</span><textarea className="field min-h-28" value={concern.description} onChange={(e) => setConcern({ ...concern, description: e.target.value })} /></label><button className="btn btn-danger w-full"><FiAlertTriangle /> Submit Concern</button></form></Modal>}
    </main>
  );
}

function Info({ label, value }) {
  return <div><dt className="text-xs font-bold uppercase text-stone-500">{label}</dt><dd className="font-semibold text-ink">{value || "Not available"}</dd></div>;
}

function Panel({ title, children }) {
  return <section className="panel p-5"><h2 className="mb-4 font-black text-ink">{title}</h2><div className="space-y-3">{children}</div></section>;
}

function Modal({ title, children, onClose }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4"><div className="panel w-full max-w-md p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-black">{title}</h2><button className="btn btn-secondary px-3" onClick={onClose}>Close</button></div>{children}</div></div>;
}
