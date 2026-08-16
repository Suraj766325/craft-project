export const statusColors = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  AI_REVIEW: "bg-blue-100 text-blue-800 border-blue-200",
  APPROVED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  MANUAL_REVIEW: "bg-orange-100 text-orange-800 border-orange-200",
  REJECTED: "bg-red-100 text-red-800 border-red-200",
  SUSPENDED: "bg-red-950 text-white border-red-950",
  BLACKLISTED: "bg-stone-950 text-white border-stone-950",
  VERIFIED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  UNDER_REVIEW: "bg-orange-100 text-orange-800 border-orange-200",
  TRUSTED: "bg-teal-100 text-teal-800 border-teal-200",
  SELLER_PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  SHIPPED: "bg-purple-100 text-purple-800 border-purple-200",
  DELIVERED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-red-100 text-red-800 border-red-200",
  OPEN: "bg-yellow-100 text-yellow-800 border-yellow-200",
  RESOLVED_BUYER: "bg-emerald-100 text-emerald-800 border-emerald-200",
  DISMISSED: "bg-stone-100 text-stone-800 border-stone-200"
};

export const prettyStatus = (status = "") => status.replaceAll("_", " ");
