"use client";

import { usePathname } from "next/navigation";
import { AdminSidebar } from "@/app/components";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Auth pages must NOT have the sidebar
  const noSidebarPaths = ["/admin/login", "/admin/verify-otp"];
  if (noSidebarPaths.some((p) => pathname.startsWith(p))) {
    return <>{children}</>;
  }

  return (
    <div className="dashboard-shell">
      <input type="checkbox" id="mobile-menu" className="hidden" />
      <label htmlFor="mobile-menu" className="sidebar-overlay"></label>
      <AdminSidebar />
      <div className="sidebar-content">{children}</div>
    </div>
  );
}
