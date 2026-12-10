"use client";

import Link from "next/link";
import { useCarrito } from "@/lib/cart-store";
import { IconBolsa } from "./icons";

export function CarritoBoton() {
  const items = useCarrito();
  const n = items.reduce((s, i) => s + i.cantidad, 0);
  return (
    <Link
      href="/carrito"
      className="relative inline-flex size-11 items-center justify-center rounded-full text-cafe transition hover:bg-rosa-suave"
      aria-label={`Carrito, ${n} productos`}
    >
      <IconBolsa />
      {n > 0 && (
        <span className="absolute -top-0.5 -right-0.5 grid min-w-5 place-items-center rounded-full bg-rosa-fuerte px-1 text-xs font-semibold text-white">
          {n}
        </span>
      )}
    </Link>
  );
}
