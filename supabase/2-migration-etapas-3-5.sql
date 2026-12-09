-- =====================================================================
-- Etapas 3-5: rode DEPOIS do 1-setup.sql (SQL Editor > New query > Run)
-- Adiciona status/destaque/promoção/várias fotos aos produtos e a tabela de contatos/oferta.
-- =====================================================================

alter table public.products
  add column if not exists status      text    not null default 'available',
  add column if not exists featured    boolean not null default false,
  add column if not exists promo_label text    not null default '',
  add column if not exists images      text[]  not null default '{}';

update public.products set status = 'reserved', condition = 'Revisado / Seminovo' where condition = 'Reservado';

alter table public.products drop constraint if exists products_status_check;
alter table public.products add  constraint products_status_check check (status in ('available','reserved','sold'));
alter table public.products drop constraint if exists products_promo_label_check;
alter table public.products add  constraint products_promo_label_check check (char_length(promo_label) <= 30);
alter table public.products drop constraint if exists products_condition_check;
alter table public.products add  constraint products_condition_check check (condition in ('Novo','Revisado / Seminovo','Restaurado'));

create or replace function public.valid_image_urls(urls text[]) returns boolean
language sql immutable as $$
  select cardinality(urls) <= 4 and coalesce(
    (select bool_and(u ~ '^https://[a-z0-9-]+\.supabase\.co/storage/v1/object/public/product-images/[A-Za-z0-9._-]+$')
       from unnest(urls) as u), true)
$$;
alter table public.products drop constraint if exists products_images_check;
alter table public.products add  constraint products_images_check check (public.valid_image_urls(images));

create index if not exists products_status_idx on public.products (status);

-- Visitante (anon) NÃO vê produtos vendidos; lojista autenticado vê tudo.
drop policy if exists "public read" on public.products;
drop policy if exists "public read available" on public.products;
drop policy if exists "auth read all" on public.products;
create policy "public read available" on public.products for select to anon using (status <> 'sold');
create policy "auth read all"         on public.products for select to authenticated using (true);

-- ---------- Contatos e oferta editáveis ----------
create table if not exists public.site_settings (
  key   text primary key check (key in ('whatsapp_number','whatsapp_display','landline','instagram_url','group_url','offer_banner_text','offer_banner_active')),
  value text not null check (char_length(value) <= 300)
);
alter table public.site_settings enable row level security;
drop policy if exists "public read"  on public.site_settings;
drop policy if exists "auth insert"  on public.site_settings;
drop policy if exists "auth update"  on public.site_settings;
drop policy if exists "auth delete"  on public.site_settings;
create policy "public read" on public.site_settings for select to anon, authenticated using (true);
create policy "auth insert" on public.site_settings for insert to authenticated with check (true);
create policy "auth update" on public.site_settings for update to authenticated using (true) with check (true);
create policy "auth delete" on public.site_settings for delete to authenticated using (true);
revoke insert, update, delete on public.site_settings from anon;

insert into public.site_settings (key, value) values
  ('whatsapp_number','5538998710209'),
  ('whatsapp_display','(38) 99871-0209'),
  ('landline','(38) 2200-7120'),
  ('instagram_url','https://www.instagram.com/lucasluthiermoc/'),
  ('group_url','https://chat.whatsapp.com/LtKIo7dRwKU6pgrYl4Tp6S'),
  ('offer_banner_text',''),
  ('offer_banner_active','false')
on conflict (key) do nothing;
