"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { carrito } from "@/lib/cart-store";
import { MAX_DEDICATORIA, MAX_FOTOS_POR_ITEM, MAX_PREFERENCIAS } from "@/lib/config";
import { comprimirFoto, fotos as fotoStore } from "@/lib/photo-store";

type Props = {
  producto: { slug: string; nombre: string; precio: number; imagen: string | null; opciones: string[] };
};

const TIPOS = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 10; // se comprime en el navegador antes de subir

export function ProductoForm({ producto }: Props) {
  const [cantidad, setCantidad] = useState(1);
  const [preferencias, setPreferencias] = useState("");
  const [dedicatoria, setDedicatoria] = useState("");
  const [fotos, setFotos] = useState<{ blob: Blob; url: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [agregado, setAgregado] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFotos(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const archivos = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (fotos.length + archivos.length > MAX_FOTOS_POR_ITEM) {
      setError(`Puedes subir hasta ${MAX_FOTOS_POR_ITEM} fotos.`);
      return;
    }
    for (const a of archivos) {
      if (!TIPOS.includes(a.type)) return setError("Solo fotos JPG, PNG o WEBP.");
      if (a.size > MAX_MB * 1024 * 1024) return setError(`Cada foto debe pesar menos de ${MAX_MB} MB.`);
    }
    setProcesando(true);
    try {
      const nuevas = await Promise.all(
        archivos.map(async (a) => {
          const blob = await comprimirFoto(a);
          return { blob, url: URL.createObjectURL(blob) };
        }),
      );
      setFotos((prev) => [...prev, ...nuevas]);
    } catch {
      setError("No pudimos leer una de las fotos. Prueba con otra.");
    } finally {
      setProcesando(false);
    }
  }

  function quitarFoto(i: number) {
    setFotos((prev) => {
      URL.revokeObjectURL(prev[i].url);
      return prev.filter((_, j) => j !== i);
    });
  }

  async function agregar(e: React.FormEvent) {
    e.preventDefault();
    const key = crypto.randomUUID();
    try {
      if (fotos.length) await fotoStore.guardar(key, fotos.map((f) => f.blob));
    } catch {
      setError("Tu navegador no permitió guardar las fotos. Puedes enviarlas después por WhatsApp.");
    }
    carrito.agregar({
      key,
      slug: producto.slug,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      cantidad,
      preferencias: preferencias.trim(),
      dedicatoria: dedicatoria.trim(),
      fotos: fotos.length,
    });
    fotos.forEach((f) => URL.revokeObjectURL(f.url));
    setFotos([]);
    setPreferencias("");
    setDedicatoria("");
    setCantidad(1);
    setAgregado(true);
  }

  return (
    <form onSubmit={agregar} className="mt-8 space-y-5">
      <div>
        <label htmlFor="preferencias" className="etiqueta text-xs text-cafe">
          Preferencias <span className="tracking-normal normal-case text-cafe-claro">(opcional)</span>
        </label>
        {producto.opciones.length > 0 && (
          <p className="mt-1 text-xs text-cafe-claro">{producto.opciones.join(" · ")}</p>
        )}
        <input
          id="preferencias"
          value={preferencias}
          onChange={(e) => setPreferencias(e.target.value)}
          maxLength={MAX_PREFERENCIAS}
          placeholder="Ej: rosas rojas y blancas, temática cumpleaños"
          className="mt-2 w-full rounded-xl border border-cafe/20 bg-white px-4 py-3 text-sm outline-none focus:border-rosa-fuerte"
        />
      </div>

      <div>
        <label htmlFor="dedicatoria" className="etiqueta text-xs text-cafe">
          Dedicatoria para la tarjeta <span className="tracking-normal normal-case text-cafe-claro">(opcional)</span>
        </label>
        <textarea
          id="dedicatoria"
          value={dedicatoria}
          onChange={(e) => setDedicatoria(e.target.value)}
          maxLength={MAX_DEDICATORIA}
          rows={3}
          placeholder="Escribe lo que quieres decir 💌"
          className="mt-2 w-full resize-none rounded-xl border border-cafe/20 bg-white px-4 py-3 font-display text-lg outline-none focus:border-rosa-fuerte"
        />
        <p className="text-right text-xs text-cafe-claro">
          {dedicatoria.length}/{MAX_DEDICATORIA}
        </p>
      </div>

      <div>
        <p className="etiqueta text-xs text-cafe">
          Tus fotos <span className="tracking-normal normal-case text-cafe-claro">(opcional, hasta {MAX_FOTOS_POR_ITEM})</span>
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          {fotos.map((f, i) => (
            <div key={f.url} className="polaroid relative size-24 p-1.5 pb-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local (blob:) */}
              <img src={f.url} alt={`Tu foto ${i + 1}`} className="size-full object-cover" />
              <button
                type="button"
                onClick={() => quitarFoto(i)}
                aria-label={`Quitar foto ${i + 1}`}
                className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-cafe text-xs text-white"
              >
                ✕
              </button>
            </div>
          ))}
          {fotos.length < MAX_FOTOS_POR_ITEM && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={procesando}
              className="grid size-24 place-items-center rounded-lg border-2 border-dashed border-cafe/25 bg-white text-center text-xs text-cafe-claro transition hover:border-rosa-fuerte hover:text-rosa-fuerte disabled:opacity-50"
            >
              {procesando ? "Procesando…" : "+ Subir foto"}
            </button>
          )}
          <input ref={inputRef} type="file" accept={TIPOS.join(",")} multiple hidden onChange={onFotos} />
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-rosa-suave px-3 py-2 text-sm text-rosa-fuerte">
          {error}
        </p>
      )}

      <div className="flex items-stretch gap-3">
        <div className="flex items-center rounded-full border border-cafe/20 bg-white">
          <button type="button" onClick={() => setCantidad((c) => Math.max(1, c - 1))} className="px-4 py-3 text-cafe" aria-label="Menos">
            −
          </button>
          <span className="w-6 text-center font-semibold" aria-live="polite">{cantidad}</span>
          <button type="button" onClick={() => setCantidad((c) => Math.min(20, c + 1))} className="px-4 py-3 text-cafe" aria-label="Más">
            +
          </button>
        </div>
        <button
          type="submit"
          disabled={procesando}
          className="flex-1 rounded-full bg-cafe px-6 py-3.5 font-semibold text-crema shadow-md transition hover:bg-tinta disabled:opacity-60"
        >
          Agregar al carrito
        </button>
      </div>

      {agregado && (
        <div role="status" className="flex items-center justify-between gap-3 rounded-xl bg-salvia/30 px-4 py-3 text-sm text-tinta">
          <span>¡Listo! Lo agregamos a tu carrito 🌸</span>
          <Link href="/carrito" className="font-semibold whitespace-nowrap text-cafe underline">
            Ver carrito
          </Link>
        </div>
      )}
    </form>
  );
}
