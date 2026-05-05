import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import type { UserProfile } from "@/lib/types";

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single<UserProfile>();

  return data ?? null;
}

/** Influencer (creator) — must be approved to access campaign features */
export async function requireInfluencerApproved() {
  const profile = await getCurrentUserProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "creator" && profile.role !== "influencer") redirect("/admin/login");
  if (profile.status !== "approved") redirect("/dashboard");
  return profile;
}

/** Any influencer/creator — approved or pending */
export async function requireInfluencer() {
  const profile = await getCurrentUserProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "creator" && profile.role !== "influencer") redirect("/admin/login");
  return profile;
}

/** Keep backward-compat aliases */
export const requireCreatorApproved = requireInfluencerApproved;
export const requireCreator = requireInfluencer;

/** Staff — can verify influencers and track activity */
export async function requireStaff() {
  const profile = await getCurrentUserProfile();
  if (!profile) redirect("/admin/login");
  if (profile.role !== "staff") redirect("/admin/login");
  return profile;
}

/** Admin OR Staff — for shared views */
export async function requireAdminOrStaff() {
  const profile = await getCurrentUserProfile();
  if (!profile) redirect("/admin/login");
  if (profile.role !== "admin" && profile.role !== "staff") redirect("/admin/login");
  return profile;
}

/** Admin only — full platform access */
export async function requireAdmin() {
  const profile = await getCurrentUserProfile();
  if (!profile || profile.role !== "admin") redirect("/admin/login");
  return profile;
}
