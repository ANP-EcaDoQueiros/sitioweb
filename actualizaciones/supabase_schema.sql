-- Ejecutar en Supabase > SQL Editor.
-- Este script prepara persistencia para el panel admin del sitio.

create extension if not exists "pgcrypto";

create table if not exists public.service_pages (
  slug text primary key,
  title text not null,
  description text,
  schedule text,
  materials text,
  price text,
  measures text,
  hours text,
  image_url text,
  extra jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id text primary key default gen_random_uuid()::text,
  title text,
  description text,
  date text,
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activities (
  id text primary key default gen_random_uuid()::text,
  title text,
  description text,
  frequency text,
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_categories (
  id text primary key default gen_random_uuid()::text,
  area text not null check (area in ('vivero', 'cafeteria')),
  name text not null,
  sort_order integer not null default 0,
  unique (area, name)
);

create table if not exists public.product_subcategories (
  id text primary key default gen_random_uuid()::text,
  area text not null check (area in ('vivero', 'cafeteria')),
  name text not null,
  sort_order integer not null default 0,
  unique (area, name)
);

create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  area text not null check (area in ('vivero', 'cafeteria')),
  name text not null,
  price numeric(10, 2) not null default 0,
  stock integer not null default 0,
  category text not null,
  subcategory text,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.history_sections (
  id text primary key,
  title text not null,
  story text not null,
  image_url text,
  image_alt text,
  testimonial text,
  author text,
  role text,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.maintenance_tasks (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  description text not null,
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_sections (
  key text primary key,
  content text not null,
  image_url text,
  extra jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.service_pages (slug, title, description, schedule, materials, image_url)
values (
  'ecobloque',
  'Ecobloque',
  'El servicio de Ecobloque recibe materiales limpios y separados para fomentar una cultura de aprovechamiento responsable.',
  'Pendiente de confirmar por administración.',
  'Pendiente de confirmar. Se recomienda traer materiales limpios, secos y separados.',
  'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=1200&h=700&fit=crop'
)
on conflict (slug) do nothing;

insert into public.service_pages (slug, title, description, price, image_url)
values (
  'lombricomposta',
  'Lombricomposta',
  'La lombricomposta convierte residuos orgánicos en abono rico para la tierra.',
  'Precio o aportación pendiente de confirmar.',
  'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&h=700&fit=crop'
)
on conflict (slug) do nothing;

insert into public.service_pages (slug, title, description, measures, hours, image_url)
values (
  'salon',
  'Salón de usos múltiples',
  'El salón de usos múltiples es un espacio comunitario para reuniones, talleres y encuentros. Incluye baños y puede utilizarse con una donación voluntaria que apoya directamente el mantenimiento del parque.',
  'Pendiente de confirmar por administración.',
  'Pendiente de confirmar por administración.',
  'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=1200&h=700&fit=crop'
)
on conflict (slug) do nothing;

insert into public.product_categories (area, name, sort_order)
values
  ('vivero', 'Plantas', 1),
  ('vivero', 'Árboles', 2),
  ('vivero', 'Otro', 3),
  ('cafeteria', 'Bebidas', 1),
  ('cafeteria', 'Comida', 2)
on conflict (area, name) do nothing;

insert into public.product_subcategories (area, name, sort_order)
values
  ('cafeteria', 'Café', 1),
  ('cafeteria', 'Jugos', 2),
  ('cafeteria', 'Postres', 3),
  ('cafeteria', 'Salado', 4)
on conflict (area, name) do nothing;

insert into public.site_sections (key, content, image_url, extra)
values
  (
    'service_card_ecobloque',
    'Recepción de materiales limpios para apoyar prácticas de aprovechamiento responsable.',
    'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=700&h=500&fit=crop',
    '{"title":"Ecobloque"}'::jsonb
  ),
  (
    'service_card_lombricomposta',
    'Proceso vivo para transformar residuos orgánicos en nutrientes para el suelo.',
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=700&h=500&fit=crop',
    '{"title":"Lombricomposta"}'::jsonb
  ),
  (
    'service_card_salon',
    'Espacio comunitario para reuniones, talleres y encuentros vecinales.',
    'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=700&h=500&fit=crop',
    '{"title":"Salón de usos múltiples"}'::jsonb
  ),
  (
    'service_card_vivero',
    'Plantas, árboles y otros productos para llevar un poco del parque a casa.',
    'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=700&h=500&fit=crop',
    '{"title":"Vivero"}'::jsonb
  ),
  (
    'service_card_cafeteria',
    'Bebidas y comida para disfrutar una pausa tranquila dentro del parque.',
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&h=500&fit=crop',
    '{"title":"Cafetería"}'::jsonb
  )
on conflict (key) do nothing;

alter table public.service_pages enable row level security;
alter table public.announcements enable row level security;
alter table public.activities enable row level security;
alter table public.product_categories enable row level security;
alter table public.product_subcategories enable row level security;
alter table public.products enable row level security;
alter table public.history_sections enable row level security;
alter table public.maintenance_tasks enable row level security;
alter table public.site_sections enable row level security;

drop policy if exists "Public read service pages" on public.service_pages;
drop policy if exists "Authenticated write service pages" on public.service_pages;
create policy "Public read service pages" on public.service_pages for select to anon, authenticated using (true);
create policy "Authenticated write service pages" on public.service_pages for all to authenticated using (true) with check (true);

drop policy if exists "Public read announcements" on public.announcements;
drop policy if exists "Authenticated write announcements" on public.announcements;
create policy "Public read announcements" on public.announcements for select to anon, authenticated using (true);
create policy "Authenticated write announcements" on public.announcements for all to authenticated using (true) with check (true);

drop policy if exists "Public read activities" on public.activities;
drop policy if exists "Authenticated write activities" on public.activities;
create policy "Public read activities" on public.activities for select to anon, authenticated using (true);
create policy "Authenticated write activities" on public.activities for all to authenticated using (true) with check (true);

drop policy if exists "Public read product categories" on public.product_categories;
drop policy if exists "Authenticated write product categories" on public.product_categories;
create policy "Public read product categories" on public.product_categories for select to anon, authenticated using (true);
create policy "Authenticated write product categories" on public.product_categories for all to authenticated using (true) with check (true);

drop policy if exists "Public read product subcategories" on public.product_subcategories;
drop policy if exists "Authenticated write product subcategories" on public.product_subcategories;
create policy "Public read product subcategories" on public.product_subcategories for select to anon, authenticated using (true);
create policy "Authenticated write product subcategories" on public.product_subcategories for all to authenticated using (true) with check (true);

drop policy if exists "Public read products" on public.products;
drop policy if exists "Authenticated write products" on public.products;
create policy "Public read products" on public.products for select to anon, authenticated using (true);
create policy "Authenticated write products" on public.products for all to authenticated using (true) with check (true);

drop policy if exists "Public read history sections" on public.history_sections;
drop policy if exists "Authenticated write history sections" on public.history_sections;
create policy "Public read history sections" on public.history_sections for select to anon, authenticated using (true);
create policy "Authenticated write history sections" on public.history_sections for all to authenticated using (true) with check (true);

drop policy if exists "Public read maintenance tasks" on public.maintenance_tasks;
drop policy if exists "Authenticated write maintenance tasks" on public.maintenance_tasks;
create policy "Public read maintenance tasks" on public.maintenance_tasks for select to anon, authenticated using (true);
create policy "Authenticated write maintenance tasks" on public.maintenance_tasks for all to authenticated using (true) with check (true);

drop policy if exists "Public read site sections" on public.site_sections;
drop policy if exists "Authenticated write site sections" on public.site_sections;
create policy "Public read site sections" on public.site_sections for select to anon, authenticated using (true);
create policy "Authenticated write site sections" on public.site_sections for all to authenticated using (true) with check (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-images',
  'site-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read site images" on storage.objects;
drop policy if exists "Authenticated upload site images" on storage.objects;
drop policy if exists "Authenticated update site images" on storage.objects;
drop policy if exists "Authenticated delete site images" on storage.objects;

create policy "Public read site images" on storage.objects
for select using (bucket_id = 'site-images');

create policy "Authenticated upload site images" on storage.objects
for insert to authenticated with check (bucket_id = 'site-images');

create policy "Authenticated update site images" on storage.objects
for update to authenticated using (bucket_id = 'site-images') with check (bucket_id = 'site-images');

create policy "Authenticated delete site images" on storage.objects
for delete to authenticated using (bucket_id = 'site-images');
