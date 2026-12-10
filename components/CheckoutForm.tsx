"use client";

import Link from "next/link";
import { useState } from "react";
import { carrito, totalCarrito, useCarrito } from "@/lib/cart-store";
import { MODALIDADES, type Modalidad } from "@/lib/config";
import { formatCLP } from "@/lib/format";
import { fotos } from "@/lib/photo-store";
import { IconWhatsapp } from "./icons";

type Respuesta = {
  numero: number | null;
  uploads: { item: number; foto: number; path: string; token: string }[];
  whatsapp: string;
  error?: string;
};

function hoyLocal() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

const campo =
  "mt-2 w-full rounded-xl border border-cafe/20 bg-white px-4 py-3 text-sm outline-none focus:border-rosa-fuerte";

export function CheckoutForm() {
  const items = useCarrito();
  const [modalidad, setModalidad] = useState<Modalidad>("envio_tome");
  const [estado, setEstado] = useState<"form" | "enviando" | "listo">("form");
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [resultado, setResultado] = useState<{ numero: number | null; whatsapp: string } | null>(null);

  if (estado === "listo" && resultado) {
    return (
      <div className="mt-10 rounded-3xl bg-white p-8 text-center shadow-sm">
        <p className="font-script text-5xl text-rosa-fuerte">¡Gracias!</p>
        <p className="mt-3 text-cafe">
          {resultado.numero ? (
            <>
              Recibimos tu pedido <strong>N° {resultado.numero}</strong>.
            </>
          ) : (
            "Tu pedido está listo para enviarse."
          )}{" "}
          Envíanos el mensaje por WhatsApp para confirmar fecha, envío y pago.
        </p>
        {aviso && <p className="mt-3 rounded-lg bg-rosa-suave px-3 py-2 text-sm text-rosa-fuerte">{aviso}</p>}
        <a
          href={resultado.whatsapp}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1f9e54] px-8 py-3.5 font-semibold text-white shadow-md transition hover:bg-[#178246]"
        >
          <IconWhatsapp /> Enviar pedido por WhatsApp
        </a>
        <p className="mt-6">
          <Link href="/" className="text-sm text-cafe underline">
            Volver al inicio
          </Link>
        </p>
      </div>
    );
  }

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

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    setEstado("enviando");
    try {
      const res = await fetch("/api/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: f.get("nombre"),
          telefono: f.get("telefono"),
          fechaEntrega: f.get("fechaEntrega"),
          modalidad,
          direccion: f.get("direccion") ?? "",
          nota: f.get("nota") ?? "",
          empresa: f.get("empresa") ?? "",
          items: items.map((i) => ({
            slug: i.slug,
            cantidad: i.cantidad,
            preferencias: i.preferencias,
            dedicatoria: i.dedicatoria,
            fotos: i.fotos,
          })),
        }),
      });
      const data = (await res.json()) as Respuesta;
      if (!res.ok) throw new Error(data.error ?? "No pudimos enviar tu pedido.");

      // Subir fotos directo al bucket privado con las URLs firmadas del servidor
      let fallidas = 0;
      if (data.uploads.length) {
        const { createClient } = await import("@/lib/supabase/browser");
        const sb = createClient();
        for (const up of data.uploads) {
          try {
            const blob = (await fotos.leer(items[up.item].key))[up.foto];
            if (!blob) throw new Error("sin foto");
            const { error: e2 } = await sb.storage
              .from("pedidos")
              .uploadToSignedUrl(up.path, up.token, blob, { contentType: "image/jpeg" });
            if (e2) throw e2;
          } catch {
            fallidas++;
          }
        }
      }
      const totalFotos = items.reduce((s, i) => s + i.fotos, 0);
      if (fallidas > 0) setAviso(`No pudimos subir ${fallidas} foto(s). Envíalas por WhatsApp, por favor.`);
      else if (totalFotos > 0 && data.uploads.length === 0) setAviso("Recuerda enviarnos tus fotos por WhatsApp.");

      carrito.vaciar();
      fotos.vaciar().catch(() => {});
      setResultado({ numero: data.numero, whatsapp: data.whatsapp });
      setEstado("listo");
      if (fallidas === 0) window.location.href = data.whatsapp;
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos enviar tu pedido.");
      setEstado("form");
    }
  }

  return (
    <form onSubmit={enviar} className="mt-10 grid gap-8 md:grid-cols-[1fr_18rem]">
      <div className="space-y-5 rounded-2xl bg-white p-6 shadow-sm">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="etiqueta text-xs text-cafe">Tu nombre</span>
            <input name="nombre" required minLength={2} maxLength={80} autoComplete="name" className={campo} />
          </label>
          <label className="block">
            <span className="etiqueta text-xs text-cafe">Teléfono</span>
            <input
              name="telefono"
              required
              inputMode="tel"
              autoComplete="tel"
              pattern="\+?[0-9 ]{8,20}"
              placeholder="9 1234 5678"
              className={campo}
            />
          </label>
        </div>

        <label className="block">
          <span className="etiqueta text-xs text-cafe">Fecha deseada de entrega</span>
          <input name="fechaEntrega" type="date" required min={hoyLocal()} className={campo} />
          <span className="mt-1 block text-xs text-cafe-claro">Todo se hace a pedido: te confirmamos disponibilidad por WhatsApp.</span>
        </label>

        <fieldset>
          <legend className="etiqueta text-xs text-cafe">Entrega</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {(Object.keys(MODALIDADES) as Modalidad[]).map((m) => (
              <label
                key={m}
                className={`cursor-pointer rounded-xl border px-3 py-3 text-center text-sm transition ${
                  modalidad === m ? "border-cafe bg-cafe text-crema" : "border-cafe/20 bg-white text-cafe hover:border-cafe/50"
                }`}
              >
                <input type="radio" name="modalidad" value={m} checked={modalidad === m} onChange={() => setModalidad(m)} className="sr-only" />
                {MODALIDADES[m]}
              </label>
            ))}
          </div>
        </fieldset>

        {modalidad !== "retiro" && (
          <label className="block">
            <span className="etiqueta text-xs text-cafe">Dirección de entrega</span>
            <input name="direccion" required minLength={5} maxLength={200} autoComplete="street-address" className={campo} />
          </label>
        )}

        <label className="block">
          <span className="etiqueta text-xs text-cafe">
            Nota <span className="tracking-normal normal-case text-cafe-claro">(opcional)</span>
          </span>
          <textarea name="nota" rows={3} maxLength={500} placeholder="Horario, si es sorpresa, etc." className={`${campo} resize-none`} />
        </label>

        {/* Campo trampa anti-bots: oculto para personas */}
        <input name="empresa" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      </div>

      <aside className="h-fit rounded-2xl bg-rosa-suave/60 p-6">
        <p className="etiqueta text-xs text-cafe">Resumen</p>
        <ul className="mt-3 space-y-2 text-sm">
          {items.map((i) => (
            <li key={i.key} className="flex justify-between gap-2">
              <span className="text-tinta/85">
                {i.cantidad} × {i.nombre}
              </span>
              <span className="whitespace-nowrap">{formatCLP(i.precio * i.cantidad)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-cafe/15 pt-4 font-semibold text-cafe">
          <span>Subtotal</span>
          <span>{formatCLP(totalCarrito(items))}</span>
        </div>
        <p className="mt-1 text-xs text-cafe-claro">
          {modalidad === "retiro" ? "Retiro: sin costo de envío." : "Envío: se cotiza por WhatsApp."}
        </p>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-white px-3 py-2 text-sm text-rosa-fuerte">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={estado === "enviando"}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#1f9e54] px-4 py-3.5 font-semibold text-white shadow-md transition hover:bg-[#178246] disabled:opacity-60"
        >
          <IconWhatsapp />
          {estado === "enviando" ? "Enviando…" : "Pedir por WhatsApp"}
        </button>
        <p className="mt-3 text-center text-xs text-cafe-claro">El pago se coordina por WhatsApp.</p>
      </aside>
    </form>
  );
}
