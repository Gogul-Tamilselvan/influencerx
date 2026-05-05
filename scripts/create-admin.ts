import { loadEnvConfig } from "@next/env";
const projectDir = process.cwd();
loadEnvConfig(projectDir);

import { createClient } from "@supabase/supabase-js";

async function createAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Missing Supabase credentials in .env.local");
    process.exit(1);
  }

  const adminAuthClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const email = "a@admin.com";
  const password = "admin123";

  console.log(`Creating admin user ${email}...`);

  // 1. Create or update the user in Supabase Auth
  const { data: authData, error: authError } = await adminAuthClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // Auto-confirm email
  });

  let userId = authData?.user?.id;

  if (authError) {
    if (authError.message.toLowerCase().includes("already") || authError.message.toLowerCase().includes("registered")) {
      console.log("User already exists in Auth. Looking up ID...");
      // Find the user by email
      const { data: usersData, error: listError } = await adminAuthClient.auth.admin.listUsers();
      if (listError) {
        console.error("Failed to list users:", listError.message);
        process.exit(1);
      }
      const existingUser = usersData.users.find((u) => u.email === email);
      if (!existingUser) {
        console.error("User already registered but couldn't find them in the list.");
        process.exit(1);
      }
      userId = existingUser.id;

      // Update password just in case
      await adminAuthClient.auth.admin.updateUserById(userId, { password, email_confirm: true });
    } else {
      console.error("Failed to create auth user:", authError.message);
      process.exit(1);
    }
  }

  if (!userId) {
    console.error("Failed to get user ID.");
    process.exit(1);
  }

  console.log(`Auth user ID: ${userId}`);

  // 2. Upsert the profile in the public.users table with role 'admin'
  console.log("Upserting user profile with role 'admin'...");
  const { error: dbError } = await adminAuthClient.from("users").upsert({
    id: userId,
    email: email,
    name: "System Admin",
    role: "admin",
    status: "approved",
    phone: "0000000000",
    phone_verified: true,
    email_verified: true,
    niche: "Admin",
    location: "HQ",
    followers_count: 0,
    instagram_link: "",
  });

  if (dbError) {
    console.error("Failed to update user profile:", dbError.message);
    process.exit(1);
  }

  console.log(`✅ Successfully created/updated admin access!`);
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);
}

createAdmin();
