# Lucas Luthier MOC — site completo (React + Vite + Supabase)

Etapas 1 a 7 do plano de desenvolvimento, em um só projeto.

| Etapa | O que tem |
|---|---|
| 1 Estrutura | Componentes React, `src/config/contact.js`, `vercel.json` |
| 2 Site público | Busca, filtros, página de detalhe do produto (galeria + compartilhar), menu mobile, animações leves, imagens lazy |
| 3 Banco | Supabase (Postgres + Storage + RLS): `supabase/1-setup.sql` e `supabase/2-migration-etapas-3-5.sql` |
| 4 Painel | `/admin`: login real, produtos (adicionar/editar/excluir, status, destaque, etiqueta, até 4 fotos), especialidades, FAQ, contatos e faixa de oferta |
| 5 Comercial | Ofertas e destaques, status disponível/reservado/vendido (vendido some da vitrine), formulários de avaliação e de agendamento (enviam para o WhatsApp) |
| 6 SEO | Meta tags, Open Graph, JSON-LD de negócio local, `sitemap.xml` e `robots.txt` gerados no build, Google Analytics opcional |
| 7 Testes | `npm test` + checklist abaixo |

## Configuração
1. **Supabase**: SQL Editor → rode `supabase/1-setup.sql` e depois `supabase/2-migration-etapas-3-5.sql` (uma vez cada).
2. Authentication: **desative "Allow new users to sign up"** e crie o usuário admin (Auto Confirm).
   Depois, edite `supabase/3-somente-admin.sql` (troque `SEU_EMAIL_AQUI` pelo e-mail do admin) e rode-o: só esse e-mail poderá escrever no banco e no Storage.
3. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (só a anon) e `VITE_SITE_URL`.
4. `npm install` → `npm run dev` (site em `/`, painel em `/admin`).
   Sem `.env`, o site abre em modo demonstração com os dados de `src/data/`.

## Publicar na Vercel
1. Suba a pasta para o GitHub (o `.env` NÃO vai; está no `.gitignore`).
2. vercel.com → Add New Project → importe o repositório (Vite, build `npm run build`, saída `dist`).
3. Em Settings → Environment Variables, cadastre as 3–4 variáveis do `.env`.
4. Deploy. Domínio próprio: Settings → Domains; depois atualize `VITE_SITE_URL` e faça novo deploy.
5. **Google Search Console**: adicione o site, cole a meta de verificação no `index.html` (comentário indicado) e envie `/sitemap.xml`.
6. **Google Analytics**: crie a propriedade GA4 e preencha `VITE_GA_ID=G-XXXXXXXXXX`. (A CSP já libera o Google Analytics.)

## Checklist de testes (Etapa 7)
- [ ] `npm test` passa
- [ ] Site: filtros, busca, "Ver detalhes", compartilhar, link `?produto=ID` abre o produto
- [ ] Celular: menu "Menu/Fechar", formulários, botões do WhatsApp (mensagem com nome e preço)
- [ ] Login errado mostra erro; login certo abre o painel; "Sair" volta ao login
- [ ] Painel: criar produto com 1–4 fotos, editar, trocar status para Reservado e Vendido (Vendido some do site), excluir
- [ ] Foto inválida (PDF, > 3 MB) é recusada
- [ ] Especialidades e FAQ: adicionar/excluir e conferir no site
- [ ] Contatos e Ofertas: mudar a faixa de oferta e ver no site
- [ ] Usuário logado que NÃO está em `admins` não consegue gravar nada
- [ ] Sem login (aba anônima): o painel não permite nada; a API recusa escrita
- [ ] Chrome, Firefox, Safari, Edge; console sem erro de CSP depois do deploy
