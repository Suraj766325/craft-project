import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { FiLogIn } from "react-icons/fi";
import { api } from "../services/api.js";
import { setCredentials } from "../slices/authSlice.js";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      dispatch(setCredentials(data.data));
      toast.success("Welcome back");
      const role = data.data.user.role.toLowerCase();
      navigate(`/${role}/dashboard`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-linen px-4">
      <form onSubmit={submit} className="panel w-full max-w-md p-6">
        <Link to="/" className="text-xl font-black text-leaf">CraftPass</Link>
        <h1 className="mt-6 text-2xl font-black text-ink">Login</h1>
        <p className="mt-1 text-sm text-stone-500">Demo accounts use Password@123 after seeding.</p>
        <div className="mt-6 space-y-4">
          <label><span className="label">Email</span><input className="field" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label><span className="label">Password</span><input className="field" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        </div>
        <button disabled={loading} className="btn btn-primary mt-6 w-full"><FiLogIn /> Login</button>
        <div className="mt-4 flex justify-between text-sm">
          <Link className="font-semibold text-leaf" to="/register/seller">Register seller</Link>
          <Link className="font-semibold text-leaf" to="/register/buyer">Register buyer</Link>
        </div>
      </form>
    </main>
  );
}
