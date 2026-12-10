import Link from "next/link";

export default function NoEncontrado() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="font-script text-5xl text-rosa-fuerte">Ups…</p>
      <p className="mt-3 text-cafe">No encontramos lo que buscabas.</p>
      <Link href="/catalogo" className="mt-6 inline-block rounded-full bg-cafe px-8 py-3 font-semibold text-crema">
        Ver catálogo
      </Link>
    </div>
  );
}
