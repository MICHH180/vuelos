import { IconoAvion } from "./Iconos";

export function Pie() {
  return (
    <footer className="bg-slate-900 px-5 py-8 text-slate-300">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 text-sm sm:flex-row">
        <p className="flex items-center gap-2 font-bold text-white">
          <IconoAvion className="size-4" /> NubeAir
        </p>
        <p>© 2026 NubeAir. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}