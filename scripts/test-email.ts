import { loadEnvConfig } from "@next/env";
const projectDir = process.cwd();
loadEnvConfig(projectDir);

import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

async function test() {
  console.log("Sending test email using key:", process.env.RESEND_API_KEY ? "Found" : "Not Found");
  console.log("From:", process.env.RESEND_FROM_EMAIL);

  try {
    const data = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "noreply@digitalteenz.com",
      to: "gogultamilselvan@gmail.com",
      subject: "Test Email from InfluenceX 🚀",
      html: `
        <div style="font-family: sans-serif; padding: 20px; text-align: center;">
          <h1 style="color: #2563eb;">It works! 🎉</h1>
          <p>This is a test email sent using the Resend API directly from your application.</p>
          <p>If you're reading this, your email integration is successfully set up!</p>
        </div>
      `,
    });

    console.log("Response:", data);
  } catch (err) {
    console.error("Error:", err);
  }
}

test();
