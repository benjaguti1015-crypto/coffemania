import Link from "next/link";
import { ProductoEditor } from "@/components/admin/ProductoEditor";
import { requireAdmin } from "@/lib/auth";

export default async function NuevoProducto() {
  const { sb } = await requireAdmin();
  const { data: categorias } = await sb.from("categories").select("id, nombre").order("orden");
  return (
    <div className="space-y-6">
      <Link href="/admin/productos" className="text-sm text-cafe-claro hover:text-cafe">← Productos</Link>
      <h1 className="font-serif text-3xl text-cafe">Nuevo producto</h1>
      <ProductoEditor categorias={categorias ?? []} />
      <p className="text-sm text-cafe-claro">Después de guardar podrás subir las fotos.</p>
    </div>
  );
}
