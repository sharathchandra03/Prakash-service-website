import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/session";
import { LoginForm } from "./form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  if (await currentUser()) redirect("/admin");
  const sp = await searchParams;
  return (
    <main className="admin grid place-items-center px-4 py-10">
      <div className="a-card w-full max-w-sm p-7 shadow-soft">
        <p className="font-display text-xl font-extrabold text-ink">Prakash<span className="text-brand-deep"> Admin</span></p>
        <h1 className="mt-5 text-lg font-bold text-ink">Sign in</h1>
        {sp.reset && <p role="status" className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">Password updated. Sign in with your new password.</p>}
        <LoginForm />
        <p className="mt-5 text-xs text-muted">Forgot your password? Ask a Super Admin to send you a reset link.</p>
      </div>
    </main>
  );
}
