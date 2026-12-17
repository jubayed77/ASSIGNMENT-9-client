import { redirect } from "next/navigation";

// Auth alias so 401 redirects resolve to the real sign-in page.
export default function LoginPage() {
  redirect("/signin");
}
