import { requireCreator } from "@/lib/auth";
import SettingsPageClient from "./SettingsPageClient";

export const revalidate = 60;

export default async function SettingsPage() {
  const profile = await requireCreator();
  return <SettingsPageClient profile={profile} />;
}
