"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { ESTADOS, type Estado } from "@/lib/config";
import { slugify } from "@/lib/format";

const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? "").trim().slice(0, max);
const lineas = (f: FormData, k: string) =>
  str(f, k, 4000)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 30);

function refrescarTienda() {
  revalidatePath("/", "layout");
}

// ─────────────── Sesión ───────────────

export async function cerrarSesion() {
  const { sb } = await requireAdmin();
  await sb.auth.signOut();
  redirect("/admin/login");
}

// ─────────────── Pedidos ───────────────

export async function cambiarEstado(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = str(formData, "id", 40);
  const estado = str(formData, "estado", 20) as Estado;
  if (!(estado in ESTADOS)) throw new Error("Estado inválido");
  const { error } = await sb.from("orders").update({ estado }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${id}`);
}

// ─────────────── Categorías ───────────────

export async function guardarCategoria(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = str(formData, "id", 40);
  const nombre = str(formData, "nombre", 80);
  const slug = slugify(str(formData, "slug", 80) || nombre);
  if (!nombre || !slug) throw new Error("Falta el nombre");
  const fila = {
    nombre,
    slug,
    orden: Number(formData.get("orden")) || 0,
    activo: formData.get("activo") === "on",
  };
  const { error } = id
    ? await sb.from("categories").update(fila).eq("id", id)
    : await sb.from("categories").insert(fila);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/categorias");
  refrescarTienda();
}

export async function borrarCategoria(formData: FormData) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("categories").delete().eq("id", str(formData, "id", 40));
  if (error) throw new Error(error.message);
  revalidatePath("/admin/categorias");
  refrescarTienda();
}

// ─────────────── Productos ───────────────

export async function guardarProducto(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = str(formData, "id", 40);
  const nombre = str(formData, "nombre", 120);
  const slug = slugify(str(formData, "slug", 120) || nombre);
  const precio = Math.round(Number(formData.get("precio")));
  if (!nombre || !slug) throw new Error("Falta el nombre");
  if (!Number.isFinite(precio) || precio < 0) throw new Error("Precio inválido");

  const fila = {
    nombre,
    slug,
    precio,
    categoria_id: str(formData, "categoria_id", 40) || null,
    para: str(formData, "para", 80) || null,
    descripcion: str(formData, "descripcion", 1000) || null,
    nota: str(formData, "nota", 300) || null,
    incluye: lineas(formData, "incluye"),
    opciones: lineas(formData, "opciones"),
    orden: Number(formData.get("orden")) || 0,
    activo: formData.get("activo") === "on",
    destacado: formData.get("destacado") === "on",
  };

  let productoId = id;
  if (id) {
    const { error } = await sb.from("products").update(fila).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await sb.from("products").insert(fila).select("id").single();
    if (error) throw new Error(error.message);
    productoId = data.id;
  }
  revalidatePath("/admin/productos");
  refrescarTienda();
  redirect(`/admin/productos/${productoId}?guardado=1`);
}

export async function alternarProducto(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = str(formData, "id", 40);
  const campo = str(formData, "campo", 20);
  if (campo !== "activo" && campo !== "destacado") throw new Error("Campo inválido");
  const { error } = await sb.from("products").update({ [campo]: formData.get("valor") === "true" }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/productos");
  refrescarTienda();
}

export async function borrarProducto(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = str(formData, "id", 40);
  const { data: imgs } = await sb.from("product_images").select("path").eq("product_id", id);
  const paths = (imgs ?? []).map((i) => i.path).filter((p): p is string => Boolean(p));
  if (paths.length) await sb.storage.from("productos").remove(paths);
  const { error } = await sb.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/productos");
  refrescarTienda();
  redirect("/admin/productos");
}

// ─────────────── Imágenes de producto ───────────────
// El archivo se sube desde el navegador (sesión admin) al bucket "productos";
// aquí solo se registra en la tabla.

export async function registrarImagen(productId: string, path: string) {
  const { sb } = await requireAdmin();
  if (!path.startsWith(`${productId}/`)) throw new Error("Ruta inválida");
  const { data: pub } = sb.storage.from("productos").getPublicUrl(path);
  const { data: ultima } = await sb
    .from("product_images")
    .select("orden")
    .eq("product_id", productId)
    .order("orden", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await sb
    .from("product_images")
    .insert({ product_id: productId, path, url: pub.publicUrl, orden: (ultima?.orden ?? -1) + 1 });
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/productos/${productId}`);
  refrescarTienda();
}

export async function borrarImagen(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = str(formData, "id", 40);
  const { data: img } = await sb.from("product_images").select("product_id, path").eq("id", id).single();
  if (!img) return;
  if (img.path) await sb.storage.from("productos").remove([img.path]);
  await sb.from("product_images").delete().eq("id", id);
  revalidatePath(`/admin/productos/${img.product_id}`);
  refrescarTienda();
}

export async function hacerPrincipal(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = str(formData, "id", 40);
  const { data: img } = await sb.from("product_images").select("product_id").eq("id", id).single();
  if (!img) return;
  const { data: todas } = await sb
    .from("product_images")
    .select("id")
    .eq("product_id", img.product_id)
    .order("orden");
  const orden = [id, ...(todas ?? []).map((t) => t.id).filter((x) => x !== id)];
  await Promise.all(orden.map((imgId, i) => sb.from("product_images").update({ orden: i }).eq("id", imgId)));
  revalidatePath(`/admin/productos/${img.product_id}`);
  refrescarTienda();
}
