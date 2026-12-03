"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function BotonSalir() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={async () => {
        await authClient.signOut();
        router.push("/");
        router.refresh();
      }}
      className="rounded-full px-3 py-2 font-semibold text-slate-700 transition-colors hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-sky-700"
    >
      Salir
    </button>
  );
}