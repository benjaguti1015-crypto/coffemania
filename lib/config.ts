export const WHATSAPP_NUMBER = "56952325292";
export const WHATSAPP_DISPLAY = "+56 9 5232 5292";
export const INSTAGRAM_USER = "coffemania.tome";
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_USER}/`;
export const BAJADA = "Café, flores y regalos hechos a mano para decir lo que sientes.";

export const MAX_FOTOS_POR_ITEM = 3;
export const MAX_DEDICATORIA = 300;
export const MAX_PREFERENCIAS = 200;

export const MODALIDADES = {
  envio_tome: "Envío en Tomé",
  envio_concepcion: "Envío en Concepción",
  retiro: "Retiro",
} as const;
export type Modalidad = keyof typeof MODALIDADES;

export const ESTADOS = {
  nuevo: "Nuevo",
  confirmado: "Confirmado",
  en_preparacion: "En preparación",
  entregado: "Entregado",
  cancelado: "Cancelado",
} as const;
export type Estado = keyof typeof ESTADOS;

export function whatsappUrl(texto?: string, numero: string = WHATSAPP_NUMBER) {
  return `https://wa.me/${numero}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
}

export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
