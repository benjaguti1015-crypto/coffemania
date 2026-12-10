import Image from "next/image";
import Link from "next/link";
import { IconChat, IconFlor, IconRegalo, IconWhatsapp } from "@/components/icons";
import { ProductoCard } from "@/components/ProductoCard";
import { getCatalogo } from "@/lib/catalog";
import { BAJADA, whatsappUrl } from "@/lib/config";

export const revalidate = 60;

export default async function Inicio() {
  const { categorias, productos } = await getCatalogo();
  // Destacados primero y se completa con el resto para llenar filas de 4
  const base = [...productos.filter((p) => p.destacado), ...productos.filter((p) => !p.destacado)];
  const destacados = base.slice(0, Math.min(8, Math.max(4, Math.ceil(productos.filter((p) => p.destacado).length / 4) * 4)));
  const collage = destacados.slice(0, 3);

  return (
    <>
      {/* HERO */}
      <section className="acuarela overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-16 md:grid-cols-2 md:pt-16 md:pb-24">
          <div className="text-center md:text-left">
            <Image
              src="/brand/logo.png"
              alt="Logo Coffemania y detalles"
              width={150}
              height={150}
              priority
              className="mx-auto size-28 rounded-full shadow-md md:mx-0 md:size-32"
            />
            <h1 className="mt-6">
              <span className="block font-serif text-5xl font-semibold tracking-wide text-cafe sm:text-6xl">COFFEMANIA</span>
              <span className="-mt-2 block font-script text-5xl text-rosa-fuerte sm:text-6xl">y detalles</span>
            </h1>
            <p className="etiqueta mt-3 text-sm text-salvia-oscuro">café · flores · regalos</p>
            <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-tinta/85 md:mx-0">{BAJADA}</p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
              <Link
                href="/catalogo"
                className="w-full rounded-full bg-cafe px-8 py-3.5 text-center font-semibold text-crema shadow-md transition hover:bg-tinta sm:w-auto"
              >
                Ver catálogo
              </Link>
              <a
                href={whatsappUrl("¡Hola Coffemania! Quiero cotizar un regalo 🌸")}
                target="_blank"
                rel="noopener"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-cafe/30 bg-white/70 px-6 py-3.5 font-semibold text-cafe transition hover:bg-white sm:w-auto"
              >
                <IconWhatsapp /> Escríbenos
              </a>
            </div>
          </div>

          {/* Collage de polaroids */}
          <div className="relative mx-auto hidden h-[26rem] w-full max-w-md md:block" aria-hidden>
            {collage.map((p, i) => (
              <div
                key={p.slug}
                className={`polaroid cinta absolute w-56 pb-6 ${
                  ["top-4 left-0 -rotate-6", "top-0 right-2 rotate-6", "bottom-0 left-24 -rotate-2"][i]
                }`}
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image src={p.imagenes[0]} alt="" fill sizes="224px" className="object-cover" priority={i === 0} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORÍAS */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <Titulo script="Encuentra" titulo="tu detalle" etiqueta="por categoría" />
        <div className="mt-8 flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-5">
          {categorias.map((c) => {
            const portada = productos.find((p) => p.categoria === c.slug);
            return (
              <Link
                key={c.slug}
                href={`/catalogo?categoria=${c.slug}`}
                className="group relative block aspect-square w-36 shrink-0 overflow-hidden rounded-2xl bg-rosa-suave sm:w-auto"
              >
                {portada?.imagenes[0] && (
                  <Image src={portada.imagenes[0]} alt="" fill sizes="(min-width: 1024px) 20vw, 40vw" className="object-cover transition duration-500 group-hover:scale-105" />
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-tinta/75 via-tinta/10 to-transparent" />
                <span className="absolute inset-x-3 bottom-3 font-serif text-base leading-tight text-white sm:text-lg">{c.nombre}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* DESTACADOS */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <Titulo script="Los más" titulo="pedidos" etiqueta="nuestros favoritos" />
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {destacados.map((p, i) => (
            <ProductoCard key={p.slug} producto={p} indice={i} />
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link href="/catalogo" className="etiqueta inline-block border-b border-cafe pb-1 text-sm text-cafe hover:text-rosa-fuerte">
            Ver todo el catálogo
          </Link>
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-20">
        <div className="rounded-3xl bg-rosa-suave/70 px-6 py-12 sm:px-12">
          <Titulo script="Así de" titulo="simple" etiqueta="cómo funciona" />
          <ol className="mt-10 grid gap-8 sm:grid-cols-3">
            {[
              { icono: <IconFlor />, titulo: "Elige tu detalle", texto: "Ramos, box, desayunos sorpresa y más. Todo se hace a pedido." },
              { icono: <IconRegalo />, titulo: "Hazlo tuyo", texto: "Escribe tu dedicatoria y sube tus fotos favoritas si el regalo las lleva." },
              { icono: <IconChat />, titulo: "Lo coordinamos", texto: "Tu pedido llega a nuestro WhatsApp. Ahí confirmamos fecha, envío y pago." },
            ].map((paso, i) => (
              <li key={paso.titulo} className="text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-white text-rosa-fuerte shadow-sm">{paso.icono}</span>
                <p className="etiqueta mt-4 text-xs text-cafe-claro">Paso {i + 1}</p>
                <h3 className="mt-1 font-serif text-xl text-cafe">{paso.titulo}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-tinta/80">{paso.texto}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-center text-sm text-cafe">
            Entregamos en <strong>Tomé</strong> y <strong>Concepción</strong>. El envío se cotiza por WhatsApp.
          </p>
        </div>
      </section>
    </>
  );
}

function Titulo({ script, titulo, etiqueta }: { script: string; titulo: string; etiqueta: string }) {
  return (
    <div className="text-center">
      <h2 className="leading-none">
        <span className="font-script text-4xl text-rosa-fuerte sm:text-5xl mr-2">{script}</span>{" "}
        <span className="font-serif text-3xl text-cafe sm:text-4xl">{titulo}</span>
      </h2>
      <p className="etiqueta mt-3 text-xs text-cafe-claro">{etiqueta}</p>
    </div>
  );
}
