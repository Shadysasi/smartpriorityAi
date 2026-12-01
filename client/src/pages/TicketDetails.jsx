import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BrainCircuit,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import PriorityBadge from "../components/PriorityBadge";
export default function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");
  async function load() {
    try {
      const { data } = await api.get(`/tickets/${id}`);
      setTicket(data);
    } catch (e) {
      setError(e.response?.data?.message || "Ticket not found");
    }
  }
  useEffect(() => {
    load();
  }, [id]);
  async function update(payload) {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.patch(`/tickets/${id}`, payload);
      setTicket(data);
    } catch (e) {
      setError(e.response?.data?.message || "Update failed");
    } finally {
      setBusy(false);
    }
  }
  async function reanalyze() {
    setBusy(true);
    try {
      const { data } = await api.post(`/tickets/${id}/reanalyze`);
      setTicket(data);
    } catch (e) {
      setError(e.response?.data?.message || "Analysis failed");
    } finally {
      setBusy(false);
    }
  }
  if (!ticket)
    return (
      <div>
        <Link to="/tickets" className="text-sm font-bold text-brand">
          ← Back to tickets
        </Link>
        <p className="mt-6 text-sm text-slate-500">
          {error || "Loading ticket..."}
        </p>
      </div>
    );
  const a = ticket.analysis || {};
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <button
        onClick={() => navigate("/tickets")}
        className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand"
      >
        <ArrowLeft size={16} /> All tickets
      </button>
      {error && (
        <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </p>
      )}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand">
            {ticket.category} · {ticket.status}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
            {ticket.title}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Submitted by {ticket.customer?.name} ·{" "}
            {new Date(ticket.createdAt).toLocaleString()}
          </p>
        </div>
        <PriorityBadge priority={ticket.finalPriority} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.3fr_.9fr]">
        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
            <h2 className="font-extrabold">Issue description</h2>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {ticket.description}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
              <div>
                <p className="text-xs text-slate-400">Business impact</p>
                <p className="mt-1 text-sm font-bold">{ticket.impact}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Affected users</p>
                <p className="mt-1 text-sm font-bold">{ticket.affectedUsers}</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-2">
              <BrainCircuit className="text-brand" />
              <h2 className="font-extrabold">AI analysis reasoning</h2>
            </div>
            <div className="mt-5 space-y-3">
              {a.reasoning?.map((r, i) => (
                <div key={i} className="flex gap-3 text-sm text-slate-600">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand" />
                  {r}
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-xl bg-violet-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-violet-700">
                Recommended next action
              </p>
              <p className="mt-2 text-sm leading-6 text-violet-950">
                {a.recommendedAction}
              </p>
            </div>
            <p className="mt-4 text-xs text-slate-400">
              Analysis source: {a.source || "rules"} · Confidence:{" "}
              {Math.round((a.confidence || 0) * 100)}%
            </p>
          </div>
        </section>
        <aside className="space-y-5">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-2">
              <Sparkles className="text-brand" size={19} />
              <h2 className="font-extrabold">Priority intelligence</h2>
            </div>
            <div className="mt-5 flex items-end gap-2">
              <span className="text-5xl font-extrabold tracking-tight">
                {a.score ?? "—"}
              </span>
              <span className="pb-1 text-sm text-slate-400">/ 100 score</span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-brand"
                style={{ width: `${a.score || 0}%` }}
              />
            </div>
            <div className="mt-5 flex items-center justify-between text-sm">
              <span className="text-slate-500">Recommended priority</span>
              <PriorityBadge priority={a.priority} />
            </div>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-slate-500">Customer sentiment</span>
              <span className="font-bold">{a.sentiment || "Neutral"}</span>
            </div>
            <div className="mt-5 flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
              <ShieldCheck size={16} className="shrink-0 text-emerald-600" /> AI
              recommendation is advisory. Authorized staff can override it.
            </div>
            {["admin", "agent"].includes(user?.role) && (
              <button
                disabled={busy}
                onClick={reanalyze}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-bold hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw size={15} /> Re-run analysis
              </button>
            )}
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
            <h2 className="font-extrabold">Manage ticket</h2>
            <label className="mt-4 block text-xs font-bold text-slate-500">
              STATUS
              <select
                disabled={busy}
                className="field mt-2"
                value={ticket.status}
                onChange={(e) => update({ status: e.target.value })}
              >
                {["Open", "In Progress", "Waiting", "Resolved", "Closed"].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
            </label>
            {["admin", "agent"].includes(user?.role) && (
              <>
                <label className="mt-4 block text-xs font-bold text-slate-500">
                  FINAL PRIORITY
                  <select
                    className="field mt-2"
                    value={ticket.finalPriority}
                    onChange={(e) =>
                      update({
                        finalPriority: e.target.value,
                        overrideReason: reason,
                      })
                    }
                  >
                    {["Critical", "High", "Medium", "Low"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label className="mt-4 block text-xs font-bold text-slate-500">
                  OVERRIDE REASON (OPTIONAL)
                  <textarea
                    className="field mt-2 min-h-20"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Explain why the recommendation is being changed"
                  />
                </label>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
