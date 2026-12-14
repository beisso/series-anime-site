# TrackArc — página pública

Página estática de apresentação do **TrackArc**, um aplicativo para descobrir, organizar e acompanhar séries e animes.

- **Status:** em desenvolvimento.
- **Plataforma inicial:** Android, com versão para iOS planejada.
- **Download:** ainda não disponível.

A página usa HTML e CSS estáticos, publicados pelo GitHub Pages, sem rastreamento. A única exceção é `excluir-conta.html`: ela chama o Supabase Auth e a Edge Function `delete-account` do app (só com a chave **publicável**) para excluir a conta de quem confirmar o e-mail. Este repositório **não contém o código do aplicativo**.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Página em português |
| `styles.css` | Estilos (temas claro e escuro) |
| `assets/trackarc-icon.png` | Ícone oficial do aplicativo |
| `assets/trackarc-favicon.png` | Ícone da aba do navegador |
| `privacidade.html` | Política de Privacidade |
| `termos.html` | Termos de Uso |
| `assets/tmdb-logo.svg` | Logotipo oficial do TMDB ("Primary short (blue)"), arquivo original sem modificação, obtido em https://www.themoviedb.org/about/logos-attribution |
| `excluir-conta.html` | Exclusão de conta sem o app (link por e-mail, sem criar conta) |
| `excluir-conta.js` | Lógica da página, sem bibliotecas externas |
| `tests/excluir-conta.test.cjs` | Prova da página em Chromium headless, com Auth e função simulados (`node tests/excluir-conta.test.cjs`, precisa do `playwright`) |
| `excluir-conta.config.js` | URL do projeto e chave publicável. **Hoje: prévia ligada ao DEV** |
| `.nojekyll` | Publica os arquivos sem processamento do Jekyll |

## Créditos

Os dados e as imagens de séries e animes do aplicativo serão fornecidos pelo [TMDB](https://www.themoviedb.org).

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Exclusão de conta: antes de publicar

1. Supabase › Authentication › URL Configuration › Redirect URLs: incluir a URL **exata** da página
   (`https://beisso.github.io/series-anime-site/excluir-conta.html`, e a da prévia, se for outra).
2. SMTP próprio configurado (o padrão do Supabase só envia para membros da equipe do projeto).
3. Edge Function `delete-account` publicada; outra origem além de `https://beisso.github.io` precisa do secret
   `DELETE_ACCOUNT_ALLOWED_ORIGINS`.
4. Retenções confirmadas no texto (comentários `RETENÇÃO` em `excluir-conta.html` e `privacidade.html`).
5. Para produção: trocar `excluir-conta.config.js` e o `connect-src` do CSP em `excluir-conta.html`.
