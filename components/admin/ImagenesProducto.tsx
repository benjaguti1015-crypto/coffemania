"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { borrarImagen, hacerPrincipal, registrarImagen } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/browser";

const TIPOS = ["image/jpeg", "image/png", "image/webp"];

export function ImagenesProducto({ productId, imagenes }: { productId: string; imagenes: { id: string; url: string }[] }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function subir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivos = Array.from(e.target.files ?? []);
    e.target.value = "";
    setError(null);
    for (const a of archivos) {
      if (!TIPOS.includes(a.type)) return setError("Solo JPG, PNG o WEBP.");
      if (a.size > 5 * 1024 * 1024) return setError("Cada imagen debe pesar menos de 5 MB.");
    }
    setSubiendo(true);
    const sb = createClient();
    try {
      for (const a of archivos) {
        const ext = a.type.split("/")[1].replace("jpeg", "jpg");
        const path = `${productId}/${crypto.randomUUID()}.${ext}`;
        const { error: e2 } = await sb.storage.from("productos").upload(path, a, { contentType: a.type });
        if (e2) throw e2;
        await registrarImagen(productId, path);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo subir la imagen.");
    } finally {
      setSubiendo(false);
    }
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="font-serif text-xl text-cafe">Fotos</h2>
      <p className="text-xs text-cafe-claro">La primera es la principal.</p>
      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
        {imagenes.map((img, i) => (
          <div key={img.id} className="group relative aspect-square overflow-hidden rounded-lg bg-rosa-suave">
            <Image src={img.url} alt="" fill sizes="160px" className="object-cover" />
            {i === 0 && <span className="absolute top-1 left-1 rounded bg-cafe px-1.5 py-0.5 text-[10px] text-crema">Principal</span>}
            <div className="absolute inset-x-1 bottom-1 flex gap-1">
              {i > 0 && (
                <form action={hacerPrincipal} className="flex-1">
                  <input type="hidden" name="id" value={img.id} />
                  <button className="w-full rounded bg-white/90 py-1 text-[10px]">Principal</button>
                </form>
              )}
              <form
                action={borrarImagen}
                onSubmit={(e) => {
                  if (!confirm("¿Borrar esta foto?")) e.preventDefault();
                }}
                className="flex-1"
              >
                <input type="hidden" name="id" value={img.id} />
                <button className="w-full rounded bg-white/90 py-1 text-[10px] text-rosa-fuerte">Borrar</button>
              </form>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => ref.current?.click()}
          disabled={subiendo}
          className="grid aspect-square place-items-center rounded-lg border-2 border-dashed border-cafe/25 text-xs text-cafe-claro hover:border-rosa-fuerte disabled:opacity-50"
        >
          {subiendo ? "Subiendo…" : "+ Agregar"}
        </button>
        <input ref={ref} type="file" accept={TIPOS.join(",")} multiple hidden onChange={subir} />
      </div>
      {error && <p className="mt-3 text-sm text-rosa-fuerte">{error}</p>}
    </div>
  );
}
