import Link from "next/link";
import { cerrarSesion } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <div className="min-h-screen">
      <header className="border-b border-cafe/10 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/admin/pedidos" className="font-serif text-lg text-cafe">
            COFFEMANIA <span className="font-script text-xl text-rosa-fuerte">panel</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-1 text-sm">
            {[
              ["/admin/pedidos", "Pedidos"],
              ["/admin/productos", "Productos"],
              ["/admin/categorias", "Categorías"],
              ["/", "Ver tienda"],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="rounded-full px-3 py-1.5 text-cafe hover:bg-rosa-suave">
                {label}
              </Link>
            ))}
            <form action={cerrarSesion}>
              <button className="rounded-full px-3 py-1.5 text-cafe-claro hover:bg-rosa-suave" title={user.email}>
                Salir
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
