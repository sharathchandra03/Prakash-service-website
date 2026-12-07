"use client";
import { useActionState } from "react";
import { completeReset } from "@/lib/auth/actions";

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(completeReset.bind(null, token), undefined);
  return (
    <form action={action} className="mt-4 space-y-4">
      <div><label className="a-label" htmlFor="next">New password</label><input id="next" name="next" type="password" minLength={10} autoComplete="new-password" required className="a-input" /><p className="a-help">At least 10 characters.</p></div>
      <div><label className="a-label" htmlFor="confirm">Confirm password</label><input id="confirm" name="confirm" type="password" autoComplete="new-password" required className="a-input" /></div>
      {state?.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-danger">{state.error}</p>}
      <button disabled={pending} className="a-btn a-btn-primary w-full">{pending ? "Saving…" : "Set password"}</button>
    </form>
  );
}
