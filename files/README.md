# Lucas Luthier MOC

Site e API da Lucas Luthier MOC, evoluídos até o início da Etapa 3 do plano de desenvolvimento.

## Estrutura

```text
.
├── index.html
├── server.js
├── admin.html
├── package.json
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── icons/
│   └── images/
└── README.md
```

## Como executar com Node.js

1. Instale as dependências com `npm install`.
2. Copie `.env.example` para `.env` e preencha `MONGODB_URI` com a conexão do MongoDB Atlas.
3. Inicie o servidor com `npm start`.
4. Abra `http://localhost:3000`.

Sem conexão do MongoDB Atlas, a API usa `data/products.json` como fallback local.

## Painel administrativo

Abra `http://localhost:3000/admin.html` e use o `ADMIN_TOKEN` configurado no `.env`.
O token e validado no servidor e nao fica exposto no codigo do navegador. O painel ja
permite cadastrar, editar, ocultar e excluir produtos.

## Etapa 5

- Ofertas e atendimentos comerciais carregados pela API.
- Controle de produto vendido, destaque e etiqueta promocional.
- Botao de negociacao pelo WhatsApp quando `WHATSAPP_NUMBER` estiver configurado.
- Formularios de avaliacao de instrumento e agendamento de manutencao.

## React

- Interface migrada para React em `src/`.
- Build gerado pelo Vite em `dist/`.
- `npm run dev` inicia o frontend React.
- `npm run build` gera a versão de produção.
- `npm start` serve o build pelo Node/Express.
- O painel React fica em `/admin`.
- `npm test` executa os testes de fumaça da API e da interface.
- `npm run check` executa o build e os testes antes da publicação.
- `vercel.json` prepara a publicação na Vercel.

## Etapa 6

- SEO técnico em `index.html`, com Open Graph e dados estruturados de negócio local.
- `sitemap.xml`, `robots.txt` e `site.webmanifest`.
- Imagens com dimensões, `loading="lazy"` e `decoding="async"`.
- Substitua `SITE_URL` pelo domínio real antes da publicação e cadastre o sitemap no Google Search Console.

## Banco de dados

Os modelos MongoDB estão em `db.js`. As coleções principais são produtos, ofertas,
avaliações e solicitações de manutenção.

## Como visualizar diretamente

Abra o arquivo `index.html` em um navegador. A versão atual é estática e não precisa de dependências ou servidor.

## Recursos atuais

- Catálogo responsivo com cards e imagens locais em SVG.
- Busca por nome e filtro por categoria.
- Visualização individual de produtos em modal.
- Compartilhamento por Web Share API ou cópia do link quando disponível.
- Imagens carregadas com `loading="lazy"`.

## Próximas etapas

- Conectar o catálogo e aprimorar a experiência visual.
- Criar índices e migrar os dados iniciais para o MongoDB Atlas.
- Evoluir o painel administrativo com autenticação segura.
