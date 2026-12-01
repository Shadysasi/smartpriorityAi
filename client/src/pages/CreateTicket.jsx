import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";
import api from "../services/api";
export default function CreateTicket() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Technical",
    impact: "Individual",
    affectedUsers: 1,
    requestedPriority: "Medium",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/tickets", form);
      navigate(`/tickets/${data._id}`, { state: { created: true } });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create ticket");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mx-auto max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand"
      >
        <ArrowLeft size={16} /> Back
      </button>
      <p className="text-sm font-bold text-brand">NEW SUPPORT REQUEST</p>
      <h1 className="mt-1 text-3xl font-extrabold">Create a ticket</h1>
      <p className="mt-2 text-sm text-slate-500">
        Describe the issue clearly. SmartPriority will analyze it automatically.
      </p>
      <form
        onSubmit={submit}
        className="mt-7 space-y-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-soft sm:p-8"
      >
        {error && (
          <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        )}
        <label className="block text-sm font-bold">
          Ticket title
          <input
            className="field mt-2"
            name="title"
            required
            maxLength="140"
            value={form.title}
            onChange={change}
            placeholder="e.g. Checkout payment is failing"
          />
        </label>
        <label className="block text-sm font-bold">
          Describe the issue
          <textarea
            className="field mt-2 min-h-36 resize-y"
            name="description"
            required
            maxLength="10000"
            value={form.description}
            onChange={change}
            placeholder="What happened? When did it start? Who is affected? What have you tried?"
          />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-bold">
            Category
            <select
              className="field mt-2"
              name="category"
              value={form.category}
              onChange={change}
            >
              {[
                "Technical",
                "Billing",
                "Account access",
                "Product feedback",
                "Security",
                "General",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-bold">
            Business impact
            <select
              className="field mt-2"
              name="impact"
              value={form.impact}
              onChange={change}
            >
              {["Individual", "Team", "Department", "Business-wide"].map(
                (x) => (
                  <option key={x}>{x}</option>
                ),
              )}
            </select>
          </label>
          <label className="block text-sm font-bold">
            Estimated affected users
            <input
              className="field mt-2"
              type="number"
              min="1"
              max="1000000"
              name="affectedUsers"
              value={form.affectedUsers}
              onChange={change}
            />
          </label>
          <label className="block text-sm font-bold">
            Your suggested priority
            <select
              className="field mt-2"
              name="requestedPriority"
              value={form.requestedPriority}
              onChange={change}
            >
              {["Low", "Medium", "High", "Critical"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <span className="mt-1 block text-xs font-normal text-slate-400">
              The AI independently evaluates the final recommendation.
            </span>
          </label>
        </div>
        <div className="flex items-start gap-3 rounded-xl border border-violet-100 bg-violet-50 p-4">
          <Sparkles className="mt-0.5 shrink-0 text-brand" size={19} />
          <p className="text-xs leading-5 text-violet-900">
            After submission, SmartPriority analyzes urgency, sentiment,
            business impact and affected users. You will see the score and
            explanation on the ticket.
          </p>
        </div>
        <div className="flex justify-end">
          <button
            disabled={busy}
            className="rounded-xl bg-brand px-6 py-3 font-bold text-white shadow-lg shadow-violet-200 hover:bg-violet-700 disabled:opacity-60"
          >
            {busy ? "Analyzing ticket..." : "Submit and analyze"}
          </button>
        </div>
      </form>
    </div>
  );
}
