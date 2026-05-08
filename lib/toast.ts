import { cookies } from "next/headers";

export async function setServerToast(message: string, type: "success" | "error" = "success") {
  const cookieStore = await cookies();
  cookieStore.set("server_toast", encodeURIComponent(JSON.stringify({ message, type, id: Date.now() })), { 
    path: "/", 
    maxAge: 10,
    httpOnly: false // Must be accessible by document.cookie
  });
}
