import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { getSession, safeRedirectPath } from "@/lib/session";
import { getSiteSettings } from "@/lib/queries/settings";

/** Shared by /login and /register: the split screen from the design. */
export async function AuthScreen({
  mode,
  redirectParam,
}: {
  mode: "login" | "register";
  redirectParam?: string;
}) {
  const redirectTo = safeRedirectPath(redirectParam);
  const [session, settings] = await Promise.all([getSession(), getSiteSettings()]);
  if (session) redirect(redirectTo);

  return (
    <div className="w-full max-w-[440px] rounded-sm border border-line bg-white p-6 sm:p-10">
      <AuthForm mode={mode} emailEnabled={settings.emailLoginEnabled} smsEnabled={settings.smsLoginEnabled} redirectTo={redirectTo} />
    </div>
  );
}
