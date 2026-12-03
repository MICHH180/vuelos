import { Suspense } from "react";
import { Beneficios } from "@/components/Beneficios";
import { Destinos } from "@/components/Destinos";
import { Esqueleto } from "@/components/Esqueleto";
import { IconoAvion } from "@/components/Iconos";
import { MenuCuenta } from "@/components/MenuCuenta";
import { Nubes } from "@/components/Nubes";
import { Pie } from "@/components/Pie";
import { Resultados } from "@/components/Resultados";

export default function Inicio({ searchParams }: PageProps<"/">) {
  return (
    <>
      <header className="relative overflow-hidden bg-linear-to-b from-sky-300 via-sky-200 to-sky-50 px-5 pb-36 pt-5">
        <Nubes />
        <div className="relative mx-auto max-w-5xl">
          <nav className="flex items-center justify-between gap-4" aria-label="Principal">
            <p className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-slate-900">
              <span className="flex size-9 items-center justify-center rounded-xl bg-sky-700 text-white">
                <IconoAvion className="size-5 rotate-45" />
              </span>
              NubeAir
            </p>
            <Suspense fallback={null}>
              <MenuCuenta />
            </Suspense>
          </nav>

          <h1 className="mt-14 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-balance text-slate-900 sm:text-6xl">
            Encuentra tu vuelo y <span className="text-sky-800">despega</span> hoy
          </h1>
          <p className="mt-5 max-w-lg text-lg text-slate-700">
            Compara horarios y precios en pesos, y reserva tu lugar en segundos.
          </p>
        </div>
      </header>

      <main className="relative z-10 mx-auto -mt-20 w-full max-w-5xl flex-1 px-5">
        <Suspense fallback={<Esqueleto />}>
          <Resultados searchParams={searchParams} />
        </Suspense>
      </main>

      <Destinos />
      <Beneficios />
      <Pie />
    </>
  );
}