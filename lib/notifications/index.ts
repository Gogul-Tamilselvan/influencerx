import { sendEmail } from "@/lib/notifications/email";
import { sendWhatsApp } from "@/lib/notifications/whatsapp";

interface NotifyInput {
  email?: string;
  phone?: string;
  subject: string;
  message: string;
}

const buildEmailHtml = (subject: string, message: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; -webkit-font-smoothing: antialiased;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" max-width="600" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); border: 1px solid #e2e8f0;">
          
          <!-- Header -->
          <tr>
            <td style="padding: 32px 40px; background: linear-gradient(to right, #2563eb, #4f46e5); text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">Epiqu Network</h1>
            </td>
          </tr>
          
          <!-- Body -->
          <tr>
            <td style="padding: 40px;">
              <h2 style="margin: 0 0 24px 0; color: #0f172a; font-size: 20px; font-weight: 700;">${subject}</h2>
              <div style="color: #475569; font-size: 16px; line-height: 1.6; font-weight: 500;">
                ${message.split('\\n').map(p => `<p style="margin: 0 0 16px 0;">${p}</p>`).join('')}
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 32px 40px; background-color: #f1f5f9; text-align: center; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0; color: #64748b; font-size: 14px; font-weight: 500;">
                © ${new Date().getFullYear()} Epiqu Network. All rights reserved.
              </p>
              <p style="margin: 8px 0 0 0; color: #94a3b8; font-size: 12px;">
                This is an automated message. Please do not reply directly to this email.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

export async function notifyUser(input: NotifyInput) {
  const jobs: Promise<unknown>[] = [];

  if (input.email) {
    jobs.push(sendEmail(input.email, input.subject, buildEmailHtml(input.subject, input.message)));
  }

  if (input.phone) {
    jobs.push(
      sendWhatsApp({
        mobile: input.phone,
        variables: { message: input.message },
      }),
    );
  }

  await Promise.all(jobs);
}
