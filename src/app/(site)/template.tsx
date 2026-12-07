/** Re-mounts on every navigation: a short opacity fade (no transform, so fixed/sticky children keep working). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div style={{ animation: "fade-in 0.35s ease-out" }}>{children}</div>;
}
