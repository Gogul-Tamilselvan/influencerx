import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://tednjtcqkxmhtthresxb.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRlZG5qdGNxa3htaHR0aHJlc3hiIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NzYzNjMyNiwiZXhwIjoyMDkzMjEyMzI2fQ.Rk0zwZMGs0_09bgpQNKURx_EbLz4XLKl9wjbfdX7vlA";

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDb() {
  console.log("Checking applications table...");
  const { data: apps, error: appsError } = await supabase.from("applications").select("*");
  if (appsError) {
    console.error("Error fetching applications:", appsError);
  } else {
    console.log("Applications:", apps);
  }

  console.log("\nChecking users table...");
  const { data: users, error: usersError } = await supabase.from("users").select("id, email, role, status");
  if (usersError) {
    console.error("Error fetching users:", usersError);
  } else {
    console.log("Users:", users);
  }

  console.log("\nChecking campaigns table...");
  const { data: campaigns, error: campError } = await supabase.from("campaigns").select("id, title, status");
  if (campError) {
    console.error("Error fetching campaigns:", campError);
  } else {
    console.log("Campaigns:", campaigns);
  }
}

checkDb();
