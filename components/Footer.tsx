import Image from "next/image";
import { INSTAGRAM_URL, INSTAGRAM_USER, WHATSAPP_DISPLAY, whatsappUrl } from "@/lib/config";
import { IconInstagram, IconWhatsapp } from "./icons";

export function Footer() {
  return (
    <footer className="mt-20 bg-cafe text-crema">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <Image src="/brand/logo.png" alt="" width={150} height={150} className="size-16 rounded-full bg-crema" />
          <div>
            <p className="font-serif text-xl tracking-wide">COFFEMANIA</p>
            <p className="font-script text-2xl text-rosa">y detalles</p>
          </div>
        </div>
        <div>
          <p className="etiqueta text-sm text-kraft">Entregas</p>
          <p className="mt-2 text-sm leading-relaxed text-crema/85">
            Tomé y Concepción.
            <br />
            El valor del envío se cotiza por WhatsApp.
          </p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="etiqueta text-sm text-kraft">Conversemos</p>
          <a href={whatsappUrl()} target="_blank" rel="noopener" className="flex items-center gap-2 hover:text-rosa">
            <IconWhatsapp /> {WHATSAPP_DISPLAY}
          </a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener" className="flex items-center gap-2 hover:text-rosa">
            <IconInstagram /> @{INSTAGRAM_USER}
          </a>
        </div>
      </div>
      <p className="border-t border-crema/15 py-4 text-center text-xs text-crema/60">
        © {new Date().getFullYear()} Coffemania y detalles · café · flores · regalos
      </p>
    </footer>
  );
}
