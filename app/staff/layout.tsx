import { StaffSidebar } from "@/app/components";

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dashboard-shell">
      <input type="checkbox" id="mobile-menu" className="hidden" />
      <label htmlFor="mobile-menu" className="sidebar-overlay"></label>
      <StaffSidebar />
      <div className="sidebar-content">{children}</div>
    </div>
  );
}
