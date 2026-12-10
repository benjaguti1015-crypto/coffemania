import Link from "next/link";
import { notFound } from "next/navigation";
import { borrarProducto } from "@/app/admin/actions";
import { BotonConfirmar } from "@/components/admin/BotonConfirmar";
import { ImagenesProducto } from "@/components/admin/ImagenesProducto";
import { ProductoEditor, type ProductoEditable } from "@/components/admin/ProductoEditor";
import { requireAdmin } from "@/lib/auth";

export default async function EditarProducto({ params, searchParams }: PageProps<"/admin/productos/[id]">) {
  const { sb } = await requireAdmin();
  const { id } = await params;
  const { guardado } = await searchParams;
  const [{ data: producto }, { data: categorias }, { data: imagenes }] = await Promise.all([
    sb
      .from("products")
      .select("id, nombre, slug, precio, categoria_id, para, descripcion, nota, incluye, opciones, orden, activo, destacado")
      .eq("id", id)
      .maybeSingle(),
    sb.from("categories").select("id, nombre").order("orden"),
    sb.from("product_images").select("id, url").eq("product_id", id).order("orden"),
  ]);
  if (!producto) notFound();

  return (
    <div className="space-y-6">
      <Link href="/admin/productos" className="text-sm text-cafe-claro hover:text-cafe">← Productos</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl text-cafe">{producto.nombre}</h1>
        <Link href={`/producto/${producto.slug}`} target="_blank" className="text-sm text-cafe underline">
          Ver en la tienda ↗
        </Link>
      </div>
      {guardado && <p className="rounded-lg bg-salvia/30 px-4 py-2 text-sm">Cambios guardados ✓</p>}
      <ImagenesProducto productId={producto.id} imagenes={imagenes ?? []} />
      <ProductoEditor producto={producto as ProductoEditable} categorias={categorias ?? []} />
      <form action={borrarProducto} className="text-right">
        <input type="hidden" name="id" value={producto.id} />
        <BotonConfirmar mensaje="¿Eliminar este producto y sus fotos? No se puede deshacer." className="text-sm text-rosa-fuerte underline">
          Eliminar producto
        </BotonConfirmar>
      </form>
    </div>
  );
}
