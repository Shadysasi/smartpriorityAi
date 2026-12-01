import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.code === "ERR_NETWORK"
            ? "Cannot reach the backend. Make sure the server is running at http://localhost:5000."
            : err.message || "Registration failed"),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-5 py-10">
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-3xl bg-white p-8 shadow-soft"
      >
        <div className="mb-7">
          <p className="text-sm font-bold text-brand">SMARTPRIORITY AI</p>
          <h1 className="mt-2 text-3xl font-extrabold">Create your account</h1>
          <p className="mt-2 text-sm text-slate-500">
            Start organizing support requests intelligently.
          </p>
        </div>
        {error && (
          <p className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        )}
        {[
          ["name", "Full name", "text"],
          ["email", "Email address", "email"],
          ["password", "Password (8+ characters)", "password"],
        ].map(([name, label, type]) => (
          <label key={name} className="mb-4 block text-sm font-semibold">
            {label}
            <input
              className="field mt-2"
              name={name}
              type={type}
              required
              minLength={name === "password" ? 8 : undefined}
              value={form[name]}
              onChange={change}
            />
          </label>
        ))}
        <button
          disabled={busy}
          className="mt-3 w-full rounded-xl bg-brand py-3.5 font-bold text-white disabled:opacity-60"
        >
          {busy ? "Creating..." : "Create account"}
        </button>
        <p className="mt-6 text-center text-sm text-slate-500">
          Already registered?{" "}
          <Link to="/login" className="font-bold text-brand">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
