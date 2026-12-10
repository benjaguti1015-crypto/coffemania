"use client";

// Las fotos del cliente se guardan en IndexedDB (no caben en localStorage)
// hasta que confirma el pedido.

const DB = "coffemania";
const STORE = "fotos";

function abrir(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrir();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, modo).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const fotos = {
  guardar: (key: string, blobs: Blob[]) => tx("readwrite", (s) => s.put(blobs, key)),
  leer: async (key: string) => ((await tx("readonly", (s) => s.get(key))) as Blob[] | undefined) ?? [],
  borrar: (key: string) => tx("readwrite", (s) => s.delete(key)),
  vaciar: () => tx("readwrite", (s) => s.clear()),
};

/** Reduce la foto a máx. 1600 px en JPEG para que suba rápido. */
export async function comprimirFoto(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const escala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * escala);
  canvas.height = Math.round(bmp.height * escala);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No se pudo procesar la foto"))), "image/jpeg", 0.85),
  );
}
