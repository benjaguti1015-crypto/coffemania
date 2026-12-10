import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";

export const metadata: Metadata = { title: "Finalizar pedido" };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10">
      <h1 className="text-center leading-none">
        <span className="font-script text-5xl text-rosa-fuerte mr-2">Ya casi</span>{" "}
        <span className="font-serif text-4xl text-cafe">está listo</span>
      </h1>
      <p className="etiqueta mt-3 text-center text-xs text-cafe-claro">lo terminamos de coordinar por WhatsApp</p>
      <CheckoutForm />
    </div>
  );
}
