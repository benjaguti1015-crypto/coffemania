import { whatsappUrl } from "@/lib/config";
import { IconWhatsapp } from "./icons";

export function WhatsappFlotante() {
  return (
    <a
      href={whatsappUrl("¡Hola Coffemania! Tengo una consulta 🌸")}
      target="_blank"
      rel="noopener"
      aria-label="Escríbenos por WhatsApp"
      className="fixed right-4 bottom-4 z-40 grid size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-lg shadow-black/20 transition hover:scale-105"
    >
      <IconWhatsapp className="size-7" />
    </a>
  );
}
