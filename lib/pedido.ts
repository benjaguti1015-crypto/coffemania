import { MAX_DEDICATORIA, MAX_FOTOS_POR_ITEM, MAX_PREFERENCIAS, MODALIDADES, type Modalidad } from "@/lib/config";
import { formatCLP, formatFecha } from "@/lib/format";

export type PedidoEntrada = {
  nombre: string;
  telefono: string;
  fechaEntrega: string; // YYYY-MM-DD
  modalidad: Modalidad;
  direccion: string;
  nota: string;
  items: { slug: string; cantidad: number; preferencias: string; dedicatoria: string; fotos: number }[];
};

const txt = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Valida y normaliza el cuerpo recibido. Devuelve un error legible o el pedido limpio. */
export function validarPedido(body: unknown): { error: string } | { pedido: PedidoEntrada } {
  if (!body || typeof body !== "object") return { error: "Pedido inválido." };
  const b = body as Record<string, unknown>;

  const nombre = txt(b.nombre, 80);
  const telefono = txt(b.telefono, 20);
  const fechaEntrega = txt(b.fechaEntrega, 10);
  const modalidad = b.modalidad as Modalidad;
  const direccion = txt(b.direccion, 200);
  const nota = txt(b.nota, 500);

  if (nombre.length < 2) return { error: "Escribe tu nombre." };
  if (!/^\+?[0-9 ]{8,20}$/.test(telefono)) return { error: "Revisa tu teléfono (solo números)." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaEntrega) || Number.isNaN(Date.parse(fechaEntrega)))
    return { error: "Elige una fecha de entrega." };
  const hoy = new Date(Date.now() - 4 * 3600 * 1000).toISOString().slice(0, 10); // hora Chile aprox.
  if (fechaEntrega < hoy) return { error: "La fecha de entrega no puede ser pasada." };
  if (!(modalidad in MODALIDADES)) return { error: "Elige envío o retiro." };
  if (modalidad !== "retiro" && direccion.length < 5) return { error: "Escribe la dirección de entrega." };

  if (!Array.isArray(b.items) || b.items.length === 0) return { error: "Tu carrito está vacío." };
  if (b.items.length > 20) return { error: "Máximo 20 productos por pedido." };

  const items: PedidoEntrada["items"] = [];
  for (const raw of b.items as Record<string, unknown>[]) {
    const cantidad = Number(raw?.cantidad);
    const fotos = Number(raw?.fotos ?? 0);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 20) return { error: "Cantidad inválida." };
    if (!Number.isInteger(fotos) || fotos < 0 || fotos > MAX_FOTOS_POR_ITEM) return { error: "Máximo 3 fotos por producto." };
    items.push({
      slug: txt(raw.slug, 120),
      cantidad,
      preferencias: txt(raw.preferencias, MAX_PREFERENCIAS),
      dedicatoria: txt(raw.dedicatoria, MAX_DEDICATORIA),
      fotos,
    });
  }

  return { pedido: { nombre, telefono, fechaEntrega, modalidad, direccion, nota, items } };
}

export type LineaPrecio = PedidoEntrada["items"][number] & { nombre: string; precio: number };

export function mensajeWhatsapp(opts: {
  numero: number | null;
  pedido: PedidoEntrada;
  lineas: LineaPrecio[];
  subtotal: number;
  fotosSubidas: boolean;
}) {
  const { numero, pedido, lineas, subtotal, fotosSubidas } = opts;
  const l: string[] = [];
  l.push("¡Hola Coffemania! 🌸 Quiero hacer este pedido:");
  if (numero) l.push(`*Pedido N° ${numero}*`);
  l.push("");
  for (const it of lineas) {
    l.push(`• ${it.cantidad} × ${it.nombre} — ${formatCLP(it.precio * it.cantidad)}`);
    if (it.preferencias) l.push(`   Preferencias: ${it.preferencias}`);
    if (it.dedicatoria) l.push(`   Dedicatoria: "${it.dedicatoria}"`);
    if (it.fotos > 0)
      l.push(`   Fotos: ${it.fotos} ${fotosSubidas ? "(adjuntas en la web)" : "(te las envío por aquí)"}`);
  }
  l.push("");
  l.push(`*Subtotal:* ${formatCLP(subtotal)}`);
  l.push(
    pedido.modalidad === "retiro"
      ? "*Entrega:* retiro"
      : `*Envío:* a ${pedido.modalidad === "envio_tome" ? "Tomé" : "Concepción"} (a cotizar)`,
  );
  l.push(`*Fecha deseada:* ${formatFecha(pedido.fechaEntrega)}`);
  if (pedido.direccion && pedido.modalidad !== "retiro") l.push(`*Dirección:* ${pedido.direccion}`);
  l.push(`*Nombre:* ${pedido.nombre}`);
  l.push(`*Teléfono:* ${pedido.telefono}`);
  if (pedido.nota) l.push(`*Nota:* ${pedido.nota}`);
  return l.join("\n");
}
