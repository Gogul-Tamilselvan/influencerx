import { CreatorSidebar } from "@/app/components";
import { requireCreator } from "@/lib/auth";

export default async function CreatorLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireCreator();
  return (
    <div className="dashboard-shell">
      <input type="checkbox" id="mobile-menu" className="hidden" />
      <label htmlFor="mobile-menu" className="sidebar-overlay" />
      <CreatorSidebar profile={{ name: profile.name, niche: profile.niche }} />
      <div className="sidebar-content">{children}</div>
    </div>
  );
}
