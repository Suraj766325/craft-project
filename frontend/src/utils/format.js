import dayjs from "dayjs";

export const currency = (value, code = "INR") =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: code, maximumFractionDigits: 0 }).format(Number(value || 0));

export const date = (value) => (value ? dayjs(value).format("DD MMM YYYY") : "Not set");

export const percent = (part, total) => `${total ? Math.round((Number(part || 0) / Number(total)) * 100) : 0}%`;
