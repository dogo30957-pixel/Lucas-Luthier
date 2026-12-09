create extension if not exists "pgcrypto";

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category_id uuid references public.categories(id) on delete set null,
  price numeric(12, 2),
  description text not null default '',
  image_path text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_path text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.products add column if not exists is_sold boolean not null default false;
alter table public.products add column if not exists is_featured boolean not null default false;
alter table public.products add column if not exists promo_label text;

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  label text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.evaluation_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  instrument text not null,
  message text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.maintenance_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  instrument text not null,
  preferred_date date,
  message text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.specialties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.faq (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.specialties enable row level security;
alter table public.faq enable row level security;
alter table public.offers enable row level security;

create policy "Public can read active categories" on public.categories for select using (true);
create policy "Public can read active products" on public.products for select using (is_active = true);
create policy "Public can read images of active products" on public.product_images for select
using (exists (select 1 from public.products where products.id = product_images.product_id and products.is_active = true));
create policy "Public can read active specialties" on public.specialties for select using (is_active = true);
create policy "Public can read active faq" on public.faq for select using (is_active = true);
create policy "Public can read active offers" on public.offers for select using (is_active = true);

insert into public.categories (name) values
  ('Violões'), ('Guitarras'), ('Baixos'), ('Outros')
on conflict (name) do nothing;

insert into public.specialties (title, description) values
  ('Regulagem', 'Ajustes para melhorar conforto, tocabilidade e resposta.'),
  ('Manutenção', 'Cuidados preventivos e reparos para conservar seu instrumento.'),
  ('Avaliação', 'Análise técnica para orientar decisões sobre seu instrumento.');

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public can view product images"
on storage.objects for select
using (bucket_id = 'product-images');
