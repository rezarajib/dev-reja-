export default function ShopDetailLoading() {
  return (
    <div className="min-h-screen bg-slate-50" aria-busy="true">
      <div className="h-16 border-b border-slate-200 bg-white" />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="h-5 w-36 animate-pulse rounded bg-slate-200" />
        <div className="mt-4 h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </main>
    </div>
  );
}
