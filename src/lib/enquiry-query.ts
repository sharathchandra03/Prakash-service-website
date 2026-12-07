export function enquiryWhere(sp: { q?: string; status?: string; from?: string; to?: string }) {
  const where: string[] = []; const p: unknown[] = [];
  if (sp.status && ["new", "contacted", "booked", "completed", "closed", "spam"].includes(sp.status)) { p.push(sp.status); where.push(`status=$${p.length}`); }
  if (sp.q) { p.push(sp.q.slice(0, 100)); where.push(`(name ilike '%'||$${p.length}||'%' or phone ilike '%'||$${p.length}||'%' or coalesce(email,'') ilike '%'||$${p.length}||'%' or message ilike '%'||$${p.length}||'%')`); }
  if (sp.from && /^\d{4}-\d{2}-\d{2}$/.test(sp.from)) { p.push(sp.from); where.push(`created_at >= $${p.length}::date`); }
  if (sp.to && /^\d{4}-\d{2}-\d{2}$/.test(sp.to)) { p.push(sp.to); where.push(`created_at < ($${p.length}::date + 1)`); }
  return { w: where.length ? "where " + where.join(" and ") : "", p };
}
/** Spreadsheet formula injection guard: cells that start with = + - @ are prefixed with an apostrophe. */
export const csvCell = (v: unknown) => {
  let s = v === null || v === undefined ? "" : v instanceof Date ? v.toISOString() : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};
