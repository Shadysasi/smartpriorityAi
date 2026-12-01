import { useEffect, useState } from "react";
import {
  AlertOctagon,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Layers3,
  Plus,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../services/api";
import PriorityBadge from "../components/PriorityBadge";

const Stat = ({ label, value, icon: Icon, tone, sub }) => (
  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft">
    <div className="flex items-center justify-between">
      <span className="text-sm font-semibold text-slate-500">{label}</span>
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
        <Icon size={19} />
      </span>
    </div>
    <p className="mt-4 text-3xl font-extrabold tracking-tight">
      {value ?? "—"}
    </p>
    <p className="mt-1 text-xs text-slate-400">{sub}</p>
  </div>
);
export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([api.get("/tickets/dashboard"), api.get("/tickets?limit=6")])
      .then(([s, t]) => {
        setStats(s.data);
        setTickets(t.data.tickets);
      })
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load dashboard"),
      );
  }, []);
  const chart = [
    { name: "Critical", count: stats?.critical || 0 },
    { name: "High", count: stats?.high || 0 },
    { name: "Medium", count: stats?.medium || 0 },
    { name: "Low", count: stats?.low || 0 },
  ];
  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-brand">OVERVIEW</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
            Support command center
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            A clear view of the issues that need your attention.
          </p>
        </div>
        <Link
          to="/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 hover:bg-violet-700"
        >
          <Plus size={17} /> Create ticket
        </Link>
      </div>
      {error && (
        <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Total tickets"
          value={stats?.total}
          icon={Layers3}
          tone="bg-violet-50 text-brand"
          sub="Tickets in your workspace"
        />
        <Stat
          label="Critical priority"
          value={stats?.critical}
          icon={AlertOctagon}
          tone="bg-rose-50 text-rose-600"
          sub="Requires immediate attention"
        />
        <Stat
          label="Active tickets"
          value={stats?.open}
          icon={Clock3}
          tone="bg-amber-50 text-amber-600"
          sub="Open, in progress or waiting"
        />
        <Stat
          label="Resolved tickets"
          value={stats?.resolved}
          icon={CheckCircle2}
          tone="bg-emerald-50 text-emerald-600"
          sub="Successfully resolved"
        />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold">Priority distribution</h2>
              <p className="mt-1 text-xs text-slate-400">
                Tickets grouped by AI-recommended priority
              </p>
            </div>
            <span className="rounded-lg bg-violet-50 p-2 text-brand">
              <TrendingUp size={18} />
            </span>
          </div>
          <div className="mt-5 h-64">
            {stats ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chart}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#EDF0F5"
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#8490A4", fontSize: 12 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#8490A4", fontSize: 12 }}
                  />
                  <Tooltip cursor={{ fill: "#F7F7FC" }} />
                  <Bar
                    dataKey="count"
                    fill="#7165E8"
                    radius={[7, 7, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center text-sm text-slate-400">
                Loading analytics...
              </div>
            )}
          </div>
        </section>
        <section className="rounded-2xl bg-[#191733] p-6 text-white shadow-soft">
          <div className="flex items-center gap-2 text-violet-300">
            <Sparkles size={18} />
            <span className="text-xs font-bold uppercase tracking-widest">
              Smart insight
            </span>
          </div>
          <h2 className="mt-5 text-2xl font-extrabold">
            Prioritize with context.
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Every new ticket is evaluated for urgency, customer sentiment,
            business impact and affected users. The score helps your team focus
            on what matters first.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/10 p-3">
              <p className="text-2xl font-extrabold">
                {stats?.high + stats?.critical || 0}
              </p>
              <p className="mt-1 text-xs text-slate-300">
                High attention tickets
              </p>
            </div>
            <div className="rounded-xl bg-white/10 p-3">
              <p className="text-2xl font-extrabold">
                {stats?.total
                  ? Math.round(((stats.resolved || 0) / stats.total) * 100)
                  : 0}
                %
              </p>
              <p className="mt-1 text-xs text-slate-300">Resolved share</p>
            </div>
          </div>
        </section>
      </div>
      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
          <div>
            <h2 className="font-extrabold">Recent tickets</h2>
            <p className="mt-1 text-xs text-slate-400">
              Latest support activity
            </p>
          </div>
          <Link
            to="/tickets"
            className="flex items-center gap-1 text-sm font-bold text-brand"
          >
            View all <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-6 py-3">Ticket</th>
                <th className="px-6 py-3">Priority</th>
                <th className="px-6 py-3">AI score</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tickets.map((t) => (
                <tr key={t._id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-4">
                    <p className="font-bold">{t.title}</p>
                    <p className="mt-1 text-xs text-slate-400">{t.category}</p>
                  </td>
                  <td className="px-6 py-4">
                    <PriorityBadge priority={t.finalPriority} />
                  </td>
                  <td className="px-6 py-4 font-bold">
                    {t.analysis?.score ?? "—"}/100
                  </td>
                  <td className="px-6 py-4 text-slate-500">{t.status}</td>
                  <td className="px-6 py-4 text-slate-400">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {!tickets.length && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-slate-400"
                  >
                    No tickets yet. Create your first support ticket.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
