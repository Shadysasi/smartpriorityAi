import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity,
  LayoutDashboard,
  Ticket,
  PlusCircle,
  LogOut,
  Sparkles,
  Menu,
  X,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/tickets", label: "All tickets", icon: Ticket },
  { to: "/create", label: "Create ticket", icon: PlusCircle },
];
export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const signOut = () => {
    logout();
    navigate("/login");
  };
  return (
    <div className="min-h-screen bg-canvas text-ink">
      {open && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-slate-950/40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white px-5 py-6 transition-transform md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white">
              <Sparkles size={21} />
            </div>
            <div>
              <p className="font-extrabold tracking-tight">SmartPriority</p>
              <p className="text-xs text-slate-400">AI SUPPORT DESK</p>
            </div>
          </div>
          <button className="md:hidden" onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">
          Workspace
        </p>
        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive ? "bg-brand/10 text-brand" : "text-slate-500 hover:bg-slate-50 hover:text-ink"}`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-gradient-to-br from-[#6257E8] to-[#8B5CF6] p-4 text-white">
          <Activity size={20} />
          <p className="mt-3 text-sm font-bold">Priority intelligence</p>
          <p className="mt-1 text-xs leading-5 text-white/75">
            Surface urgent issues before they become bigger problems.
          </p>
        </div>
        <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-5">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-violet-100 text-brand">
            <UserRound size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{user?.name}</p>
            <p className="text-xs capitalize text-slate-400">{user?.role}</p>
          </div>
          <button
            title="Sign out"
            onClick={signOut}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-500"
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      <main className="min-h-screen md:pl-64">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur md:px-9">
          <button
            className="rounded-lg p-2 hover:bg-slate-100 md:hidden"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
          <div className="hidden md:block">
            <p className="text-sm font-semibold text-slate-500">
              Support operations / <span className="text-ink">Workspace</span>
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>System operational</span>
          </div>
        </header>
        <div className="mx-auto max-w-[1500px] p-5 md:p-9">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
