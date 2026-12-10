// Carga data/productos.json y las fotos de public/productos en Supabase.
// Uso:  npm run seed   (lee .env.local; requiere SUPABASE_SERVICE_ROLE_KEY)
// Se puede correr varias veces: actualiza por "slug" y reemplaza las fotos de esos productos.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local");
  process.exit(1);
}
const sb = createClient(url, key, { auth: { persistSession: false } });
const raiz = path.resolve(import.meta.dirname, "..");
const data = JSON.parse(await readFile(path.join(raiz, "data/productos.json"), "utf8"));

const ok = (r, que) => {
  if (r.error) {
    console.error(`✗ ${que}:`, r.error.message);
    process.exit(1);
  }
  return r.data;
};

const cats = ok(
  await sb.from("categories").upsert(data.categorias.map(({ slug, nombre, orden }) => ({ slug, nombre, orden })), { onConflict: "slug" }).select("id, slug"),
  "categorías",
);
const catId = Object.fromEntries(cats.map((c) => [c.slug, c.id]));
console.log(`✓ ${cats.length} categorías`);

for (const p of data.productos) {
  const [prod] = ok(
    await sb
      .from("products")
      .upsert(
        {
          slug: p.slug,
          nombre: p.nombre,
          categoria_id: catId[p.categoria] ?? null,
          precio: p.precio,
          para: p.para,
          incluye: p.incluye,
          opciones: p.opciones,
          nota: p.nota,
          destacado: p.destacado,
          orden: p.orden,
          activo: true,
        },
        { onConflict: "slug" },
      )
      .select("id"),
    p.slug,
  );

  // Reemplaza las fotos del producto
  const viejas = ok(await sb.from("product_images").select("path").eq("product_id", prod.id), "fotos previas");
  const paths = viejas.map((v) => v.path).filter(Boolean);
  if (paths.length) await sb.storage.from("productos").remove(paths);
  ok(await sb.from("product_images").delete().eq("product_id", prod.id), "borrar fotos previas");

  const filas = [];
  for (const [i, img] of p.imagenes.entries()) {
    const archivo = await readFile(path.join(raiz, "public", img));
    const destino = `${prod.id}/${path.basename(img)}`;
    ok(await sb.storage.from("productos").upload(destino, archivo, { contentType: "image/webp", upsert: true }), `subir ${img}`);
    const { data: pub } = sb.storage.from("productos").getPublicUrl(destino);
    filas.push({ product_id: prod.id, url: pub.publicUrl, path: destino, orden: i });
  }
  ok(await sb.from("product_images").insert(filas), `fotos de ${p.slug}`);
  console.log(`✓ ${p.nombre} (${filas.length} fotos)`);
}
console.log("Listo 🌸");
