"use client";
import { useActionState } from "react";
import { changeOwnPassword } from "@/lib/auth/actions";

export function ChangePassword() {
  const [s, action, pending] = useActionState(changeOwnPassword, undefined);
  return (
    <form action={action} className="a-card h-fit space-y-3 p-4">
      <h2 className="font-bold text-ink">Change your password</h2>
      <div><label className="a-label" htmlFor="cp">Current password</label><input id="cp" name="current" type="password" autoComplete="current-password" className="a-input" required /></div>
      <div><label className="a-label" htmlFor="np">New password</label><input id="np" name="next" type="password" minLength={10} autoComplete="new-password" className="a-input" required /></div>
      {s?.error && <p role="alert" className="text-sm font-semibold text-danger">{s.error}</p>}
      {s?.ok && <p role="status" className="text-sm font-semibold text-green-700">{s.ok}</p>}
      <button className="a-btn a-btn-primary" disabled={pending}>Update password</button>
    </form>
  );
}
