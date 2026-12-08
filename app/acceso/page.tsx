import Link from "next/link";
import { FormularioAcceso } from "@/components/FormularioAcceso";

export const metadata = { title: "Acceso | NubeAir" };

export default function PaginaAcceso() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 py-10">
      <Link href="/" className="inline-block py-2 text-sm font-medium text-sky-800 hover:underline">
        ← Volver a los vuelos
      </Link>
      <h1 className="mb-6 mt-4 text-3xl font-bold tracking-tight text-slate-900">Tu cuenta</h1>
      <FormularioAcceso />
    </main>
  );
}