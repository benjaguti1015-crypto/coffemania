-- Coffemania y detalles · esquema inicial
-- Ejecutar completo en Supabase → SQL Editor.
--
-- ⚠️  PASO 0 · LIMPIEZA TOTAL DEL PROYECTO ANTIGUO
-- Borra TODO lo que haya en el esquema "public" (tablas, datos, funciones, vistas,
-- tipos y triggers que dependan de ellas, incluso en auth.users). No tiene vuelta atrás.
-- NO toca: usuarios de Auth ni archivos/buckets de Storage.

drop schema if exists public cascade;
create schema public;

grant usage on schema public to postgres, anon, authenticated, service_role;
grant all on schema public to postgres, service_role;
alter default privileges in schema public grant all on tables    to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to postgres, anon, authenticated, service_role;

-- Políticas de Storage que pudieran quedar con estos nombres (re-ejecución)
drop policy if exists "productos admin insert" on storage.objects;
drop policy if exists "productos admin update" on storage.objects;
drop policy if exists "productos admin delete" on storage.objects;
drop policy if exists "pedidos admin select"   on storage.objects;
drop policy if exists "pedidos admin delete"   on storage.objects;

-- ─────────────────────────── PASO 1 · Esquema nuevo ───────────────────────────

create extension if not exists pgcrypto with schema extensions;

-- ─────────────────────────────── Tablas ───────────────────────────────

create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  nombre      text not null check (char_length(nombre) between 1 and 80),
  orden       integer not null default 0,
  activo      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9-]+$'),
  nombre       text not null check (char_length(nombre) between 1 and 120),
  categoria_id uuid references public.categories(id) on delete set null,
  precio       integer not null check (precio >= 0),
  descripcion  text check (char_length(descripcion) <= 1000),
  para         text check (char_length(para) <= 80),
  incluye      text[] not null default '{}',
  opciones     text[] not null default '{}',
  nota         text check (char_length(nota) <= 300),
  activo       boolean not null default true,
  destacado    boolean not null default false,
  orden        integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  url         text not null,
  path        text,               -- ruta en el bucket "productos" (para poder borrarla)
  orden       integer not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists product_images_product_idx on public.product_images(product_id, orden);

create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  numero            bigint generated always as identity unique,
  cliente_nombre    text not null check (char_length(cliente_nombre) between 2 and 80),
  cliente_telefono  text not null check (char_length(cliente_telefono) between 8 and 20),
  fecha_entrega     date not null,
  modalidad         text not null check (modalidad in ('envio_tome', 'envio_concepcion', 'retiro')),
  direccion         text check (char_length(direccion) <= 200),
  nota              text check (char_length(nota) <= 500),
  subtotal          integer not null check (subtotal >= 0),
  estado            text not null default 'nuevo'
                    check (estado in ('nuevo', 'confirmado', 'en_preparacion', 'entregado', 'cancelado')),
  created_at        timestamptz not null default now()
);
create index if not exists orders_estado_idx on public.orders(estado, created_at desc);

create table if not exists public.order_items (
  id               uuid primary key default gen_random_uuid(),
  order_id         uuid not null references public.orders(id) on delete cascade,
  product_id       uuid references public.products(id) on delete set null,
  nombre           text not null,
  precio_unitario  integer not null check (precio_unitario >= 0),
  cantidad         integer not null check (cantidad between 1 and 20),
  preferencias     text check (char_length(preferencias) <= 200),
  dedicatoria      text check (char_length(dedicatoria) <= 300),
  fotos            text[] not null default '{}'   -- rutas en el bucket privado "pedidos"
);
create index if not exists order_items_order_idx on public.order_items(order_id);

create table if not exists public.admins (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);

-- updated_at automático
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

-- ¿El usuario actual es admin?
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ─────────────────────────────── RLS ───────────────────────────────

alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.admins         enable row level security;

-- Catálogo: público solo lo activo; el admin ve y edita todo.
create policy "categorias publicas" on public.categories
  for select to anon, authenticated using (activo or public.is_admin());
create policy "categorias admin" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "productos publicos" on public.products
  for select to anon, authenticated using (activo or public.is_admin());
create policy "productos admin" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "imagenes publicas" on public.product_images
  for select to anon, authenticated using (
    exists (select 1 from public.products p
            where p.id = product_id and (p.activo or public.is_admin()))
  );
create policy "imagenes admin" on public.product_images
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Pedidos: anon NO tiene ninguna política (no puede leer ni escribir).
-- Los pedidos se crean desde el servidor (route handler) con la service role,
-- que valida precios contra la base de datos.
create policy "pedidos admin" on public.orders
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "items admin" on public.order_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Admins: cada usuario solo puede ver si él mismo es admin. Se agregan por SQL.
create policy "admin se ve a si mismo" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- ─────────────────────────────── Storage ───────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('productos', 'productos', true,  5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('pedidos',   'pedidos',   false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- productos (público para leer por URL): solo el admin sube, cambia o borra.
create policy "productos admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'productos' and public.is_admin());
create policy "productos admin update" on storage.objects
  for update to authenticated using (bucket_id = 'productos' and public.is_admin());
create policy "productos admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'productos' and public.is_admin());

-- pedidos (privado): el cliente sube solo mediante URL firmada que crea el servidor
-- para su pedido; solo el admin puede leer (URLs firmadas) o borrar.
create policy "pedidos admin select" on storage.objects
  for select to authenticated using (bucket_id = 'pedidos' and public.is_admin());
create policy "pedidos admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'pedidos' and public.is_admin());
