"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useEnLinea } from "@/lib/useEnLinea";

type Modo = "entrar" | "registro";

export function FormularioAcceso() {
  const router = useRouter();
  const enLinea = useEnLinea();
  const [modo, setModo] = useState<Modo>("entrar");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(formData: FormData) {
    setError(null);
    setEnviando(true);

    const correo = String(formData.get("correo") ?? "").trim().toLowerCase();
    const contrasena = String(formData.get("contrasena") ?? "");
    const nombre = String(formData.get("nombre") ?? "").trim();

    try {
      const { error } =
        modo === "entrar"
          ? await authClient.signIn.email({ email: correo, password: contrasena })
          : await authClient.signUp.email({ email: correo, password: contrasena, name: nombre });

      if (error) {
        setError(traducir(error.code, modo));

        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("No pudimos conectar con el servidor. Revisa tu internet e inténtalo de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
      <div role="tablist" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        <Pestana activa={modo === "entrar"} alElegir={() => setModo("entrar")}>
          Iniciar sesión
        </Pestana>
        <Pestana activa={modo === "registro"} alElegir={() => setModo("registro")}>
          Crear cuenta
        </Pestana>
      </div>

      <form action={enviar} className="mt-6 space-y-5">
        {modo === "registro" && (
          <Campo etiqueta="Nombre completo" nombre="nombre" tipo="text" autoComplete="name" />
        )}
        <Campo etiqueta="Correo electrónico" nombre="correo" tipo="email" autoComplete="email" />
        <Campo
          etiqueta="Contraseña"
          nombre="contrasena"
          tipo="password"
          autoComplete={modo === "entrar" ? "current-password" : "new-password"}

          ayuda={modo === "registro" ? "Mínimo 10 caracteres." : undefined}
          minLength={modo === "registro" ? 10 : undefined}
        />

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-800 ring-1 ring-red-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={enviando || !enLinea}
          className="h-12 w-full rounded-xl bg-orange-700 font-semibold text-white transition-colors hover:hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {!enLinea ? "Sin conexión" : enviando ? "Un momento…" : modo === "entrar" ? "Entrar" : "Crear mi cuenta"}
        </button>
      </form>
    </div>
  );
}

function traducir(codigo: string | undefined, modo: Modo): string {
  switch (codigo) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Correo o contraseña incorrectos.";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "Ya existe una cuenta con ese correo. Inicia sesión.";
    case "PASSWORD_TOO_SHORT":
      return "La contraseña debe tener al menos 10 caracteres.";
    case "INVALID_EMAIL":

      return "Escribe un correo válido.";
    default:
      return modo === "entrar"
        ? "No pudimos iniciar sesión. Inténtalo de nuevo."
        : "No pudimos crear tu cuenta. Inténtalo de nuevo.";
  }
}

function Pestana({
  activa,
  alElegir,
  children,
}: {
  activa: boolean;
  alElegir: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={activa}
      onClick={alElegir}
      className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${
        activa ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
      }`}
    >
      {children}
    </button>
  );
}


function Campo({
  etiqueta,
  nombre,
  tipo,
  autoComplete,
  ayuda,
  minLength,
}: {
  etiqueta: string;
  nombre: string;
  tipo: string;
  autoComplete: string;
  ayuda?: string;
  minLength?: number;
}) {
  return (
    <label className="block text-sm font-medium text-slate-600">
      {etiqueta}
      <input
        name={nombre}
        type={tipo}
        required
        minLength={minLength}
        autoComplete={autoComplete}
        className="mt-1.5 block h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-600"
      />
      {ayuda && <span className="mt-1 block text-xs font-normal text-slate-500">{ayuda}</span>}
    </label>
  );
}