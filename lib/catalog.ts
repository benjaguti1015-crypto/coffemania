import "server-only";
import data from "@/data/productos.json";
import { isSupabaseConfigured } from "@/lib/config";
import { createPublicClient } from "@/lib/supabase/public";

export type Categoria = { id?: string; slug: string; nombre: string; orden: number };

export type Producto = {
  id?: string;
  slug: string;
  nombre: string;
  categoria: string | null; // slug de la categoría
  precio: number;
  descripcion: string | null;
  para: string | null;
  incluye: string[];
  opciones: string[];
  nota: string | null;
  destacado: boolean;
  orden: number;
  imagenes: string[];
};

export type Catalogo = { categorias: Categoria[]; productos: Producto[] };

function desdeJson(): Catalogo {
  return {
    categorias: [...data.categorias].sort((a, b) => a.orden - b.orden),
    productos: data.productos
      .map((p) => ({ ...p, descripcion: null }))
      .sort((a, b) => a.orden - b.orden),
  };
}

type FilaProducto = {
  id: string;
  slug: string;
  nombre: string;
  precio: number;
  descripcion: string | null;
  para: string | null;
  incluye: string[];
  opciones: string[];
  nota: string | null;
  destacado: boolean;
  orden: number;
  categories: { slug: string } | null;
  product_images: { url: string; orden: number }[];
};

async function desdeSupabase(): Promise<Catalogo> {
  const sb = createPublicClient();
  const [cats, prods] = await Promise.all([
    sb.from("categories").select("id, slug, nombre, orden").eq("activo", true).order("orden"),
    sb
      .from("products")
      .select(
        "id, slug, nombre, precio, descripcion, para, incluye, opciones, nota, destacado, orden, categories(slug), product_images(url, orden)",
      )
      .eq("activo", true)
      .order("orden"),
  ]);
  if (cats.error) throw cats.error;
  if (prods.error) throw prods.error;

  return {
    categorias: cats.data,
    productos: (prods.data as unknown as FilaProducto[]).map((p) => ({
      id: p.id,
      slug: p.slug,
      nombre: p.nombre,
      categoria: p.categories?.slug ?? null,
      precio: p.precio,
      descripcion: p.descripcion,
      para: p.para,
      incluye: p.incluye ?? [],
      opciones: p.opciones ?? [],
      nota: p.nota,
      destacado: p.destacado,
      orden: p.orden,
      imagenes: [...(p.product_images ?? [])].sort((a, b) => a.orden - b.orden).map((i) => i.url),
    })),
  };
}

/**
 * Catálogo activo. Usa Supabase si está configurado; si no, el JSON local.
 * Si Supabase falla o aún no tiene productos (antes del seed), usa el JSON de respaldo.
 */
export async function getCatalogo(): Promise<Catalogo> {
  if (!isSupabaseConfigured()) return desdeJson();
  try {
    const catalogo = await desdeSupabase();
    if (catalogo.productos.length > 0) return catalogo;
    console.warn("Supabase no tiene productos todavía: usando data/productos.json (corre supabase/seed.sql).");
  } catch (e) {
    console.error("No se pudo leer el catálogo de Supabase, usando data/productos.json", e);
  }
  return desdeJson();
}

export async function getProducto(slug: string) {
  const { productos, categorias } = await getCatalogo();
  const producto = productos.find((p) => p.slug === slug);
  if (!producto) return null;
  const categoria = categorias.find((c) => c.slug === producto.categoria) ?? null;
  const relacionados = productos.filter((p) => p.categoria === producto.categoria && p.slug !== slug).slice(0, 4);
  return { producto, categoria, relacionados };
}
