import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Galeria } from "@/components/Galeria";
import { ProductoCard } from "@/components/ProductoCard";
import { ProductoForm } from "@/components/ProductoForm";
import { getCatalogo, getProducto } from "@/lib/catalog";
import { formatCLP } from "@/lib/format";

export const revalidate = 60;

export async function generateStaticParams() {
  const { productos } = await getCatalogo();
  return productos.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const r = await getProducto(slug);
  if (!r) return {};
  return {
    title: r.producto.nombre,
    description: `${r.producto.nombre} · ${formatCLP(r.producto.precio)}. Incluye: ${r.producto.incluye.join(", ")}.`,
    openGraph: { images: r.producto.imagenes.slice(0, 1) },
  };
}

export default async function ProductoPage({ params }: PageProps<"/producto/[slug]">) {
  const { slug } = await params;
  const r = await getProducto(slug);
  if (!r) notFound();
  const { producto, categoria, relacionados } = r;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <nav className="text-sm text-cafe-claro" aria-label="Ruta">
        <Link href="/catalogo" className="hover:text-cafe">Catálogo</Link>
        {categoria && (
          <>
            {" / "}
            <Link href={`/catalogo?categoria=${categoria.slug}`} className="hover:text-cafe">{categoria.nombre}</Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-14">
        <Galeria imagenes={producto.imagenes} nombre={producto.nombre} />

        <div>
          {producto.para && <p className="etiqueta text-xs text-salvia-oscuro">{producto.para}</p>}
          <h1 className="mt-2 font-serif text-3xl leading-tight text-cafe sm:text-4xl">{producto.nombre}</h1>
          <p className="mt-3 text-2xl font-semibold text-rosa-fuerte">{formatCLP(producto.precio)}</p>
          <p className="mt-1 text-sm text-cafe-claro">+ envío (se cotiza por WhatsApp)</p>

          {producto.descripcion && <p className="mt-5 leading-relaxed text-tinta/85">{producto.descripcion}</p>}

          <div className="mt-6 rounded-2xl bg-rosa-suave/60 p-5">
            <p className="etiqueta text-xs text-cafe">Incluye</p>
            <ul className="mt-3 space-y-1.5 text-sm text-tinta/90">
              {producto.incluye.map((i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-rosa-fuerte" aria-hidden>✿</span>
                  {i}
                </li>
              ))}
            </ul>
            {producto.nota && <p className="mt-4 font-display text-lg text-cafe italic">{producto.nota}</p>}
          </div>

          <ProductoForm
            producto={{
              slug: producto.slug,
              nombre: producto.nombre,
              precio: producto.precio,
              imagen: producto.imagenes[0] ?? null,
              opciones: producto.opciones,
            }}
          />
        </div>
      </div>

      {relacionados.length > 0 && (
        <section className="mt-20">
          <h2 className="text-center leading-none">
            <span className="font-script text-4xl text-rosa-fuerte mr-2">También</span>{" "}
            <span className="font-serif text-3xl text-cafe">te puede gustar</span>
          </h2>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4">
            {relacionados.map((p, i) => (
              <ProductoCard key={p.slug} producto={p} indice={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
