import Link from "next/link";
import { CarritoBoton } from "./CarritoBoton";
import { Marca } from "./Marca";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-rosa/40 bg-crema/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5">
        <Marca />
        <nav className="flex items-center gap-1 text-sm font-medium text-cafe">
          <Link href="/catalogo" className="rounded-full px-3 py-2 transition hover:bg-rosa-suave">
            Catálogo
          </Link>
          <Link href="/#como-funciona" className="hidden rounded-full px-3 py-2 transition hover:bg-rosa-suave sm:block">
            Cómo funciona
          </Link>
          <CarritoBoton />
        </nav>
      </div>
    </header>
  );
}
