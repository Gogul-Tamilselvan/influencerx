export async function sendOtpViaMSG91(phone: string) {
  const authKey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_TEMPLATE_ID;

  if (!authKey) {
    throw new Error("MSG91_AUTH_KEY is not configured in .env.local");
  }

  // If no template ID is provided, MSG91 has a default OTP template, but it's best to provide one.
  const url = new URL("https://control.msg91.com/api/v5/otp");
  if (templateId) url.searchParams.append("template_id", templateId);
  url.searchParams.append("mobile", phone);
  // Optional: url.searchParams.append("otp_length", "6");

  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      authkey: authKey,
      "Content-Type": "application/json",
    },
    // body: JSON.stringify({}) // Some MSG91 endpoints require a body, some don't. SendOTP usually doesn't require body if params are in URL.
  });

  const data = await response.json();
  if (data.type === "error") {
    return { success: false, message: data.message || "Failed to send OTP" };
  }

  return { success: true };
}

export async function verifyOtpViaMSG91(phone: string, otp: string) {
  const authKey = process.env.MSG91_AUTH_KEY;

  if (!authKey) {
    throw new Error("MSG91_AUTH_KEY is not configured in .env.local");
  }

  const url = new URL("https://control.msg91.com/api/v5/otp/verify");
  url.searchParams.append("mobile", phone);
  url.searchParams.append("otp", otp);

  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      authkey: authKey,
    },
  });

  const data = await response.json();
  if (data.type === "error") {
    return { success: false, message: data.message || "Invalid OTP" };
  }

  return { success: true };
}
