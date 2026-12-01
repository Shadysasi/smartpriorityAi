import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus } from "lucide-react";
import api from "../services/api";
import PriorityBadge from "../components/PriorityBadge";
export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(
      () =>
        api
          .get("/tickets", { params: { search, priority, status, limit: 50 } })
          .then((r) => setTickets(r.data.tickets))
          .catch((e) =>
            setError(e.response?.data?.message || "Could not load tickets"),
          )
          .finally(() => setLoading(false)),
      250,
    );
    return () => clearTimeout(timer);
  }, [search, priority, status]);
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-brand">SUPPORT QUEUE</p>
          <h1 className="mt-1 text-3xl font-extrabold">All tickets</h1>
          <p className="mt-2 text-sm text-slate-500">
            Search, filter and review ticket priority recommendations.
          </p>
        </div>
        <Link
          to="/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white"
        >
          <Plus size={17} /> New ticket
        </Link>
      </div>
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-soft sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={17}
          />
          <input
            className="field pl-10"
            placeholder="Search tickets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="field sm:w-44"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="">All priorities</option>
          {["Critical", "High", "Medium", "Low"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          className="field sm:w-44"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {["Open", "In Progress", "Waiting", "Resolved", "Closed"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      {error && (
        <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </p>
      )}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-6 py-4">Ticket details</th>
                <th className="px-6 py-4">AI priority</th>
                <th className="px-6 py-4">Score</th>
                <th className="px-6 py-4">Sentiment</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-6 py-14 text-center text-slate-400"
                  >
                    Loading tickets...
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t._id} className="transition hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <Link
                        to={`/tickets/${t._id}`}
                        className="font-bold hover:text-brand"
                      >
                        {t.title}
                      </Link>
                      <p className="mt-1 text-xs text-slate-400">
                        {t.category} · {t.customer?.name || "Customer"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <PriorityBadge priority={t.finalPriority} />
                      {t.priorityOverridden && (
                        <p className="mt-1 text-[10px] text-slate-400">
                          Manually overridden
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-extrabold">
                        {t.analysis?.score ?? "—"}
                      </span>
                      <span className="text-slate-400">/100</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {t.analysis?.sentiment || "—"}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{t.status}</td>
                    <td className="px-6 py-4 text-slate-400">
                      {new Date(t.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
              {!loading && !tickets.length && (
                <tr>
                  <td
                    colSpan="6"
                    className="px-6 py-14 text-center text-slate-400"
                  >
                    No tickets match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
