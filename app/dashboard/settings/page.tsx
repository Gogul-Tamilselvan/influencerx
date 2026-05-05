import { requireCreator } from "@/lib/auth";
import SettingsPageClient from "./SettingsPageClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const profile = await requireCreator();
  return <SettingsPageClient profile={profile} />;
}
