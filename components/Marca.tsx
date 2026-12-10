import Image from "next/image";
import Link from "next/link";

export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Coffemania y detalles, inicio">
      <Image src="/brand/logo.png" alt="" width={150} height={150} className="size-12 rounded-full sm:size-14" priority />
      {!compacta && (
        <span className="leading-none">
          <span className="block font-serif text-lg font-semibold tracking-wide text-cafe sm:text-xl">COFFEMANIA</span>
          <span className="-mt-0.5 block font-script text-xl text-rosa-fuerte sm:text-2xl">y detalles</span>
        </span>
      )}
    </Link>
  );
}
