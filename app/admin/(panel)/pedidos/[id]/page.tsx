import Link from "next/link";
import { notFound } from "next/navigation";
import { cambiarEstado } from "@/app/admin/actions";
import { EstadoBadge } from "@/components/admin/EstadoBadge";
import { IconWhatsapp } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { ESTADOS, MODALIDADES, whatsappUrl, type Estado, type Modalidad } from "@/lib/config";
import { formatCLP, formatFecha } from "@/lib/format";

type Item = {
  id: string;
  nombre: string;
  precio_unitario: number;
  cantidad: number;
  preferencias: string | null;
  dedicatoria: string | null;
  fotos: string[];
};

function telefonoWhatsapp(tel: string) {
  const d = tel.replace(/\D/g, "");
  if (d.startsWith("56")) return d;
  if (d.length === 9 && d.startsWith("9")) return `56${d}`;
  return d;
}

export default async function PedidoDetalle({ params }: PageProps<"/admin/pedidos/[id]">) {
  const { sb } = await requireAdmin();
  const { id } = await params;
  const { data: p } = await sb
    .from("orders")
    .select("*, order_items(id, nombre, precio_unitario, cantidad, preferencias, dedicatoria, fotos)")
    .eq("id", id)
    .maybeSingle();
  if (!p) notFound();

  const items = (p.order_items ?? []) as Item[];
  const paths = items.flatMap((i) => i.fotos);
  const firmadas = new Map<string, string>();
  if (paths.length) {
    const { data } = await sb.storage.from("pedidos").createSignedUrls(paths, 3600);
    data?.forEach((d) => d.signedUrl && d.path && firmadas.set(d.path, d.signedUrl));
  }

  const saludo = `¡Hola ${p.cliente_nombre}! Te escribimos de Coffemania por tu pedido N° ${p.numero} 🌸`;

  return (
    <div>
      <Link href="/admin/pedidos" className="text-sm text-cafe-claro hover:text-cafe">
        ← Pedidos
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-3xl text-cafe">Pedido #{p.numero}</h1>
        <EstadoBadge estado={p.estado as Estado} />
      </div>
      <p className="mt-1 text-sm text-cafe-claro">Recibido el {new Date(p.created_at).toLocaleString("es-CL")}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section className="space-y-4">
          {items.map((it) => (
            <article key={it.id} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex justify-between gap-3">
                <h2 className="font-serif text-lg text-cafe">
                  {it.cantidad} × {it.nombre}
                </h2>
                <p className="font-semibold">{formatCLP(it.precio_unitario * it.cantidad)}</p>
              </div>
              {it.preferencias && (
                <p className="mt-2 text-sm">
                  <span className="text-cafe-claro">Preferencias:</span> {it.preferencias}
                </p>
              )}
              {it.dedicatoria && (
                <blockquote className="mt-3 rounded-lg bg-rosa-suave/60 px-4 py-3 font-display text-lg text-cafe italic">
                  “{it.dedicatoria}”
                </blockquote>
              )}
              {it.fotos.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-3">
                  {it.fotos.map((path) =>
                    firmadas.get(path) ? (
                      <a key={path} href={firmadas.get(path)} target="_blank" rel="noopener" className="polaroid block size-28 p-1.5">
                        {/* eslint-disable-next-line @next/next/no-img-element -- URL firmada temporal */}
                        <img src={firmadas.get(path)} alt="Foto del cliente" className="size-full object-cover" />
                      </a>
                    ) : (
                      <span key={path} className="grid size-28 place-items-center rounded-lg bg-crema text-center text-xs text-cafe-claro">
                        Foto no subida
                      </span>
                    ),
                  )}
                </div>
              )}
            </article>
          ))}
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl bg-white p-5 text-sm shadow-sm">
            <p className="font-semibold text-cafe">{p.cliente_nombre}</p>
            <p>{p.cliente_telefono}</p>
            <dl className="mt-4 space-y-2">
              <div>
                <dt className="text-cafe-claro">Entrega</dt>
                <dd>
                  {MODALIDADES[p.modalidad as Modalidad]} · {formatFecha(p.fecha_entrega)}
                </dd>
              </div>
              {p.direccion && (
                <div>
                  <dt className="text-cafe-claro">Dirección</dt>
                  <dd>{p.direccion}</dd>
                </div>
              )}
              {p.nota && (
                <div>
                  <dt className="text-cafe-claro">Nota</dt>
                  <dd>{p.nota}</dd>
                </div>
              )}
              <div>
                <dt className="text-cafe-claro">Subtotal (sin envío)</dt>
                <dd className="text-lg font-semibold text-cafe">{formatCLP(p.subtotal)}</dd>
              </div>
            </dl>
            <a
              href={whatsappUrl(saludo, telefonoWhatsapp(p.cliente_telefono))}
              target="_blank"
              rel="noopener"
              className="mt-5 flex items-center justify-center gap-2 rounded-full bg-[#1f9e54] px-4 py-2.5 font-semibold text-white"
            >
              <IconWhatsapp /> WhatsApp del cliente
            </a>
          </div>

          <form action={cambiarEstado} className="rounded-2xl bg-white p-5 shadow-sm">
            <input type="hidden" name="id" value={p.id} />
            <label className="block text-sm text-cafe">
              Cambiar estado
              <select name="estado" defaultValue={p.estado} className="mt-2 w-full rounded-lg border border-cafe/20 px-3 py-2">
                {(Object.keys(ESTADOS) as Estado[]).map((e) => (
                  <option key={e} value={e}>
                    {ESTADOS[e]}
                  </option>
                ))}
              </select>
            </label>
            <button className="mt-3 w-full rounded-full bg-cafe py-2.5 text-sm font-semibold text-crema">Guardar</button>
          </form>
        </aside>
      </div>
    </div>
  );
}
