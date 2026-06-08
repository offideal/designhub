import { redirect } from "next/navigation";

/**
 * Root page redirects to /dashboard.
 * Once auth is implemented (Phase 3), unauthenticated users
 * will be redirected to /login instead.
 */
export default function RootPage() {
  redirect("/dashboard");
}
