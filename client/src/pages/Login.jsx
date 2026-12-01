import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to sign in");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-[#17152F] p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-violet-500">
            <Sparkles />
          </div>
          <b className="text-xl">SmartPriority AI</b>
        </div>
        <div className="max-w-lg">
          <p className="mb-5 text-xs font-bold uppercase tracking-[.25em] text-violet-300">
            Intelligent support operations
          </p>
          <h1 className="text-5xl font-extrabold leading-tight tracking-tight">
            Know what needs attention.{" "}
            <span className="text-violet-300">Act faster.</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-300">
            AI-assisted ticket prioritization gives your team clarity when every
            issue competes for attention.
          </p>
        </div>
        <p className="text-xs text-slate-500">
          SMART SUPPORT. BETTER OUTCOMES.
        </p>
      </div>
      <div className="flex items-center justify-center px-6 py-12">
        <form onSubmit={submit} className="w-full max-w-md">
          <div className="mb-9 flex items-center gap-3 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white">
              <Sparkles />
            </div>
            <b>SmartPriority AI</b>
          </div>
          <p className="text-sm font-bold text-brand">WELCOME BACK</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
            Sign in to your workspace
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Enter your account details to continue.
          </p>
          {error && (
            <p className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </p>
          )}
          <label className="mt-8 block text-sm font-semibold">
            Email address
            <input
              className="field mt-2"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
            />
          </label>
          <label className="mt-5 block text-sm font-semibold">
            Password
            <input
              className="field mt-2"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
            />
          </label>
          <button
            disabled={busy}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:opacity-60"
          >
            {busy ? "Signing in..." : "Sign in"}
            <ArrowRight size={17} />
          </button>
          <p className="mt-6 text-center text-sm text-slate-500">
            New to SmartPriority?{" "}
            <Link
              className="font-bold text-brand hover:underline"
              to="/register"
            >
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
