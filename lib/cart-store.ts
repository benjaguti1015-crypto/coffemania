"use client";

import { useSyncExternalStore } from "react";

export type ItemCarrito = {
  key: string; // id único de la línea (un mismo producto puede ir con distintas dedicatorias)
  slug: string;
  nombre: string;
  precio: number;
  imagen: string | null;
  cantidad: number;
  preferencias: string;
  dedicatoria: string;
  fotos: number; // cantidad de fotos guardadas en IndexedDB para esta línea
};

const KEY = "coffemania-carrito-v1";
const VACIO: ItemCarrito[] = [];
let cache: ItemCarrito[] | null = null;
const listeners = new Set<() => void>();

function leer(): ItemCarrito[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as ItemCarrito[]) : VACIO;
  } catch {
    cache = VACIO;
  }
  return cache;
}

function escribir(items: ItemCarrito[]) {
  cache = items;
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCarrito() {
  return useSyncExternalStore(subscribe, leer, () => VACIO);
}

export const carrito = {
  agregar(item: ItemCarrito) {
    escribir([...leer(), item]);
  },
  cantidad(key: string, cantidad: number) {
    escribir(leer().map((i) => (i.key === key ? { ...i, cantidad: Math.min(20, Math.max(1, cantidad)) } : i)));
  },
  quitar(key: string) {
    escribir(leer().filter((i) => i.key !== key));
  },
  vaciar() {
    escribir([]);
  },
};

export function totalCarrito(items: ItemCarrito[]) {
  return items.reduce((s, i) => s + i.precio * i.cantidad, 0);
}
