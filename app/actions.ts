"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import {
  requireAdmin,
  requireAdminOrStaff,
  requireInfluencerApproved,
  requireInfluencer,
  getCurrentUserProfile,
} from "@/lib/auth";
import { notifyUser } from "@/lib/notifications";
import { setServerToast } from "@/lib/toast";

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function requireValue(formData: FormData, key: string, label: string) {
  const val = String(formData.get(key) ?? "").trim();
  if (!val) throw new Error(`${label} is required.`);
  return val;
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

type ActorProfile = { id: string; role: string };
type AdminSupabaseClient = Awaited<ReturnType<typeof createAdminSupabase>>;

async function requireAssignedCreator(
  profile: ActorProfile,
  creatorId: string,
  adminSupabase: AdminSupabaseClient,
) {
  if (profile.role === "admin") return;

  const { data, error } = await adminSupabase
    .from("users")
    .select("id")
    .eq("id", creatorId)
    .eq("assigned_staff_id", profile.id)
    .single();

  if (error || !data) {
    throw new Error("You can only manage creators assigned to you.");
  }
}

async function getApplicationCreatorId(applicationId: string, adminSupabase: AdminSupabaseClient) {
  const { data, error } = await adminSupabase
    .from("applications")
    .select("creator_id, campaign_id")
    .eq("id", applicationId)
    .single();

  if (error || !data) throw new Error("Application not found.");
  return data;
}

/* ─────────────────────────────────────────────
   AUTH ACTIONS
───────────────────────────────────────────── */

export async function signUpCreator(formData: FormData) {
  const email = requireValue(formData, "email", "Email");
  if (!isValidEmail(email)) throw new Error("Invalid email format.");
  const password = requireValue(formData, "password", "Password");
  if (password.length < 6) throw new Error("Password must be at least 6 characters.");

  const name = requireValue(formData, "name", "Name");
  const phone = requireValue(formData, "phone", "Phone number");

  const adminSupabase = await createAdminSupabase();
  const { data: existingUser } = await adminSupabase.from("users").select("id").eq("email", email).maybeSingle();
  if (existingUser) {
    throw new Error("This email is already registered.");
  }

  const supabase = await createServerSupabase();
  const payload = {
    name,
    phone,
    instagram_link: value(formData, "instagram_link"),
    followers_count: Number(value(formData, "followers_count") || 0),
    niche: value(formData, "niche"),
    location: value(formData, "location"),
  };

  const headersList = await headers();
  const host = headersList.get("host") || "localhost:3000";
  const protocol = headersList.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  const baseUrl = process.env.APP_BASE_URL || `${protocol}://${host}`;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${baseUrl}/login` },
  });

  if (error) throw new Error(error.message);
  if (!data.user) throw new Error("Unable to create user.");
  if (data.session) await supabase.auth.signOut();

  const { error: insertError } = await adminSupabase.from("users").upsert({
    id: data.user.id,
    email,
    role: "creator",
    status: "pending",
    phone_verified: false,
    email_verified: false,
    price_per_reel: null,
    ...payload,
  });

  if (insertError) {
    console.error("Failed to insert user profile:", insertError.message);
  }

  redirect("/signup-success");
}

/** Influencer login — no OTP needed for regular login */
export async function login(formData: FormData) {
  const supabase = await createServerSupabase();
  const email = value(formData, "email");
  const password = value(formData, "password");
  const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

  if (!authData.user.email_confirmed_at) {
    await supabase.auth.signOut();
    return { error: "Please verify your email address before logging in. Check your inbox for the confirmation link." };
  }

  let { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", authData.user.id)
    .single();

  if (!profile && authData.user) {
    const { error: upsertError } = await supabase.from("users").upsert({
      id: authData.user.id,
      email: authData.user.email!,
      name: "Creator",
      phone: "0000000000",
      instagram_link: "",
      followers_count: 0,
      niche: "Unknown",
      location: "Unknown",
      role: "creator",
      status: "pending",
      phone_verified: false,
      email_verified: false,
      price_per_reel: null,
    });
    
    if (upsertError) return { error: "Profile creation failed: " + upsertError.message };
    
    const { data: newProfile } = await supabase
      .from("users")
      .select("*")
      .eq("id", authData.user.id)
      .single();
      
    profile = newProfile;
    if (!profile) return { error: "Profile could not be fetched after creation." };
  }

  if (profile?.role === "admin" || profile?.role === "staff") {
    await supabase.auth.signOut();
    return { error: "Please use the Admin/Staff portal to sign in." };
  }

  if (profile?.role !== "creator" && profile?.role !== "influencer") {
    return { error: `Login failed: Invalid role (${profile?.role}).` };
  }

  redirect("/dashboard");
}

/** Admin / Staff login — no OTP needed */
export async function adminLogin(formData: FormData) {
  const supabase = await createServerSupabase();
  const email = value(formData, "email");
  const password = value(formData, "password");

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

  const profile = await getCurrentUserProfile();
  if (!profile) return { error: "Account not found. Contact administrator." };

  if (profile.role !== "admin" && profile.role !== "staff") {
    await supabase.auth.signOut();
    return { error: "Access denied. Use the Influencer portal to sign in." };
  }

  if (profile.role === "admin") redirect("/admin");
  if (profile.role === "staff") redirect("/staff");
}

/** Verify phone from dashboard using Firebase token */
export async function verifyPhoneAction(formData: FormData) {
  const profile = await getCurrentUserProfile();
  if (!profile) throw new Error("Not authenticated. Please log in.");

  const firebaseToken = value(formData, "firebase_token");
  if (!firebaseToken) throw new Error("Verification token missing. Please try again.");

  let decoded: { phone_number?: string };
  try {
    const { getFirebaseAdmin } = await import("@/lib/firebase-admin");
    const adminAuth = getFirebaseAdmin();
    decoded = await adminAuth.verifyIdToken(firebaseToken);
  } catch {
    throw new Error("OTP verification failed. Please try again.");
  }

  if (!decoded.phone_number) {
    throw new Error("Invalid token payload.");
  }

  const cleanProfilePhone = (profile.phone ?? "").replace(/[\s+\-()]/g, "");
  const cleanTokenPhone = decoded.phone_number.replace(/[\s+\-()]/g, "");
  
  if (!cleanTokenPhone.endsWith(cleanProfilePhone.slice(-10))) {
    throw new Error("Verified phone number does not match your registered number.");
  }

  // Update DB
  const supabase = await createServerSupabase();
  const { error } = await supabase
    .from("users")
    .update({ phone_verified: true })
    .eq("id", profile.id);

  if (error) {
    throw new Error("Failed to update profile verification status.");
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function signOut() {
  const profile = await getCurrentUserProfile();
  const supabase = await createServerSupabase();
  const cookieStore = await cookies();
  cookieStore.delete("signup_phone");
  await supabase.auth.signOut();
  await setServerToast("Logged out successfully.");
  if (profile?.role === "admin" || profile?.role === "staff") {
    redirect("/admin/login");
  }
  redirect("/");
}

/* ─────────────────────────────────────────────
   STAFF MANAGEMENT (Admin only)
───────────────────────────────────────────── */

export async function createStaff(formData: FormData) {
  await requireAdmin();
  const adminSupabase = await createAdminSupabase();

  const email = requireValue(formData, "email", "Email");
  if (!isValidEmail(email)) throw new Error("Invalid email format.");
  const name = requireValue(formData, "name", "Name");
  const phone = requireValue(formData, "phone", "Phone number");
  const password = requireValue(formData, "password", "Password");
  if (password.length < 6) throw new Error("Password must be at least 6 characters.");

  const { data: existingUser } = await adminSupabase.from("users").select("id").eq("email", email).maybeSingle();
  if (existingUser) {
    throw new Error("This email is already registered.");
  }

  // Create auth user via admin client
  const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (authError || !authData.user) {
    throw new Error(authError?.message ?? "Failed to create staff account.");
  }

  // Insert profile
  const { error: profileError } = await adminSupabase.from("users").insert({
    id: authData.user.id,
    email,
    name,
    phone: phone || "0000000000",
    instagram_link: "",
    followers_count: 0,
    niche: "N/A",
    location: "N/A",
    role: "staff",
    status: "approved",
    phone_verified: true,
    email_verified: true,
    price_per_reel: null,
  });

  if (profileError) throw new Error(profileError.message);

  await setServerToast("Staff account created successfully!");
  revalidatePath("/admin/staff");
}

export async function deleteStaff(formData: FormData) {
  await requireAdmin();
  const adminSupabase = await createAdminSupabase();
  const staffId = value(formData, "staff_id");

  const { error } = await adminSupabase.auth.admin.deleteUser(staffId);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/staff");
}

export async function assignStaffWork(formData: FormData) {
  const admin = await requireAdmin();
  const adminSupabase = await createAdminSupabase();

  const staffId = value(formData, "staff_id");
  const title = value(formData, "title");
  const workType = value(formData, "work_type");
  const priority = value(formData, "priority") || "medium";
  const dueDate = value(formData, "due_date") || null;

  if (!staffId || !title || !workType) {
    throw new Error("Staff member, work type, and title are required.");
  }

  const { error } = await adminSupabase.from("staff_assignments").insert({
    staff_id: staffId,
    assigned_by: admin.id,
    title,
    work_type: workType,
    priority,
    due_date: dueDate,
    notes: value(formData, "notes") || null,
    status: "open",
  });

  if (error) throw new Error(error.message);

  await setServerToast("Work assigned successfully!");
  revalidatePath("/admin/staff");
  revalidatePath("/staff");
}

export async function assignCreatorToStaff(formData: FormData) {
  await requireAdmin();
  const adminSupabase = await createAdminSupabase();

  const creatorId = value(formData, "creator_id");
  const staffId = value(formData, "staff_id") || null;

  if (!creatorId) throw new Error("Creator is required.");

  const { error } = await adminSupabase
    .from("users")
    .update({ assigned_staff_id: staffId })
    .eq("id", creatorId)
    .eq("role", "creator");

  if (error) throw new Error(error.message);

  await setServerToast(staffId ? "Creator assigned to staff." : "Creator unassigned from staff.");
  revalidatePath("/admin/staff");
  revalidatePath("/admin/creators");
  revalidatePath("/staff");
  revalidatePath("/staff/influencers");
  revalidatePath("/staff/tasks");
}

export async function updateStaffAssignmentStatus(formData: FormData) {
  await requireAdmin();
  const adminSupabase = await createAdminSupabase();
  const assignmentId = value(formData, "assignment_id");
  const status = value(formData, "status");

  if (!assignmentId || !status) {
    throw new Error("Assignment and status are required.");
  }

  const { error } = await adminSupabase
    .from("staff_assignments")
    .update({ status })
    .eq("id", assignmentId);

  if (error) throw new Error(error.message);

  revalidatePath("/admin/staff");
  revalidatePath("/staff");
}

export async function completeMyStaffAssignment(formData: FormData) {
  const profile = await requireAdminOrStaff();
  const adminSupabase = await createAdminSupabase();
  const assignmentId = value(formData, "assignment_id");

  if (!assignmentId) throw new Error("Assignment is required.");

  let query = adminSupabase
    .from("staff_assignments")
    .update({ status: "completed" })
    .eq("id", assignmentId);

  if (profile.role === "staff") {
    query = query.eq("staff_id", profile.id);
  }

  const { error } = await query;
  if (error) throw new Error(error.message);

  await setServerToast("Assignment marked as completed!");
  revalidatePath("/admin/staff");
  revalidatePath("/staff");
}

/* ─────────────────────────────────────────────
   INFLUENCER / CREATOR MANAGEMENT (Admin + Staff)
───────────────────────────────────────────── */

export async function approveCreator(formData: FormData) {
  try {
    const profile = await requireAdminOrStaff();
    const supabase = await createAdminSupabase();
    const creatorId = value(formData, "creator_id");
    await requireAssignedCreator(profile, creatorId, supabase);
    const { data } = await supabase
      .from("users")
      .update({ status: "approved", rejection_reason: null })
      .eq("id", creatorId)
      .select("email, phone, name")
      .single();
    if (data) {
      await notifyUser({ email: data.email, phone: data.phone, subject: "Profile approved", message: `Hi ${data.name}, your creator account is approved.` });
    }
    await setServerToast("Creator approved successfully!");
    revalidatePath("/admin");
    revalidatePath("/admin/creators");
    revalidatePath("/staff/influencers");
  } catch (err: any) {
    await setServerToast(err.message || "Failed to approve creator", "error");
  }
}

export async function rejectCreator(formData: FormData) {
  try {
    const profile = await requireAdminOrStaff();
    const supabase = await createAdminSupabase();
    const creatorId = value(formData, "creator_id");
    const reason = value(formData, "reason");
    await requireAssignedCreator(profile, creatorId, supabase);
    const { data } = await supabase
      .from("users")
      .update({ status: "rejected", rejection_reason: reason })
      .eq("id", creatorId)
      .select("email, phone, name")
      .single();
    if (data) {
      await notifyUser({ email: data.email, phone: data.phone, subject: "Profile rejected", message: `Hi ${data.name}, profile review was rejected. Reason: ${reason || "N/A"}` });
    }
    await setServerToast("Creator rejected.");
    revalidatePath("/admin");
    revalidatePath("/staff/influencers");
  } catch (err: any) {
    await setServerToast(err.message || "Failed to reject creator", "error");
  }
}

/* ─────────────────────────────────────────────
   CAMPAIGN ACTIONS (Admin only)
───────────────────────────────────────────── */

export async function createCampaign(formData: FormData) {
  let success = false;
  try {
    const admin = await requireAdmin();
    const supabase = await createServerSupabase();
    const brand_name = requireValue(formData, "brand_name", "Brand Name");
    const title = requireValue(formData, "title", "Campaign Title");
    const deliverables = requireValue(formData, "deliverables", "Deliverables");
    const requirements = requireValue(formData, "requirements", "Requirements");
    const deadline = requireValue(formData, "deadline", "Deadline");
    const budgetRaw = Number(value(formData, "budget") || 0);
    if (budgetRaw < 0) throw new Error("Budget cannot be negative.");

    const { error } = await supabase.from("campaigns").insert({
      brand_name,
      title,
      deliverables,
      budget: budgetRaw,
      creator_budget: value(formData, "creator_budget") ? Number(value(formData, "creator_budget")) : null,
      deadline,
      requirements,
      status: "open",
      created_by: admin.id,
    });
    
    if (error) throw new Error(error.message);

    await setServerToast("Campaign successfully launched!");
    revalidatePath("/admin/campaigns");
    revalidatePath("/dashboard");
    success = true;
  } catch (err: any) {
    await setServerToast(err.message || "Failed to launch campaign", "error");
  }
  
  if (success) {
    redirect("/admin/campaigns");
  }
}

/* ─────────────────────────────────────────────
   APPLICATION ACTIONS (Influencer)
───────────────────────────────────────────── */

export async function applyToCampaign(formData: FormData) {
  try {
    const creator = await requireInfluencerApproved();
    const supabase = await createServerSupabase();
    const campaignId = value(formData, "campaign_id");

    const { error } = await supabase.from("applications").insert({
      creator_id: creator.id,
      campaign_id: campaignId,
      status: "applied",
    });

    if (error) throw new Error(error.message);

    const { data: campaignData } = await supabase
      .from("campaigns")
      .select("title, brand_name")
      .eq("id", campaignId)
      .single();

    if (creator.email && campaignData) {
      await notifyUser({
        email: creator.email,
        phone: creator.phone,
        subject: "Application Submitted Successfully",
        message: `Hi ${creator.name}, your application for "${campaignData.title}" by ${campaignData.brand_name} has been received. We will review it and let you know if you are selected.`
      });
    }

    await setServerToast("Applied to campaign successfully!");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/campaigns");
    revalidatePath(`/dashboard/campaigns/${campaignId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/tasks");
    revalidatePath("/admin/campaigns");
    revalidatePath(`/admin/campaigns/${campaignId}`);
    revalidatePath("/staff/tasks");
  } catch (err: any) {
    await setServerToast(err.message, "error");
  }
}

export async function submitTask(formData: FormData) {
  try {
    const creator = await requireInfluencerApproved();
    const supabase = await createServerSupabase();
    const images = formData.getAll("submission_images") as string[];
    await supabase
      .from("applications")
      .update({ status: "submitted", post_link: value(formData, "post_link"), caption: value(formData, "caption"), submission_images: images.filter(Boolean) })
      .eq("id", value(formData, "application_id"))
      .eq("creator_id", creator.id);
    await setServerToast("Task submitted successfully!");
    revalidatePath("/dashboard");
    revalidatePath("/admin/tasks");
    revalidatePath("/staff/tasks");
  } catch (err: any) {
    await setServerToast(err.message || "Failed to submit task", "error");
  }
}

export async function resubmitTask(formData: FormData) {
  try {
    const creator = await requireInfluencerApproved();
    const supabase = await createServerSupabase();
    const images = formData.getAll("submission_images") as string[];
    await supabase
      .from("applications")
      .update({ status: "resubmitted", post_link: value(formData, "post_link"), caption: value(formData, "caption"), submission_images: images.filter(Boolean) })
      .eq("id", value(formData, "application_id"))
      .eq("creator_id", creator.id);
    await setServerToast("Task resubmitted successfully!");
    revalidatePath("/dashboard");
    revalidatePath("/admin/tasks");
    revalidatePath("/staff/tasks");
  } catch (err: any) {
    await setServerToast(err.message || "Failed to resubmit task", "error");
  }
}

export async function updatePricePerReel(formData: FormData) {
  try {
    const profile = await requireInfluencerApproved();
    const supabase = await createServerSupabase();
    const price = Number(value(formData, "price_per_reel"));
    if (isNaN(price) || price < 0 || price > 10000000) throw new Error("Invalid price value.");
    await supabase.from("users").update({ price_per_reel: price }).eq("id", profile.id);
    await setServerToast("Rate updated successfully!");
    revalidatePath("/dashboard");
  } catch (err: any) {
    await setServerToast(err.message, "error");
  }
}

export async function updateCreatorSettings(formData: FormData) {
  try {
    const profile = await requireInfluencer();
    const supabase = await createServerSupabase();

    const followersCount = Number(value(formData, "followers_count") || 0);
    const pricePerReelRaw = value(formData, "price_per_reel");
    const pricePerReel = pricePerReelRaw ? Number(pricePerReelRaw) : null;

    const updates = {
      name: value(formData, "name"),
      instagram_link: value(formData, "instagram_link"),
      niche: value(formData, "niche"),
      location: value(formData, "location"),
      followers_count: Number.isNaN(followersCount) ? 0 : followersCount,
      price_per_reel: pricePerReel !== null && Number.isNaN(pricePerReel) ? null : pricePerReel,
      upi_link: value(formData, "upi_link") || null,
      bank_account_name: value(formData, "bank_account_name") || null,
      bank_account_number: value(formData, "bank_account_number") || null,
      bank_ifsc_code: value(formData, "bank_ifsc_code") || null,
      bank_name: value(formData, "bank_name") || null,
    };

    const { error } = await supabase.from("users").update(updates).eq("id", profile.id);
    if (error) throw new Error(error.message);

    await setServerToast("Profile settings updated.");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/settings");
    revalidatePath("/admin/creators");
    revalidatePath("/staff/influencers");
  } catch (err: any) {
    await setServerToast(err.message, "error");
    // Don't throw so SettingsPageClient form completes and the global toaster picks it up!
  }
}

/* ─────────────────────────────────────────────
   TASK REVIEW ACTIONS (Admin + Staff)
───────────────────────────────────────────── */

export async function acceptApplication(formData: FormData) {
  try {
    const profile = await requireAdminOrStaff();
    const supabase = await createAdminSupabase();
    const applicationId = value(formData, "application_id");
    const campaignId = value(formData, "campaign_id");
    const application = await getApplicationCreatorId(applicationId, supabase);
    await requireAssignedCreator(profile, application.creator_id, supabase);
    const resolvedCampaignId = campaignId || application.campaign_id || "";
    await supabase.from("applications").update({ status: "active" }).eq("id", applicationId);

    const { data: appDetails } = await supabase
      .from("applications")
      .select("creator:users!applications_creator_id_fkey(name, email, phone), campaign:campaigns(title)")
      .eq("id", applicationId)
      .single();
      
    if (appDetails) {
      const creator = Array.isArray(appDetails.creator) ? appDetails.creator[0] : appDetails.creator as any;
      const campaign = Array.isArray(appDetails.campaign) ? appDetails.campaign[0] : appDetails.campaign as any;
      if (creator?.email) {
        await notifyUser({
          email: creator.email,
          phone: creator.phone,
          subject: "Campaign Application Accepted",
          message: `Hi ${creator.name}, your application for "${campaign?.title}" has been accepted! You can now start working on the campaign tasks.`
        });
      }
    }

    await setServerToast("Application accepted!");
    revalidatePath("/admin"); revalidatePath("/admin/tasks"); revalidatePath("/admin/campaigns");
    if (resolvedCampaignId) revalidatePath(`/admin/campaigns/${resolvedCampaignId}`);
    revalidatePath("/staff/tasks"); revalidatePath("/dashboard");
  } catch (err: any) {
    await setServerToast(err.message || "Failed to accept application", "error");
  }
}

export async function rejectApplication(formData: FormData) {
  try {
    const profile = await requireAdminOrStaff();
    const supabase = await createAdminSupabase();
    const applicationId = value(formData, "application_id");
    const campaignId = value(formData, "campaign_id");
    const application = await getApplicationCreatorId(applicationId, supabase);
    await requireAssignedCreator(profile, application.creator_id, supabase);
    const resolvedCampaignId = campaignId || application.campaign_id || "";
    await supabase.from("applications").update({ status: "rejected", review_feedback: "Application was not accepted for this campaign." }).eq("id", applicationId);

    const { data: appDetails } = await supabase
      .from("applications")
      .select("creator:users!applications_creator_id_fkey(name, email, phone), campaign:campaigns(title)")
      .eq("id", applicationId)
      .single();
      
    if (appDetails) {
      const creator = Array.isArray(appDetails.creator) ? appDetails.creator[0] : appDetails.creator as any;
      const campaign = Array.isArray(appDetails.campaign) ? appDetails.campaign[0] : appDetails.campaign as any;
      if (creator?.email) {
        await notifyUser({
          email: creator.email,
          phone: creator.phone,
          subject: "Campaign Application Update",
          message: `Hi ${creator.name}, unfortunately your application for "${campaign?.title}" was not accepted at this time.`
        });
      }
    }

    await setServerToast("Application rejected.");
    revalidatePath("/admin"); revalidatePath("/admin/tasks"); revalidatePath("/admin/campaigns");
    if (resolvedCampaignId) revalidatePath(`/admin/campaigns/${resolvedCampaignId}`);
    revalidatePath("/staff/tasks"); revalidatePath("/dashboard");
  } catch (err: any) {
    await setServerToast(err.message || "Failed to reject application", "error");
  }
}

export async function reviewSubmission(formData: FormData) {
  try {
    const profile = await requireAdminOrStaff();
    const supabase = await createAdminSupabase();
    const approved = value(formData, "decision") === "approved";
    const status = approved ? "approved" : "rejected";
    const feedback = value(formData, "feedback");
    const applicationId = value(formData, "application_id");
    const campaignId = value(formData, "campaign_id");
    const application = await getApplicationCreatorId(applicationId, supabase);
    await requireAssignedCreator(profile, application.creator_id, supabase);
    const resolvedCampaignId = campaignId || application.campaign_id || "";
    await supabase.from("applications").update({ status, review_feedback: feedback }).eq("id", applicationId);

    // Fetch creator & campaign details to send notification
    const { data: appDetails } = await supabase
      .from("applications")
      .select("creator:users!applications_creator_id_fkey(name, email, phone), campaign:campaigns(title)")
      .eq("id", applicationId)
      .single();

    if (appDetails) {
      const creator = Array.isArray(appDetails.creator) ? appDetails.creator[0] : appDetails.creator as any;
      const campaign = Array.isArray(appDetails.campaign) ? appDetails.campaign[0] : appDetails.campaign as any;
      if (creator?.email) {
        if (approved) {
          await notifyUser({
            email: creator.email,
            phone: creator.phone,
            subject: "🎉 Work Approved — Payment Coming Soon!",
            message: `Hi ${creator.name},\n\nGreat news! Your submitted deliverables for the campaign "${campaign?.title}" have been reviewed and approved by our team.\n\nYour payment is now being processed and will be transferred to your registered account shortly. Thank you for your hard work!`,
          });
        } else {
          await notifyUser({
            email: creator.email,
            phone: creator.phone,
            subject: "Submission Needs Revision",
            message: `Hi ${creator.name},\n\nYour submission for the campaign "${campaign?.title}" requires some revisions.\n\nFeedback: ${feedback || "Please check the platform for more details."}\n\nKindly make the requested changes and resubmit your deliverables from your dashboard.`,
          });
        }
      }
    }

    await setServerToast(approved ? "Submission approved!" : "Submission rejected.");
    revalidatePath("/admin"); revalidatePath("/admin/tasks"); revalidatePath("/admin/campaigns");
    if (resolvedCampaignId) revalidatePath(`/admin/campaigns/${resolvedCampaignId}`);
    revalidatePath("/staff/tasks"); revalidatePath("/dashboard");
  } catch (err: any) {
    await setServerToast(err.message || "Failed to review submission", "error");
  }
}

/* ─────────────────────────────────────────────
   PAYMENT ACTIONS (Admin only)
───────────────────────────────────────────── */

export async function markPaymentPaid(formData: FormData) {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const applicationId = value(formData, "application_id");
  const campaignId = value(formData, "campaign_id");
  const amount = Number(value(formData, "amount"));
  const txnRef = value(formData, "transaction_reference");

  if (!applicationId) throw new Error("Application ID is required.");
  if (isNaN(amount) || amount <= 0) throw new Error("Payment amount must be a positive number.");

  let resolvedCampaignId = campaignId;
  if (!resolvedCampaignId) {
    const { data } = await supabase
      .from("applications")
      .select("campaign_id")
      .eq("id", applicationId)
      .single();
    resolvedCampaignId = data?.campaign_id ?? "";
  }

  await supabase.from("payments").upsert({ application_id: applicationId, amount, payment_status: "paid", transaction_reference: value(formData, "transaction_reference") });
  await supabase.from("applications").update({ status: "paid" }).eq("id", applicationId);

  const { data: appDetails } = await supabase
    .from("applications")
    .select("creator:users!applications_creator_id_fkey(name, email, phone), campaign:campaigns(title)")
    .eq("id", applicationId)
    .single();
    
  if (appDetails) {
    const creator = Array.isArray(appDetails.creator) ? appDetails.creator[0] : appDetails.creator as any;
    const campaign = Array.isArray(appDetails.campaign) ? appDetails.campaign[0] : appDetails.campaign as any;
    if (creator?.email) {
      await notifyUser({
        email: creator.email,
        phone: creator.phone,
        subject: "Payment Processed Successfully",
        message: `Hi ${creator.name}, your payment of ₹${amount.toLocaleString()} for the campaign "${campaign?.title}" has been successfully processed.`
      });
    }
  }

  await setServerToast("Payment marked as paid!");
  revalidatePath("/admin"); revalidatePath("/admin/tasks"); revalidatePath("/admin/campaigns");
  if (resolvedCampaignId) revalidatePath(`/admin/campaigns/${resolvedCampaignId}`);
  revalidatePath("/dashboard");
}

export async function completeTask(formData: FormData) {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const applicationId = value(formData, "application_id");
  const campaignId = value(formData, "campaign_id");

  let resolvedCampaignId = campaignId;
  if (!resolvedCampaignId) {
    const { data } = await supabase
      .from("applications")
      .select("campaign_id")
      .eq("id", applicationId)
      .single();
    resolvedCampaignId = data?.campaign_id ?? "";
  }

  await supabase.from("applications").update({ status: "completed", performance_data: value(formData, "performance_data"), success_metrics: value(formData, "success_metrics") }).eq("id", applicationId);
  await setServerToast("Task marked as completed!");
  revalidatePath("/admin"); revalidatePath("/admin/tasks"); revalidatePath("/admin/campaigns");
  if (resolvedCampaignId) revalidatePath(`/admin/campaigns/${resolvedCampaignId}`);
  revalidatePath("/dashboard");
}

export async function updatePhoneNumber(phone: string) {
  const profile = await requireInfluencer();
  if (!phone || !/^\+?[\d\s\-]{7,15}$/.test(phone)) {
    throw new Error("Invalid phone number format.");
  }
  const supabase = await createServerSupabase();
  const { error } = await supabase
    .from("users")
    .update({ phone: phone.trim(), phone_verified: true })
    .eq("id", profile.id);
  if (error) {
    throw new Error("Failed to update phone number: " + error.message);
  }
  revalidatePath("/dashboard/settings");
}

export async function closeCampaign(formData: FormData) {
  try {
    await requireAdmin();
    const supabase = await createServerSupabase();
    const id = value(formData, "campaign_id");

    const { error } = await supabase
      .from("campaigns")
      .update({ status: "closed" })
      .eq("id", id);

    if (error) throw new Error(error.message);

    await setServerToast("Campaign successfully closed!");
    revalidatePath("/admin/campaigns");
    revalidatePath(`/admin/campaigns/${id}`);
    revalidatePath("/dashboard");
  } catch (err: any) {
    await setServerToast(err.message || "Failed to close campaign", "error");
  }
}

export async function updateCampaign(formData: FormData) {
  let success = false;
  const id = value(formData, "campaign_id");
  try {
    await requireAdmin();
    const supabase = await createServerSupabase();

    const brand_name = requireValue(formData, "brand_name", "Brand Name");
    const title = requireValue(formData, "title", "Campaign Title");
    const deliverables = requireValue(formData, "deliverables", "Deliverables");
    const requirements = requireValue(formData, "requirements", "Requirements");
    const deadline = requireValue(formData, "deadline", "Deadline");
    const budgetRaw = Number(value(formData, "budget") || 0);
    if (budgetRaw < 0) throw new Error("Budget cannot be negative.");

    const updates = {
      brand_name,
      title,
      deliverables,
      budget: budgetRaw,
      creator_budget: value(formData, "creator_budget") ? Number(value(formData, "creator_budget")) : null,
      deadline,
      requirements,
      status: value(formData, "status"),
    };

    const { error } = await supabase
      .from("campaigns")
      .update(updates)
      .eq("id", id);

    if (error) throw new Error(error.message);

    await setServerToast("Campaign successfully updated!");
    revalidatePath("/admin/campaigns");
    revalidatePath(`/admin/campaigns/${id}`);
    revalidatePath("/dashboard");
    success = true;
  } catch (err: any) {
    await setServerToast(err.message || "Failed to update campaign", "error");
  }
  
  if (success) {
    redirect(`/admin/campaigns/${id}`);
  }
}

/* ─────────────────────────────────────────────
   CREATOR NOTICE ACTIONS (Admin only)
───────────────────────────────────────────── */

export async function setCreatorNotice(formData: FormData) {
  try {
    await requireAdmin();
    const adminSupabase = await createAdminSupabase();
    const creatorId = value(formData, "creator_id");
    const notice = value(formData, "notice");
    const noticeTitle = value(formData, "notice_title") || "Notice from Admin";

    if (!creatorId || !notice) throw new Error("Creator and notice message are required.");

    const { error } = await adminSupabase
      .from("users")
      .update({ notice, notice_title: noticeTitle })
      .eq("id", creatorId);

    if (error) throw new Error(error.message);

    const { data: creator } = await adminSupabase
      .from("users")
      .select("name, email, phone")
      .eq("id", creatorId)
      .single();

    if (creator?.email) {
      await notifyUser({
        email: creator.email,
        phone: creator.phone,
        subject: noticeTitle,
        message: `Hi ${creator.name}, you have a new notice from the Admin: ${notice}`
      });
    }

    await setServerToast("Notice sent to creator.");
    revalidatePath("/admin/notices");
    revalidatePath("/dashboard");
  } catch (err: any) {
    await setServerToast(err.message || "Failed to send notice", "error");
  }
}

export async function removeCreatorNotice(formData: FormData) {
  try {
    await requireAdmin();
    const adminSupabase = await createAdminSupabase();
    const creatorId = value(formData, "creator_id");

    if (!creatorId) throw new Error("Creator ID is required.");

    const { error } = await adminSupabase
      .from("users")
      .update({ notice: null, notice_title: null })
      .eq("id", creatorId);

    if (error) throw new Error(error.message);

    await setServerToast("Notice removed.");
    revalidatePath("/admin/notices");
    revalidatePath("/dashboard");
  } catch (err: any) {
    await setServerToast(err.message || "Failed to remove notice", "error");
  }
}
