import { z } from "zod";

const serverSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().default(""),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().default(""),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().default(""),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z.string().optional(),
  MSG91_AUTH_KEY: z.string().optional(),
  MSG91_FLOW_ID: z.string().optional(),
  APP_BASE_URL: z.string().optional(),
});

const parsed = serverSchema.parse(process.env);
export const env = {
  ...parsed,
  SUPABASE_PUBLIC_KEY:
    parsed.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || parsed.NEXT_PUBLIC_SUPABASE_ANON_KEY,
};
