import { ESTADOS, type Estado } from "@/lib/config";

const COLORES: Record<Estado, string> = {
  nuevo: "bg-rosa-suave text-rosa-fuerte",
  confirmado: "bg-kraft/30 text-cafe",
  en_preparacion: "bg-salvia/30 text-salvia-oscuro",
  entregado: "bg-emerald-100 text-emerald-800",
  cancelado: "bg-gray-200 text-gray-600",
};

export function EstadoBadge({ estado }: { estado: Estado }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${COLORES[estado]}`}>{ESTADOS[estado]}</span>;
}
