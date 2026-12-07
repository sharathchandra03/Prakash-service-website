"use client";
import { useActionState } from "react";
import { login } from "@/lib/auth/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="mt-4 space-y-4" noValidate>
      <div><label className="a-label" htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required defaultValue={state?.email} className="a-input" /></div>
      <div><label className="a-label" htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required className="a-input" /></div>
      {state?.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-danger">{state.error}</p>}
      <button disabled={pending} className="a-btn a-btn-primary w-full">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
