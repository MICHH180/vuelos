"use client";

import { useEffect } from "react";

export default function PantallaError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main role="alert" className="mx-auto flex flex-1 max-w-md flex-col items-center justify-center p-8 text-center">
      <h1 className="text-2xl font-bold text-slate-900">No pudimos cargar los vuelos</h1>
      <p className="mt-3 text-slate-600">Fue un problema temporal. Inténtalo de nuevo en unos segundos.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 rounded-xl bg-indigo-700 px-6 py-3 font-semibold text-white hover:bg-indigo-800"
      >
        Reintentar
      </button>
    </main>
  );
}