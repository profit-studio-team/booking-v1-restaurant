// Production build without Supabase config: never show a broken site or a
// dashboard. Tell the site owner what to add instead.
export default function SetupScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-50 px-6">
      <div className="card w-full max-w-lg p-8 text-center sm:p-10">
        <h1 className="display text-3xl text-ink-900">
          This website isn't connected to its database yet.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-400">
          Site owner: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your hosting environment
          variables, then redeploy.
        </p>
      </div>
    </div>
  );
}
