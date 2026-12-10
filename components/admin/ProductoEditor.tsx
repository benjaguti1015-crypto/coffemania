import { guardarProducto } from "@/app/admin/actions";

export type ProductoEditable = {
  id?: string;
  nombre: string;
  slug: string;
  precio: number;
  categoria_id: string | null;
  para: string | null;
  descripcion: string | null;
  nota: string | null;
  incluye: string[];
  opciones: string[];
  orden: number;
  activo: boolean;
  destacado: boolean;
};

const campo = "mt-1 w-full rounded-lg border border-cafe/20 bg-white px-3 py-2.5 text-sm outline-none focus:border-rosa-fuerte";

export function ProductoEditor({ producto, categorias }: { producto?: ProductoEditable; categorias: { id: string; nombre: string }[] }) {
  const p = producto;
  return (
    <form action={guardarProducto} className="space-y-5 rounded-2xl bg-white p-6 shadow-sm">
      {p?.id && <input type="hidden" name="id" value={p.id} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm text-cafe">
          Nombre *
          <input name="nombre" required maxLength={120} defaultValue={p?.nombre} className={campo} />
        </label>
        <label className="block text-sm text-cafe">
          Slug (URL) <span className="text-cafe-claro">— vacío = se genera del nombre</span>
          <input name="slug" maxLength={120} defaultValue={p?.slug} pattern="[a-z0-9-]*" className={campo} />
        </label>
        <label className="block text-sm text-cafe">
          Precio (CLP) *
          <input name="precio" type="number" min={0} step={10} required defaultValue={p?.precio} className={campo} />
        </label>
        <label className="block text-sm text-cafe">
          Categoría
          <select name="categoria_id" defaultValue={p?.categoria_id ?? ""} className={campo}>
            <option value="">Sin categoría</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-cafe">
          Para <span className="text-cafe-claro">(ej: Hombre / Mujer / Niño)</span>
          <input name="para" maxLength={80} defaultValue={p?.para ?? ""} className={campo} />
        </label>
        <label className="block text-sm text-cafe">
          Orden <span className="text-cafe-claro">(menor = aparece primero)</span>
          <input name="orden" type="number" defaultValue={p?.orden ?? 0} className={campo} />
        </label>
      </div>
      <label className="block text-sm text-cafe">
        Descripción
        <textarea name="descripcion" rows={2} maxLength={1000} defaultValue={p?.descripcion ?? ""} className={campo} />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm text-cafe">
          Incluye <span className="text-cafe-claro">(uno por línea)</span>
          <textarea name="incluye" rows={7} defaultValue={p?.incluye.join("\n")} className={campo} />
        </label>
        <label className="block text-sm text-cafe">
          Opciones <span className="text-cafe-claro">(uno por línea, ej: Colores a elección)</span>
          <textarea name="opciones" rows={7} defaultValue={p?.opciones.join("\n")} className={campo} />
        </label>
      </div>
      <label className="block text-sm text-cafe">
        Nota destacada <span className="text-cafe-claro">(ej: Puede agregar globo burbuja por $3.000)</span>
        <input name="nota" maxLength={300} defaultValue={p?.nota ?? ""} className={campo} />
      </label>
      <div className="flex flex-wrap gap-6 text-sm text-cafe">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="activo" defaultChecked={p?.activo ?? true} className="size-4 accent-cafe" /> Visible en la tienda
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="destacado" defaultChecked={p?.destacado ?? false} className="size-4 accent-cafe" /> Destacado en inicio
        </label>
      </div>
      <button className="rounded-full bg-cafe px-8 py-3 font-semibold text-crema">Guardar producto</button>
    </form>
  );
}
