import Image from "next/image";
import Link from "next/link";
import type { Producto } from "@/lib/catalog";
import { formatCLP } from "@/lib/format";

export function ProductoCard({ producto, indice = 0 }: { producto: Producto; indice?: number }) {
  const giro = ["-rotate-1", "rotate-1", "rotate-0", "-rotate-[0.6deg]"][indice % 4];
  return (
    <Link
      href={`/producto/${producto.slug}`}
      className={`polaroid group block ${giro} transition duration-300 hover:-translate-y-1 hover:rotate-0`}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-rosa-suave">
        {producto.imagenes[0] && (
          <Image
            src={producto.imagenes[0]}
            alt={producto.nombre}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <div className="px-1 pt-3">
        <h3 className="font-serif text-[0.95rem] leading-snug text-cafe sm:text-base">{producto.nombre}</h3>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <p className="font-semibold text-rosa-fuerte">{formatCLP(producto.precio)}</p>
          {producto.para && <p className="hidden text-[0.65rem] tracking-widest text-cafe-claro uppercase sm:block">{producto.para}</p>}
        </div>
      </div>
    </Link>
  );
}
