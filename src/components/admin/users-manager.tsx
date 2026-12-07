"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createResetLink, createUser, updateUser } from "@/cms/admin-actions";
import { ROLE_LABEL, type Role } from "@/lib/auth/permissions";

type U = { id: string; email: string; full_name: string; role: Role; disabled: boolean; last_login_at: string | null };
export function UsersManager({ users, me }: { users: U[]; me: string }) {
  const [f, setF] = useState({ email: "", name: "", role: "content_editor", password: "" });
  const [msg, setMsg] = useState<{ t: "ok" | "err"; s: string } | null>(null);
  const [link, setLink] = useState<{ id: string; url: string } | null>(null);
  const [pending, start] = useTransition(); const router = useRouter();
  return (
    <div className="space-y-6">
      {msg && <p role={msg.t === "err" ? "alert" : "status"} className={`rounded-lg p-3 text-sm font-semibold ${msg.t === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-danger"}`}>{msg.s}</p>}
      {link && <div className="a-card border-brand p-4 text-sm"><p className="font-bold text-ink">Password reset link (valid 1 hour, works once)</p><p className="mt-1 break-all rounded bg-surface p-2 font-mono text-xs">{link.url}</p><p className="mt-2 text-xs text-muted">Send this to the user privately. It is not shown again.</p></div>}
      <div className="a-card overflow-x-auto"><table className="w-full min-w-[40rem] text-left text-sm"><thead className="bg-surface text-xs uppercase tracking-wider text-muted"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
        <tbody className="divide-y divide-[var(--a-line)]">{users.map((u) => (
          <tr key={u.id}><td className="px-4 py-3"><b className="text-ink">{u.full_name}</b><div className="text-xs text-muted">{u.email}</div></td>
            <td className="px-4 py-3"><select aria-label={`Role for ${u.email}`} className="a-input !w-auto" value={u.role} onChange={(e) => start(async () => { const r = await updateUser(u.id, e.target.value, u.disabled); setMsg(r.ok ? { t: "ok", s: "Role updated." } : { t: "err", s: r.error }); router.refresh(); })}>{(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></td>
            <td className="px-4 py-3">{u.disabled ? <span className="a-badge a-badge-red">Disabled</span> : <span className="a-badge a-badge-green">Active</span>}</td>
            <td className="px-4 py-3"><div className="flex justify-end gap-2">
              <button className="a-btn a-btn-sm" onClick={() => start(async () => { const r = await createResetLink(u.id); if (r.ok) setLink({ id: u.id, url: location.origin + r.path }); })}>Reset link</button>
              {u.id !== me && <button className="a-btn a-btn-sm" onClick={() => start(async () => { const r = await updateUser(u.id, u.role, !u.disabled); setMsg(r.ok ? { t: "ok", s: u.disabled ? "User enabled." : "User disabled and signed out." } : { t: "err", s: r.error }); router.refresh(); })}>{u.disabled ? "Enable" : "Disable"}</button>}
            </div></td></tr>))}</tbody></table></div>
      <form className="a-card grid gap-3 p-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await createUser(f.email, f.name, f.role, f.password); if (r.ok) { setF({ email: "", name: "", role: "content_editor", password: "" }); setMsg({ t: "ok", s: "User created." }); router.refresh(); } else setMsg({ t: "err", s: r.error }); }); }}>
        <h2 className="font-bold text-ink sm:col-span-2">Add a user</h2>
        <div><label className="a-label" htmlFor="un">Full name</label><input id="un" className="a-input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="a-label" htmlFor="ue">Email</label><input id="ue" type="email" className="a-input" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label className="a-label" htmlFor="ur">Role</label><select id="ur" className="a-input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></div>
        <div><label className="a-label" htmlFor="up">Temporary password</label><input id="up" type="password" minLength={10} autoComplete="new-password" className="a-input" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /><p className="a-help">At least 10 characters. They can change it after signing in.</p></div>
        <div className="sm:col-span-2"><button className="a-btn a-btn-primary" disabled={pending}>Create user</button></div>
      </form>
    </div>
  );
}
