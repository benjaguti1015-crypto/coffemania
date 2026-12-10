import Link from "next/link";
import { EstadoBadge } from "@/components/admin/EstadoBadge";
import { requireAdmin } from "@/lib/auth";
import { ESTADOS, MODALIDADES, type Estado, type Modalidad } from "@/lib/config";
import { formatCLP, formatFecha } from "@/lib/format";

type Fila = {
  id: string;
  numero: number;
  cliente_nombre: string;
  fecha_entrega: string;
  modalidad: Modalidad;
  subtotal: number;
  estado: Estado;
  created_at: string;
};

export default async function PedidosPage({ searchParams }: PageProps<"/admin/pedidos">) {
  const { sb } = await requireAdmin();
  const { estado } = await searchParams;
  const filtro = typeof estado === "string" && estado in ESTADOS ? (estado as Estado) : null;

  let q = sb
    .from("orders")
    .select("id, numero, cliente_nombre, fecha_entrega, modalidad, subtotal, estado, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (filtro) q = q.eq("estado", filtro);
  const { data, error } = await q;
  const pedidos = (data ?? []) as Fila[];

  return (
    <div>
      <h1 className="font-serif text-3xl text-cafe">Pedidos</h1>
      <nav className="mt-5 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/pedidos" className={`rounded-full border px-3 py-1.5 ${!filtro ? "border-cafe bg-cafe text-crema" : "border-cafe/20 bg-white"}`}>
          Todos
        </Link>
        {(Object.keys(ESTADOS) as Estado[]).map((e) => (
          <Link
            key={e}
            href={`/admin/pedidos?estado=${e}`}
            className={`rounded-full border px-3 py-1.5 ${filtro === e ? "border-cafe bg-cafe text-crema" : "border-cafe/20 bg-white"}`}
          >
            {ESTADOS[e]}
          </Link>
        ))}
      </nav>

      {error && <p className="mt-6 text-rosa-fuerte">Error: {error.message}</p>}

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-cafe/10 text-xs tracking-wider text-cafe-claro uppercase">
            <tr>
              <th className="px-4 py-3">N°</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Entrega</th>
              <th className="px-4 py-3">Modalidad</th>
              <th className="px-4 py-3 text-right">Subtotal</th>
              <th className="px-4 py-3">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cafe/5">
            {pedidos.map((p) => (
              <tr key={p.id} className="hover:bg-crema">
                <td className="px-4 py-3">
                  <Link href={`/admin/pedidos/${p.id}`} className="font-semibold text-cafe underline">
                    #{p.numero}
                  </Link>
                </td>
                <td className="px-4 py-3">{p.cliente_nombre}</td>
                <td className="px-4 py-3">{formatFecha(p.fecha_entrega)}</td>
                <td className="px-4 py-3">{MODALIDADES[p.modalidad]}</td>
                <td className="px-4 py-3 text-right">{formatCLP(p.subtotal)}</td>
                <td className="px-4 py-3">
                  <EstadoBadge estado={p.estado} />
                </td>
              </tr>
            ))}
            {pedidos.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-cafe-claro">
                  No hay pedidos {filtro ? "con este estado" : "todavía"}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
