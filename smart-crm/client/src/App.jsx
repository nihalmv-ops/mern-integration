// Temporary Phase 1 homepage verifying React + Vite + Tailwind CSS setup
// Phase 1 setup വിജയകരമാണെന്ന് കാണിക്കുന്ന താൽക്കാലിക ഹോംപേജ്
export default function App() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <section className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-md border border-slate-200 text-center space-y-4">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
          Phase 1 Setup
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          SmartCRM
        </h1>
        <p className="text-base font-medium text-slate-600">
          Customer Relationship Management System
        </p>
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-700">
          Frontend setup successful
        </div>
      </section>
    </main>
  );
}
