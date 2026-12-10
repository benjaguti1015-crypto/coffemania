"use client";

import Image from "next/image";
import { useState } from "react";

export function Galeria({ imagenes, nombre }: { imagenes: string[]; nombre: string }) {
  const [activa, setActiva] = useState(0);
  if (imagenes.length === 0) return <div className="polaroid aspect-[4/5] bg-rosa-suave" />;
  return (
    <div>
      <div className="polaroid cinta relative -rotate-1">
        <div className="relative aspect-[4/5] overflow-hidden">
          <Image
            src={imagenes[activa]}
            alt={`${nombre}, foto ${activa + 1}`}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
      {imagenes.length > 1 && (
        <div className="mt-5 flex gap-3 overflow-x-auto pb-1">
          {imagenes.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActiva(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-pressed={i === activa}
              className={`relative size-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                i === activa ? "border-rosa-fuerte" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
