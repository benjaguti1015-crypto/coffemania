# Coffemania y detalles · tienda web (MVP)

Tienda de café, flores y regalos (Tomé y Concepción). El cliente arma su pedido, escribe su dedicatoria, sube sus fotos y **todo termina en WhatsApp** (+56 9 5232 5292). No hay pago en línea ni cuentas de cliente.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (Postgres, Storage, Auth) · Vercel.

## Cómo funciona

| Parte | Ruta |
|---|---|
| Inicio, catálogo, producto | `/`, `/catalogo`, `/producto/[slug]` |
| Carrito y checkout → WhatsApp | `/carrito`, `/checkout` |
| Guardar pedido (servidor) | `POST /api/pedidos` |
| Panel admin | `/admin` (pedidos, productos, categorías) |

- **Sin Supabase configurado**, la tienda funciona igual: lee el catálogo desde `data/productos.json` y el pedido se manda por WhatsApp. No se guarda en la base de datos y las fotos se envían por el chat.
- **Con Supabase**, el pedido se guarda (estado "nuevo"), las fotos se suben a un bucket privado y el admin las ve en el panel.
- Los precios siempre se calculan en el servidor; nunca se usan los que manda el navegador.

## Puesta en marcha

### 1. Base de datos (Supabase)

> ⚠️ `supabase/migrations/0001_init.sql` **parte borrando TODO el esquema `public`** del proyecto (tablas, datos y funciones antiguas). No toca los usuarios de Auth ni los archivos de Storage. Revísalo antes de correrlo.

1. En Supabase, abre **SQL Editor**, pega el contenido de `supabase/migrations/0001_init.sql` y ejecútalo.
2. Si quedaron buckets antiguos que no usarás, bórralos en **Storage**. La migración crea `productos` (público) y `pedidos` (privado).

### 2. Variables de entorno

```bash
cp .env.example .env.local
```

Complétalas con los datos de **Project Settings → API**:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`: la **secret key** (`sb_secret_…`). Solo para el servidor: sin ella la tienda funciona, pero los pedidos no se guardan en el panel. Nunca la compartas ni la subas al repo.

### 3. Cargar el catálogo

**Opción recomendada:** en el SQL Editor, pega y ejecuta `supabase/seed.sql`. Carga las 5 categorías, los 15 productos y las 45 fotos. Las fotos se sirven desde la web (`public/productos`) y se puede re-ejecutar sin duplicar nada.

*Alternativa:* `npm run seed`, que requiere `SUPABASE_SERVICE_ROLE_KEY` en `.env.local` y sube las fotos a Storage.

Mientras Supabase no tenga productos, la tienda muestra el catálogo de `data/productos.json` como respaldo.

### 4. Crear el admin

1. En Supabase, abre **Authentication → Users → Add user**, ingresa un correo y una contraseña y marca *Auto Confirm*.
2. En **SQL Editor**, ejecuta:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'TU_CORREO@ejemplo.cl';
```

3. Entra a `/admin/login`.

### 5. Desarrollo local

```bash
npm run dev
```

### 6. Deploy en Vercel

1. Importa el repo en Vercel (framework: Next.js).
2. Agrega las 3 variables de entorno del paso 2 (Production y Preview).
3. Opcional: `NEXT_PUBLIC_SITE_URL=https://tu-dominio.cl` para las vistas previas al compartir el link en redes.
4. Deploy.

## Editar contenido

- **Productos, precios, fotos y categorías:** desde `/admin`.
- **WhatsApp, Instagram y bajada:** en `lib/config.ts`.
- **Colores y tipografías:** en `app/globals.css` (bloque `@theme`) y en `app/layout.tsx`.

## Pendientes conocidos

- Confirmar el precio de la **Ancheta personalizada** ($11.990). Ver `data/REVISAR.md`.
- El logo actual mide 150 px. Una versión de mayor resolución se vería mejor en el inicio (`public/brand/logo.png`).
- Los extras con precio (globo burbuja +$3.000, etc.) se muestran como nota, no se suman al carrito.
- El límite de pedidos por IP es básico (en memoria). Si llega spam, conviene agregar un captcha.
