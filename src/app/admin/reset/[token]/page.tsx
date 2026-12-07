import { ResetForm } from "./form";
export default async function Reset({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <main className="admin grid place-items-center px-4 py-10">
      <div className="a-card w-full max-w-sm p-7 shadow-soft">
        <h1 className="text-lg font-bold text-ink">Choose a new password</h1>
        <ResetForm token={token} />
      </div>
    </main>
  );
}
