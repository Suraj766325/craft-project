import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { FiUserPlus } from "react-icons/fi";
import { api, uploadConfig } from "../services/api.js";
import { setCredentials } from "../slices/authSlice.js";

const initial = {
  fullName: "",
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
  phoneNumber: "",
  country: "India",
  state: "",
  district: "",
  city: "",
  village: "",
  address: "",
  artisanName: "",
  craftCategory: "",
  craftType: "",
  yearsOfExperience: "",
  description: "",
  associatedWithCooperative: false,
  cooperativeName: ""
};

export default function Register() {
  const { role = "buyer" } = useParams();
  const isSeller = role === "seller";
  const [form, setForm] = useState(initial);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    body.append("role", isSeller ? "SELLER" : "BUYER");
    if (profilePhoto) body.append("profilePhoto", profilePhoto);
    try {
      const { data } = await api.post("/auth/register", body, uploadConfig);
      dispatch(setCredentials(data.data));
      toast.success(isSeller ? "Seller registered. Verification pending." : "Buyer registered.");
      navigate(isSeller ? "/seller/dashboard" : "/buyer/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    }
  };

  return (
    <main className="min-h-screen bg-linen px-4 py-8">
      <form onSubmit={submit} className="mx-auto max-w-5xl">
        <Link to="/" className="text-xl font-black text-leaf">CraftPass</Link>
        <div className="mt-6 panel p-6">
          <p className="text-xs font-bold uppercase text-turmeric">{isSeller ? "Register as Seller" : "Register as Buyer"}</p>
          <h1 className="mt-1 text-3xl font-black text-ink">{isSeller ? "Create artisan account" : "Create buyer account"}</h1>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {["fullName", "username", "email", "phoneNumber", "password", "confirmPassword"].map((field) => (
              <label key={field}>
                <span className="label">{field.replace(/([A-Z])/g, " $1")}</span>
                <input className="field" type={field.toLowerCase().includes("password") ? "password" : field === "email" ? "email" : "text"} value={form[field]} onChange={(e) => update(field, e.target.value)} />
              </label>
            ))}
            <label>
              <span className="label">Profile photo</span>
              <input className="field" type="file" accept="image/*" onChange={(e) => setProfilePhoto(e.target.files?.[0])} />
            </label>
          </div>
        </div>

        <div className="mt-4 panel p-6">
          <h2 className="font-black text-ink">Location</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {["country", "state", "district", "city", "village", "address"].map((field) => (
              <label key={field}><span className="label">{field}</span><input className="field" value={form[field]} onChange={(e) => update(field, e.target.value)} /></label>
            ))}
          </div>
        </div>

        {isSeller && (
          <div className="mt-4 panel p-6">
            <h2 className="font-black text-ink">Artisan information</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {["artisanName", "craftCategory", "craftType", "yearsOfExperience", "cooperativeName"].map((field) => (
                <label key={field}><span className="label">{field.replace(/([A-Z])/g, " $1")}</span><input className="field" value={form[field]} onChange={(e) => update(field, e.target.value)} /></label>
              ))}
              <label className="flex items-center gap-2 pt-6 text-sm font-semibold"><input type="checkbox" checked={form.associatedWithCooperative} onChange={(e) => update("associatedWithCooperative", e.target.checked)} /> Associated with cooperative</label>
              <label className="md:col-span-3"><span className="label">Description</span><textarea className="field min-h-28" value={form.description} onChange={(e) => update("description", e.target.value)} /></label>
            </div>
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <button className="btn btn-primary"><FiUserPlus /> Register</button>
        </div>
      </form>
    </main>
  );
}
