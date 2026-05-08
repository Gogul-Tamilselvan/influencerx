export type UserRole = "creator" | "influencer" | "staff" | "admin";
export type CreatorStatus = "pending" | "approved" | "rejected";
export type ApplicationStatus =
  | "applied"
  | "active"
  | "submitted"
  | "rejected"
  | "resubmitted"
  | "approved"
  | "paid"
  | "completed";

export type PaymentStatus = "pending" | "paid";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  phone: string;
  instagram_link: string;
  followers_count: number;
  niche: string;
  location: string;
  role: UserRole;
  status: CreatorStatus;
  phone_verified: boolean;
  email_verified: boolean;
  price_per_reel: number | null;
  profile_picture_url?: string | null;
  upi_link?: string | null;
  bank_account_name?: string | null;
  bank_account_number?: string | null;
  bank_ifsc_code?: string | null;
  bank_name?: string | null;
  rejection_reason: string | null;
  assigned_staff_id?: string | null;
  created_at?: string;
  updated_at?: string;
}
