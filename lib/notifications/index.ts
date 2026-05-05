import { sendEmail } from "@/lib/notifications/email";
import { sendWhatsApp } from "@/lib/notifications/whatsapp";

interface NotifyInput {
  email?: string;
  phone?: string;
  subject: string;
  message: string;
}

export async function notifyUser(input: NotifyInput) {
  const jobs: Promise<unknown>[] = [];

  if (input.email) {
    jobs.push(sendEmail(input.email, input.subject, `<p>${input.message}</p>`));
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
