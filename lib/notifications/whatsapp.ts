import { env } from "@/lib/env";

interface WhatsAppPayload {
  mobile: string;
  variables: Record<string, string>;
}

export async function sendWhatsApp(payload: WhatsAppPayload) {
  if (!env.MSG91_AUTH_KEY || !env.MSG91_FLOW_ID) {
    return;
  }

  await fetch("https://control.msg91.com/api/v5/flow/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authkey: env.MSG91_AUTH_KEY,
    },
    body: JSON.stringify({
      flow_id: env.MSG91_FLOW_ID,
      recipients: [
        {
          mobiles: `91${payload.mobile.replace(/\D/g, "")}`,
          ...payload.variables,
        },
      ],
    }),
  });
}
