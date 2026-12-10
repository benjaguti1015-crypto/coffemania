import Image from "next/image";
import Link from "next/link";
import { alternarProducto } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { formatCLP } from "@/lib/format";

type Fila = {
  id: string;
  nombre: string;
  precio: number;
  activo: boolean;
  destacado: boolean;
  orden: number;
  categories: { nombre: string } | null;
  product_images: { url: string; orden: number }[];
};

export default async function ProductosAdmin() {
  const { sb } = await requireAdmin();
  const { data } = await sb
    .from("products")
    .select("id, nombre, precio, activo, destacado, orden, categories(nombre), product_images(url, orden)")
    .order("orden");
  const productos = (data ?? []) as unknown as Fila[];

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-serif text-3xl text-cafe">Productos</h1>
        <Link href="/admin/productos/nuevo" className="rounded-full bg-cafe px-5 py-2.5 text-sm font-semibold text-crema">
          + Nuevo producto
        </Link>
      </div>
      <ul className="mt-6 divide-y divide-cafe/5 rounded-2xl bg-white shadow-sm">
        {productos.map((p) => {
          const img = [...p.product_images].sort((a, b) => a.orden - b.orden)[0];
          return (
            <li key={p.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-rosa-suave">
                {img && <Image src={img.url} alt="" fill sizes="56px" className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/productos/${p.id}`} className="font-serif text-cafe underline">
                  {p.nombre}
                </Link>
                <p className="text-xs text-cafe-claro">
                  {p.categories?.nombre ?? "Sin categoría"} · {formatCLP(p.precio)}
                </p>
              </div>
              <Toggle id={p.id} campo="activo" valor={p.activo} si="Visible" no="Oculto" />
              <Toggle id={p.id} campo="destacado" valor={p.destacado} si="★ Destacado" no="☆ Destacar" />
            </li>
          );
        })}
        {productos.length === 0 && (
          <li className="px-4 py-10 text-center text-cafe-claro">No hay productos. Corre el seed o crea uno nuevo.</li>
        )}
      </ul>
    </div>
  );
}

function Toggle({ id, campo, valor, si, no }: { id: string; campo: string; valor: boolean; si: string; no: string }) {
  return (
    <form action={alternarProducto}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="campo" value={campo} />
      <input type="hidden" name="valor" value={String(!valor)} />
      <button
        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${valor ? "bg-salvia/30 text-salvia-oscuro" : "bg-gray-100 text-gray-500"}`}
      >
        {valor ? si : no}
      </button>
    </form>
  );
}
