-- =====================================================================
-- Lucas Luthier MOC - Supabase setup (rode inteiro no SQL Editor)
-- =====================================================================

-- ---------- TABELAS ----------
create table if not exists public.products (
  id          bigint generated always as identity primary key,
  name        text not null check (char_length(name) between 1 and 120),
  price       text not null check (price ~ '^(\d{1,3}(\.\d{3})+|\d+),\d{2}$'),
  category    text not null check (category in ('Sopros','Cordas','Acessórios')),
  condition   text not null check (condition in ('Revisado / Seminovo','Novo','Restaurado','Reservado')),
  description text not null default '' check (char_length(description) <= 500),
  image_url   text not null check (image_url ~ '^https://[a-z0-9-]+\.supabase\.co/storage/v1/object/public/product-images/[A-Za-z0-9._-]+$'),
  created_at  timestamptz not null default now()
);

create table if not exists public.specialties (
  id         bigint generated always as identity primary key,
  grp        text not null check (grp in ('madeiras','metais','cordas')),
  text       text not null check (char_length(text) between 1 and 200),
  created_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id         bigint generated always as identity primary key,
  question   text not null check (char_length(question) between 1 and 250),
  answer     text not null check (char_length(answer) between 1 and 1500),
  created_at timestamptz not null default now()
);

-- ---------- ROW LEVEL SECURITY ----------
alter table public.products    enable row level security;
alter table public.specialties enable row level security;
alter table public.faqs        enable row level security;

do $$
declare t text;
begin
  foreach t in array array['products','specialties','faqs'] loop
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('drop policy if exists "auth insert" on public.%I', t);
    execute format('drop policy if exists "auth update" on public.%I', t);
    execute format('drop policy if exists "auth delete" on public.%I', t);

    -- leitura pública (anon + authenticated)
    execute format('create policy "public read" on public.%I for select to anon, authenticated using (true)', t);
    -- escrita somente para usuário autenticado
    execute format('create policy "auth insert" on public.%I for insert to authenticated with check (true)', t);
    execute format('create policy "auth update" on public.%I for update to authenticated using (true) with check (true)', t);
    execute format('create policy "auth delete" on public.%I for delete to authenticated using (true)', t);
  end loop;
end $$;

-- anon só lê; remove privilégios de escrita por garantia
revoke insert, update, delete on public.products, public.specialties, public.faqs from anon;

-- ---------- STORAGE (bucket público p/ leitura, upload só autenticado) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 3145728, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "auth upload product images" on storage.objects;
drop policy if exists "auth delete product images" on storage.objects;

create policy "auth upload product images" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images');
create policy "auth delete product images" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images');
-- Sem policy de SELECT para anon: a URL pública do bucket funciona, mas ninguém consegue LISTAR os arquivos.

-- ---------- CONTEÚDO INICIAL (mesmos textos do site original) ----------
insert into public.specialties (grp, text) values
  ('madeiras','Saxofones (Soprano, Alto, Tenor, Barítono)'),
  ('madeiras','Clarinetes'),
  ('madeiras','Flautas'),
  ('madeiras','Oboés e Fagotes'),
  ('metais','Trompetes e Trompas'),
  ('metais','Trombones, Bombardinos e Tubas'),
  ('metais','Instrumentos de rotores e pistos'),
  ('cordas','Manutenção, ajustes e cuidados especializados em instrumentos de corda');

insert into public.faqs (question, answer) values
  ('Como funciona a avaliação para compra ou troca de instrumentos?','Você pode trazer seu instrumento até nossa loja na Av. Geraldo Athayde, 1460 - Alto São João, Montes Claros - MG, ou enviar fotos e detalhes pelo WhatsApp para uma avaliação inicial.'),
  ('Quais instrumentos vocês atendem na oficina de luthieria?','Atendemos sopros (saxofones, clarinetes, flautas, oboés, fagotes, trompetes, trompas, trombones, bombardinos, tubas e instrumentos de pistos ou rotores) além de instrumentos de corda.'),
  ('Vocês enviam instrumentos ou acessórios para outras cidades?','Sim! Além do atendimento presencial em Montes Claros - MG, negociamos instrumentos e acessórios com envio combinado para outras regiões.'),
  ('Como faço para agendar uma revisão ou regulagem?','Basta clicar em qualquer botão de WhatsApp no site ou ligar para (38) 99871-0209 / (38) 2200-7120 para agendar avaliação e orçamento.');
