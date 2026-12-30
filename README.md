# TrackArc — página pública

Página estática de apresentação do **TrackArc**, um aplicativo para descobrir, organizar e acompanhar séries, animes e filmes.

- **Status:** Android disponível publicamente na Google Play.
- **Plataforma inicial:** Android, com versão para iOS planejada.
- **Download Android:** https://play.google.com/store/apps/details?id=com.maxwellcortez.seriesanimeapp
- **iOS:** em breve, sem data confirmada.

A página usa somente HTML e CSS estáticos, publicados pelo GitHub Pages. Não usa APIs, banco de dados, rastreamento ou serviços externos. Este repositório **não contém o código do aplicativo**.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Página inicial em português |
| `series/index.html` | Acompanhamento de séries e episódios |
| `animes/index.html` | Organização de animes |
| `filmes/index.html` | Lista e histórico de filmes |
| `jogos/index.html` | Jogos eletrônicos: recurso em estudo, em breve |
| `styles.css` | Estilos (temas claro e escuro) |
| `assets/trackarc-icon.png` | Ícone oficial do aplicativo |
| `assets/trackarc-favicon.png` | Ícone da aba do navegador |
| `privacidade.html` | Política de Privacidade |
| `termos.html` | Termos de Uso |
| `excluir-conta.html` | Solicitação pública de exclusão por e-mail, sem instalar o app |
| `docs/retencao-e-exclusao.md` | Procedimento manual de atendimento e descarte |
| `assets/tmdb-logo.svg` | Logotipo oficial do TMDB ("Primary short (blue)"), arquivo original sem modificação, obtido em https://www.themoviedb.org/about/logos-attribution |
| `robots.txt` | Diretivas públicas de rastreamento e endereço do sitemap |
| `sitemap.xml` | URLs canônicas das oito páginas públicas |
| `.nojekyll` | Publica os arquivos sem processamento do Jekyll |

## Créditos

Os dados e as imagens de séries, animes e filmes do aplicativo são fornecidos pelo [TMDB](https://www.themoviedb.org).

This product uses the TMDB API but is not endorsed or certified by TMDB.

## SEO 04 — revisão visual

- Home com apresentação mais compacta e cartões ilustrados de categorias; páginas de séries, animes, filmes e jogos com heróis visuais, etapas em cartões e FAQ reorganizada.
- Quatro imagens editoriais originais geradas por IA e otimizadas em WebP (1200 × 800), em `assets/categorias/`: séries (sala com TV), animes (cidade fantástica original), filmes (cinema) e jogos (controle genérico). São ilustrativas, não capturas do app.
- Imagens locais, dimensões explícitas, texto alternativo nas imagens de conteúdo, carregamento sob demanda nas imagens secundárias e sem scripts externos. Preservados metadados, sitemap, acessos e textos legais.
- Incluídas três capturas reais fornecidas pelo responsável pelo aplicativo, em `assets/capturas/descobrir-{series,animes,filmes}.webp`, preservando os arquivos originais (709 × 1536). O recorte exclusivamente visual oculta as barras do sistema. Exibidas nos destaques das páginas correspondentes e na galeria da home, com texto alternativo e atribuição ao catálogo TMDB. A seção Jogos permanece em estudo e indisponível, sem tela simulada.

## SEO 03 — páginas de categoria

- Quatro páginas públicas em português: `/series/`, `/animes/`, `/filmes/` e `/jogos/`; conteúdo específico por intenção de busca, título, descrição, canonical, OG/Twitter e JSON-LD WebPage próprios.
- Navegação entre categorias e home; sitemap com oito URLs. As páginas legais continuam inalteradas.
- Android permanece em teste fechado. Jogos é uma funcionalidade em estudo, indisponível e sem data definida; nenhuma integração de catálogo ou recurso é prometido.
- Capturas da versão Android atual ficam pendentes de seleção/validação. Não foram usadas capturas antigas do design system nem imagens simuladas.
- Após publicação: testar todas as URLs e confirmar oito URLs descobertas no Search Console; solicitar indexação das novas páginas pertinentes. A descoberta não garante indexação.
- Sem alteração no app, backend, cobrança, acesso ao teste ou configuração de deploy. Sem scripts externos ou analytics.

## SEO 01 — 17/12/2026

- Título e descrição da home com foco em acompanhar séries, animes e filmes, preservando o status de teste fechado.
- URLs canônicas próprias nas quatro páginas HTML, metadados Open Graph e Twitter Cards com o ícone oficial (1024 × 1024), e JSON-LD `WebSite` na home para identificação do site como TrackArc.
- Sitemap com as páginas públicas canônicas; sem URLs de teste, subdomínios ou páginas do app. Ao publicar novas páginas indexáveis, atualizar o sitemap e verificar suas URLs canônicas.
- Sem dados artificiais de avaliações ou preços: o markup de resultados enriquecidos `SoftwareApplication` fica para uma etapa posterior, quando houver dados reais e públicos suficientes.
- Depois do merge e do deploy do GitHub Pages, conferir `https://trackarc.com.br/robots.txt` e `https://trackarc.com.br/sitemap.xml`, enviar o sitemap no Search Console e solicitar uma nova indexação da home após testar a URL publicada.
- O layout, os textos legais, o acesso ao teste fechado e o aplicativo não foram alterados. Nenhum script de analytics ou rastreamento foi introduzido.

## Atualização de 16/12/2026

- Home com séries, animes e filmes, faixa "Android em teste fechado na Google Play" (sem link de acesso) e as funções da PROD18.
- Política de Privacidade revisada: alertas de novos episódios (Plus), permissão de notificações, token do aparelho, Expo Push e Firebase, Excel processado no aparelho e compartilhamento por link. Termos incluem filmes.
- Contraste da cor de destaque no tema claro ajustado para 5,52:1.

## Publicação de 14/12/2026

- As páginas públicas de política, termos e exclusão refletem o AAB PROD 17 (anúncios e alertas off; Billing habilitado para testes).
- A exclusão pública usa solicitação por e-mail. O link mailto apenas abre o editor; não envia mensagem nem exclui dados automaticamente.
- Essa página não usa chaves do Supabase, não cria sessão nem exige mudança de redirect/CORS/SMTP. A prévia antiga e o PR #1 continuam separados; não foram mesclados.
- O canal de exclusão é aceito pela política da Google Play: https://support.google.com/googleplay/android-developer/answer/13327111
- Os prazos de descarte são procedimentos manuais: publicar a política não cria jobs. Ver docs/retencao-e-exclusao.md.
- Deploy: GitHub Pages a partir da main; domínio trackarc.com.br e arquivos de identidade visual preservados.

