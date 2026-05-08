"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, LayoutDashboard, Briefcase, Users, FileText, Menu, IndianRupee, Settings, Sparkles, Shield, Activity, UserCog, Bell, Inbox, Workflow } from "lucide-react";
import { signOut } from "@/app/actions";

/* ═══════════════════════════════════════
   ADMIN SIDEBAR
═══════════════════════════════════════ */
export function AdminSidebar() {
  const pathname = usePathname();

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/creators", label: "Creator Review", icon: Users },
    { href: "/admin/applications", label: "Apply Requests", icon: Inbox },
    { href: "/admin/campaigns", label: "Campaigns", icon: Briefcase },
    { href: "/admin/tasks", label: "Task Pipeline", icon: FileText },
    { href: "/admin/notices", label: "Notices", icon: Bell },
    { href: "/admin/earnings", label: "Financials", icon: IndianRupee },
    { href: "/admin/staff", label: "Staff & Work", icon: UserCog },
  ];

  return (
    <aside className="sidebar admin-sidebar flex flex-col justify-between">
      <div>
        <div className="h-24 flex items-center px-5 border-b border-slate-100/90">
          <div className="admin-brand">
            <div className="admin-brand-logo">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <p className="admin-brand-title">InfluenceX</p>
              <p className="admin-brand-subtitle">Admin Console</p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-1">
          <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-[0.14em] mb-3 mt-1">Operations</p>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`sidebar-link admin-link ${pathname === link.href ? "active" : ""}`}
            >
              <link.icon className="w-5 h-5" />
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-slate-100/90 space-y-3">
        <div className="admin-status-chip">
          <Activity className="w-3.5 h-3.5" />
          Secure Session
        </div>
        <form action={signOut}>
          <button className="sidebar-link admin-signout w-full">
            <LogOut className="w-5 h-5" /> Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}

/* ═══════════════════════════════════════
   STAFF SIDEBAR
═══════════════════════════════════════ */
export function StaffSidebar() {
  const pathname = usePathname();

  const links = [
    { href: "/staff", label: "Dashboard", icon: LayoutDashboard },
    { href: "/staff/influencers", label: "Creators", icon: Users },
    { href: "/staff/tasks", label: "Task Review", icon: FileText },
  ];

  return (
    <aside className="sidebar flex flex-col justify-between">
      <div>
        <div className="h-20 flex items-center gap-2.5 px-6 border-b border-slate-100">
          <span className="font-extrabold text-slate-900 text-xl tracking-tight">InfluenceX Staff</span>
        </div>

        <div className="p-4 space-y-1">
          <p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 mt-2">Menu</p>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`sidebar-link ${pathname === link.href ? "active" : ""}`}
            >
              <link.icon className="w-5 h-5" />
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-slate-100">
        <form action={signOut}>
          <button className="sidebar-link w-full text-red-600 hover:bg-red-50">
            <LogOut className="w-5 h-5" /> Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}

/* ═══════════════════════════════════════
   CREATOR SIDEBAR
═══════════════════════════════════════ */
export function CreatorSidebar({ profile }: { profile?: { name: string, niche: string, profile_picture_url?: string | null } }) {
  const pathname = usePathname();

  const links = [
    { href: "/dashboard", label: "My Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/campaigns", label: "Browse Campaigns", icon: Briefcase },
    { href: "/dashboard/workflow", label: "Active Workflow", icon: Workflow },
    { href: "/dashboard/earnings", label: "Earnings", icon: IndianRupee },
    { href: "/dashboard/settings", label: "Settings", icon: Settings },
  ];

  return (
    <aside className="sidebar creator-sidebar flex flex-col justify-between">
      <div>
        <div className="h-24 flex items-center px-5 border-b border-slate-100/90">
          <div className="creator-brand">
            <div className="creator-brand-logo">IX</div>
            <div>
              <p className="creator-brand-title">InfluenceX</p>
              <p className="creator-brand-subtitle">Creator Workspace</p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-1">
          <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-[0.14em] mb-3 mt-1">Creator</p>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`sidebar-link creator-link ${pathname === link.href ? "active" : ""}`}
            >
              <link.icon className="w-5 h-5" />
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-slate-100/90 space-y-3">
        {profile && (
          <div className="creator-profile-card">
            {profile.profile_picture_url ? (
              <img src={profile.profile_picture_url} alt={profile.name} className="w-11 h-11 rounded-2xl object-cover shrink-0" />
            ) : (
              <div className="w-11 h-11 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-700 font-extrabold shrink-0">
                {profile.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">{profile.name}</p>
              <p className="text-xs text-slate-500 truncate">{profile.niche}</p>
            </div>
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-500">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
          </div>
        )}
        <form action={signOut}>
          <button className="sidebar-link creator-signout w-full">
            <LogOut className="w-5 h-5" /> Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}

/* ═══════════════════════════════════════
   TOPBAR
═══════════════════════════════════════ */
export function TopBar({ title, subtitle }: { title: string, subtitle?: string }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const isStaff = pathname.startsWith("/staff");
  const badgeText = isAdmin ? "Admin Workspace" : isStaff ? "Staff Workspace" : "Creator Workspace";

  return (
    <header className="top-bar">
      <div className="flex items-center gap-4">
        <label htmlFor="mobile-menu" className="md:hidden cursor-pointer p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg">
          <Menu className="w-6 h-6" />
        </label>
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
          {subtitle && <p className="text-[11px] md:text-sm text-slate-500 mt-0.5 md:mt-1">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${
          isAdmin
            ? "bg-violet-50 text-violet-700 border-violet-100"
            : isStaff
              ? "bg-sky-50 text-sky-700 border-sky-100"
              : "bg-emerald-50 text-emerald-700 border-emerald-100/50"
        }`}>
          <IndianRupee className="w-3.5 h-3.5" />
          <span className="text-xs font-bold">{badgeText}</span>
        </div>
      </div>
    </header>
  );
}

/* ═══════════════════════════════════════
   STAT CARD
═══════════════════════════════════════ */
export function StatCard({ label, value, icon, color = "blue" }: { label: string, value: string | number, icon: React.ReactNode, color?: string }) {
  const colors: Record<string, string> = {
    blue: "text-blue-600",
    emerald: "text-emerald-600",
    amber: "text-amber-600",
    purple: "text-purple-600",
  };

  return (
    <div className="app-card hover:-translate-y-1 hover:shadow-md cursor-default group flex flex-col justify-between min-h-[120px]">
      <div className={`flex items-center transition-transform group-hover:scale-105 ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-bold text-slate-900 mb-0.5">{label}</p>
        <p className="text-xs text-slate-500 font-medium">{value} total</p>
      </div>
    </div>
  );
}
