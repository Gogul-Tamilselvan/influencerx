import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://tednjtcqkxmhtthresxb.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRlZG5qdGNxa3htaHR0aHJlc3hiIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NzYzNjMyNiwiZXhwIjoyMDkzMjEyMzI2fQ.Rk0zwZMGs0_09bgpQNKURx_EbLz4XLKl9wjbfdX7vlA";

const supabase = createClient(supabaseUrl, supabaseKey);

async function testQuery() {
  const { data, error } = await supabase
    .from("applications")
    .select(`
      id, 
      status, 
      post_link, 
      caption, 
      review_feedback, 
      submission_images,
      created_at,
      creator:users(name, instagram_link, followers_count, niche, location)
    `)
    .eq("campaign_id", "b11b8256-6177-4273-bdeb-a8b6cb8be06e");
    
  console.log("Data:", JSON.stringify(data, null, 2));
  console.log("Error:", error);
}

testQuery();
