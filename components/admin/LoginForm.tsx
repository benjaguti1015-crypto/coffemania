"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function entrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    const f = new FormData(e.currentTarget);
    const sb = createClient();
    const { data, error } = await sb.auth.signInWithPassword({
      email: String(f.get("email")),
      password: String(f.get("password")),
    });
    if (error || !data.user) {
      setError("Correo o contraseña incorrectos.");
      setCargando(false);
      return;
    }
    const { data: admin } = await sb.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
    if (!admin) {
      await sb.auth.signOut();
      setError("Esta cuenta no tiene permisos de administrador.");
      setCargando(false);
      return;
    }
    router.replace("/admin/pedidos");
    router.refresh();
  }

  const campo = "mt-1 w-full rounded-lg border border-cafe/20 px-3 py-2.5 text-sm outline-none focus:border-rosa-fuerte";
  return (
    <form onSubmit={entrar} className="mt-6 space-y-4">
      <label className="block text-sm text-cafe">
        Correo
        <input name="email" type="email" required autoComplete="email" className={campo} />
      </label>
      <label className="block text-sm text-cafe">
        Contraseña
        <input name="password" type="password" required autoComplete="current-password" className={campo} />
      </label>
      {error && <p role="alert" className="text-sm text-rosa-fuerte">{error}</p>}
      <button disabled={cargando} className="w-full rounded-full bg-cafe py-3 font-semibold text-crema disabled:opacity-60">
        {cargando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
