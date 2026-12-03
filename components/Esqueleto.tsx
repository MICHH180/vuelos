export function Esqueleto() {
  return (
    <div role="status" className="animate-pulse space-y-4 motion-reduce:animate-none">
      <span className="sr-only">Cargando vuelos…</span>
      <div className="h-44 rounded-3xl bg-white shadow-xl ring-1 ring-slate-200 sm:h-28" />
      <div className="h-6 w-48 rounded bg-slate-200 sm:mt-10" />
      {[1, 2, 3].map((n) => (
        <div key={n} className="h-48 rounded-3xl bg-slate-200 md:h-40" />
      ))}
    </div>
  );
}