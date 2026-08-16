import { useParams } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useApi } from "../hooks/useApi.js";
import { currency, date, percent } from "../utils/format.js";

export default function ProductPassport() {
  const { id } = useParams();
  const { data, loading } = useApi(`/passport/${id}`, { initialData: null });
  if (loading) return <EmptyState title="Loading passport" />;
  const passport = data?.passport;
  if (!passport) return <EmptyState title="Passport not found" />;
  const { product, artisan, materials, fairTrade, verification, audit } = passport;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div><p className="text-xs font-bold uppercase text-turmeric">Digital Product Passport</p><h2 className="text-3xl font-black text-ink">{product.name}</h2></div>
      <section className="panel overflow-hidden">
        <img src={product.images?.[0] || "https://picsum.photos/seed/passport/1000/600"} alt="" className="h-72 w-full object-cover" />
        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><StatusBadge status={product.status} /><span className="font-bold">Version v{audit.versionNumber}</span></div>
          <p className="mt-3 text-stone-600">{verification.explanation}</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <Info label="Product ID" value={product.productId} />
            <Info label="Last Verified" value={date(audit.lastVerificationDate)} />
            <Info label="Passport Hash" value={product.passportHash?.slice(0, 18)} />
          </div>
        </div>
      </section>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="panel p-5 lg:col-span-2">
          <h3 className="mb-3 font-black">Materials and Evidence</h3>
          <div className="space-y-3">{materials?.map((material) => <div key={material.materialName} className="rounded-md border border-stone-200 p-3"><b>{material.materialName}</b><p className="text-sm text-stone-600">Seller Claim: YES · Purchase Evidence: {material.purchaseEvidence} · Evidence Status: {material.evidenceStatus} · Physical Verification: NOT GUARANTEED</p></div>)}</div>
        </section>
        <section className="panel p-5">
          <h3 className="mb-3 font-black">QR Verification</h3>
          {product.qrUrl ? <><QRCodeCanvas value={product.qrUrl} size={180} /><a className="btn btn-primary mt-4 w-full" href={product.qrUrl} target="_blank">Open Public Page</a></> : <p className="text-sm text-stone-500">QR is generated after approval.</p>}
        </section>
      </div>
      <section className="panel p-5">
        <h3 className="mb-3 font-black">Fair Compensation</h3>
        <div className="grid gap-3 md:grid-cols-4">{["artisanShare", "cooperativeShare", "platformShare", "otherCosts"].map((key) => <div key={key} className="rounded-md bg-stone-50 p-3"><p className="text-xs uppercase text-stone-500">{key}</p><b>{currency(fairTrade?.[key], fairTrade?.currency)} · {percent(fairTrade?.[key], fairTrade?.sellingPrice)}</b></div>)}</div>
      </section>
      <section className="panel p-5">
        <h3 className="mb-3 font-black">Artisan</h3>
        <p className="font-bold">{artisan.artisanName}</p>
        <p className="text-sm text-stone-500">{artisan.craftType} · Trust Score {artisan.trustScore}/100</p>
      </section>
    </div>
  );
}

function Info({ label, value }) {
  return <div><dt className="text-xs font-bold uppercase text-stone-500">{label}</dt><dd className="break-all font-semibold">{value || "Not available"}</dd></div>;
}
