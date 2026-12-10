import type { Metadata } from "next";
import Link from "next/link";
import { ProductoCard } from "@/components/ProductoCard";
import { getCatalogo } from "@/lib/catalog";

export const metadata: Metadata = { title: "Catálogo" };

export default async function CatalogoPage({ searchParams }: PageProps<"/catalogo">) {
  const { categoria } = await searchParams;
  const { categorias, productos } = await getCatalogo();
  const activa = typeof categoria === "string" ? categorias.find((c) => c.slug === categoria) : undefined;
  const lista = activa ? productos.filter((p) => p.categoria === activa.slug) : productos;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10">
      <header className="text-center">
        <h1 className="leading-none">
          <span className="font-script text-5xl text-rosa-fuerte mr-2">Nuestro</span>{" "}
          <span className="font-serif text-4xl text-cafe">catálogo</span>
        </h1>
        <p className="etiqueta mt-3 text-xs text-cafe-claro">hecho a pedido, con cariño</p>
      </header>

      <nav aria-label="Categorías" className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-2 sm:flex-wrap sm:justify-center">
        <Chip href="/catalogo" activo={!activa}>
          Todo
        </Chip>
        {categorias.map((c) => (
          <Chip key={c.slug} href={`/catalogo?categoria=${c.slug}`} activo={activa?.slug === c.slug}>
            {c.nombre}
          </Chip>
        ))}
      </nav>

      {lista.length === 0 ? (
        <p className="py-20 text-center text-cafe-claro">Pronto agregaremos productos en esta categoría.</p>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {lista.map((p, i) => (
            <ProductoCard key={p.slug} producto={p} indice={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function Chip({ href, activo, children }: { href: string; activo: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
        activo ? "border-cafe bg-cafe text-crema" : "border-cafe/20 bg-white text-cafe hover:border-cafe/50"
      }`}
    >
      {children}
    </Link>
  );
}
