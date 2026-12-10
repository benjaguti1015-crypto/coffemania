import { borrarCategoria, guardarCategoria } from "@/app/admin/actions";
import { BotonConfirmar } from "@/components/admin/BotonConfirmar";
import { requireAdmin } from "@/lib/auth";

const campo = "rounded-lg border border-cafe/20 bg-white px-3 py-2 text-sm outline-none focus:border-rosa-fuerte";

export default async function CategoriasAdmin() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from("categories").select("id, nombre, slug, orden, activo").order("orden");
  const categorias = data ?? [];

  return (
    <div>
      <h1 className="font-serif text-3xl text-cafe">Categorías</h1>
      <div className="mt-6 space-y-3">
        {categorias.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-4 shadow-sm">
            <form action={guardarCategoria} className="flex flex-1 flex-wrap items-center gap-2">
              <input type="hidden" name="id" value={c.id} />
              <input name="nombre" defaultValue={c.nombre} required aria-label="Nombre" className={`${campo} min-w-40 flex-1`} />
              <input name="slug" defaultValue={c.slug} aria-label="Slug" className={`${campo} w-40`} />
              <input name="orden" type="number" defaultValue={c.orden} aria-label="Orden" className={`${campo} w-20`} />
              <label className="flex items-center gap-1.5 text-sm">
                <input type="checkbox" name="activo" defaultChecked={c.activo} className="accent-cafe" /> Visible
              </label>
              <button className="rounded-full bg-cafe px-4 py-2 text-sm text-crema">Guardar</button>
            </form>
            <form action={borrarCategoria}>
              <input type="hidden" name="id" value={c.id} />
              <BotonConfirmar mensaje="¿Borrar esta categoría? Sus productos quedarán sin categoría." className="px-2 text-sm text-rosa-fuerte underline">
                Borrar
              </BotonConfirmar>
            </form>
          </div>
        ))}
      </div>

      <form action={guardarCategoria} className="mt-8 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-cafe/20 p-4">
        <input name="nombre" required placeholder="Nueva categoría" className={`${campo} min-w-40 flex-1`} />
        <input name="orden" type="number" defaultValue={categorias.length + 1} aria-label="Orden" className={`${campo} w-20`} />
        <input type="hidden" name="activo" value="on" />
        <button className="rounded-full bg-cafe px-4 py-2 text-sm text-crema">+ Agregar</button>
      </form>
    </div>
  );
}
