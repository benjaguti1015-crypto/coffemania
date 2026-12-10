"use client";

import Image from "next/image";
import Link from "next/link";
import { carrito, totalCarrito, useCarrito } from "@/lib/cart-store";
import { formatCLP } from "@/lib/format";
import { fotos } from "@/lib/photo-store";

export function CarritoVista() {
  const items = useCarrito();

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-cafe-claro">Tu carrito está vacío.</p>
        <Link href="/catalogo" className="mt-6 inline-block rounded-full bg-cafe px-8 py-3 font-semibold text-crema">
          Ver catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-10">
      <ul className="divide-y divide-cafe/10 rounded-2xl bg-white px-4 shadow-sm sm:px-6">
        {items.map((it) => (
          <li key={it.key} className="flex gap-4 py-5">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-rosa-suave sm:size-24">
              {it.imagen && <Image src={it.imagen} alt="" fill sizes="96px" className="object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <Link href={`/producto/${it.slug}`} className="font-serif text-cafe hover:underline">
                  {it.nombre}
                </Link>
                <p className="font-semibold whitespace-nowrap text-rosa-fuerte">{formatCLP(it.precio * it.cantidad)}</p>
              </div>
              <div className="mt-1 space-y-0.5 text-xs text-cafe-claro">
                {it.preferencias && <p>Preferencias: {it.preferencias}</p>}
                {it.dedicatoria && <p className="truncate">Dedicatoria: “{it.dedicatoria}”</p>}
                {it.fotos > 0 && <p>📷 {it.fotos} foto{it.fotos > 1 ? "s" : ""}</p>}
              </div>
              <div className="mt-3 flex items-center gap-4">
                <div className="flex items-center rounded-full border border-cafe/20 text-sm">
                  <button type="button" className="px-3 py-1" aria-label="Menos" onClick={() => carrito.cantidad(it.key, it.cantidad - 1)}>
                    −
                  </button>
                  <span className="w-5 text-center">{it.cantidad}</span>
                  <button type="button" className="px-3 py-1" aria-label="Más" onClick={() => carrito.cantidad(it.key, it.cantidad + 1)}>
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="text-xs text-cafe-claro underline hover:text-rosa-fuerte"
                  onClick={() => {
                    carrito.quitar(it.key);
                    fotos.borrar(it.key).catch(() => {});
                  }}
                >
                  Quitar
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-2xl bg-rosa-suave/60 p-6">
        <div className="flex justify-between text-lg">
          <span className="font-serif text-cafe">Subtotal</span>
          <span className="font-semibold text-cafe">{formatCLP(totalCarrito(items))}</span>
        </div>
        <p className="mt-1 text-sm text-cafe-claro">El envío a Tomé o Concepción se cotiza por WhatsApp.</p>
        <Link
          href="/checkout"
          className="mt-5 block rounded-full bg-cafe px-6 py-3.5 text-center font-semibold text-crema shadow-md transition hover:bg-tinta"
        >
          Continuar con el pedido
        </Link>
        <Link href="/catalogo" className="mt-3 block text-center text-sm text-cafe underline">
          Seguir mirando
        </Link>
      </div>
    </div>
  );
}
