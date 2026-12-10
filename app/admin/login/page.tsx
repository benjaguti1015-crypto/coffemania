import { LoginForm } from "@/components/admin/LoginForm";
import { isSupabaseConfigured } from "@/lib/config";

export default function LoginPage() {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm">
        <p className="text-center font-serif text-2xl text-cafe">COFFEMANIA</p>
        <p className="text-center font-script text-2xl text-rosa-fuerte">panel</p>
        {isSupabaseConfigured() ? (
          <LoginForm />
        ) : (
          <p className="mt-6 rounded-lg bg-rosa-suave p-3 text-sm text-cafe">
            Supabase aún no está configurado. Agrega las variables de entorno (ver README) para usar el panel.
          </p>
        )}
      </div>
    </div>
  );
}
