import type { Metadata } from "next";
import { CarritoVista } from "@/components/CarritoVista";

export const metadata: Metadata = { title: "Tu carrito" };

export default function CarritoPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10">
      <h1 className="text-center leading-none">
        <span className="font-script text-5xl text-rosa-fuerte mr-2">Tu</span>{" "}
        <span className="font-serif text-4xl text-cafe">carrito</span>
      </h1>
      <CarritoVista />
    </div>
  );
}
