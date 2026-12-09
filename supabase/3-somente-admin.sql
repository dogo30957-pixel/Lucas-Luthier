-- =====================================================================
-- Endurecimento: só e-mails da lista "admins" podem ESCREVER (não basta estar logado).
-- Rode DEPOIS do 1-setup.sql e do 2-migration-etapas-3-5.sql.
-- ANTES de rodar, troque SEU_EMAIL_AQUI pelo e-mail do admin criado em Authentication > Users.
-- (Se esquecer de trocar, ninguém consegue editar a loja: falha segura. Corrija inserindo o e-mail certo.)
-- =====================================================================

create table if not exists public.admins (
  email text primary key check (email = lower(email))
);
alter table public.admins enable row level security;   -- sem policies: a API nunca lê nem grava aqui
revoke all on public.admins from anon, authenticated;

insert into public.admins (email) values (lower('SEU_EMAIL_AQUI')) on conflict do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where email = lower(coalesce(auth.jwt() ->> 'email', '')))
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Escrita: somente admin
do $$
declare t text;
begin
  foreach t in array array['products','specialties','faqs','site_settings'] loop
    execute format('drop policy if exists "auth insert" on public.%I', t);
    execute format('drop policy if exists "auth update" on public.%I', t);
    execute format('drop policy if exists "auth delete" on public.%I', t);
    execute format('create policy "auth insert" on public.%I for insert to authenticated with check (public.is_admin())', t);
    execute format('create policy "auth update" on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('create policy "auth delete" on public.%I for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;

-- Produtos: visitante (e usuário logado que não é admin) vê só não vendidos; admin vê tudo
drop policy if exists "public read available" on public.products;
drop policy if exists "auth read all" on public.products;
create policy "public read available" on public.products for select to anon, authenticated using (status <> 'sold');
create policy "auth read all"         on public.products for select to authenticated using (public.is_admin());

-- Fotos: upload/exclusão somente admin
drop policy if exists "auth upload product images" on storage.objects;
drop policy if exists "auth delete product images" on storage.objects;
create policy "auth upload product images" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());
create policy "auth delete product images" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());
