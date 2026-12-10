import { NextResponse } from "next/server";
import { getCatalogo } from "@/lib/catalog";
import { whatsappUrl } from "@/lib/config";
import { mensajeWhatsapp, validarPedido, type LineaPrecio } from "@/lib/pedido";
import { createServiceClient } from "@/lib/supabase/service";

// Límite simple por IP (best effort: en serverless cada instancia tiene su memoria).
const intentos = new Map<string, number[]>();
function limitado(ip: string) {
  const ahora = Date.now();
  const lista = (intentos.get(ip) ?? []).filter((t) => ahora - t < 10 * 60_000);
  lista.push(ahora);
  intentos.set(ip, lista);
  return lista.length > 8;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limitado(ip)) {
    return NextResponse.json({ error: "Demasiados intentos. Escríbenos directo por WhatsApp." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }
  // Campo trampa para bots: un humano nunca lo ve ni lo llena.
  if ((body as { empresa?: string })?.empresa) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });

  const v = validarPedido(body);
  if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
  const { pedido } = v;

  // Precios SIEMPRE desde el catálogo del servidor, nunca desde el navegador.
  const { productos } = await getCatalogo();
  const lineas: (LineaPrecio & { productId?: string })[] = [];
  for (const it of pedido.items) {
    const p = productos.find((x) => x.slug === it.slug);
    if (!p) return NextResponse.json({ error: "Uno de los productos ya no está disponible." }, { status: 400 });
    lineas.push({ ...it, nombre: p.nombre, precio: p.precio, productId: p.id });
  }
  const subtotal = lineas.reduce((s, l) => s + l.precio * l.cantidad, 0);

  const sb = createServiceClient();
  let numero: number | null = null;
  const uploads: { item: number; foto: number; path: string; token: string }[] = [];

  if (sb) {
    const { data: orden, error } = await sb
      .from("orders")
      .insert({
        cliente_nombre: pedido.nombre,
        cliente_telefono: pedido.telefono,
        fecha_entrega: pedido.fechaEntrega,
        modalidad: pedido.modalidad,
        direccion: pedido.modalidad === "retiro" ? null : pedido.direccion,
        nota: pedido.nota || null,
        subtotal,
      })
      .select("id, numero")
      .single();
    if (error || !orden) {
      console.error("No se pudo guardar el pedido", error);
      return NextResponse.json({ error: "No pudimos guardar tu pedido. Inténtalo otra vez." }, { status: 500 });
    }
    numero = orden.numero;

    const filas = lineas.map((l, i) => ({
      order_id: orden.id,
      product_id: l.productId ?? null,
      nombre: l.nombre,
      precio_unitario: l.precio,
      cantidad: l.cantidad,
      preferencias: l.preferencias || null,
      dedicatoria: l.dedicatoria || null,
      fotos: Array.from({ length: l.fotos }, (_, f) => `${orden.id}/item${i + 1}-foto${f + 1}.jpg`),
    }));
    const { error: errItems } = await sb.from("order_items").insert(filas);
    if (errItems) {
      console.error("No se pudieron guardar los productos del pedido", errItems);
      await sb.from("orders").delete().eq("id", orden.id);
      return NextResponse.json({ error: "No pudimos guardar tu pedido. Inténtalo otra vez." }, { status: 500 });
    }

    // URLs firmadas de subida: el navegador sube cada foto directo al bucket privado.
    for (const [i, fila] of filas.entries()) {
      for (const [f, path] of fila.fotos.entries()) {
        const { data, error: e } = await sb.storage.from("pedidos").createSignedUploadUrl(path);
        if (!e && data) uploads.push({ item: i, foto: f, path, token: data.token });
      }
    }
  }

  const mensaje = mensajeWhatsapp({ numero, pedido, lineas, subtotal, fotosSubidas: Boolean(sb) });
  return NextResponse.json({ numero, subtotal, uploads, whatsapp: whatsappUrl(mensaje) });
}
