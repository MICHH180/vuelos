import { useSyncExternalStore } from "react";

function suscribirse(avisar: () => void) {
  window.addEventListener("online", avisar);
  window.addEventListener("offline", avisar);
  return () => {
    window.removeEventListener("online", avisar);
    window.removeEventListener("offline", avisar);
  };
}

export function useEnLinea(): boolean {
  return useSyncExternalStore(
    suscribirse,
    () => navigator.onLine,
    () => true, // en el servidor se asume que hay internet
  );
}