# TrackArc — página pública

Página estática de apresentação do **TrackArc**, um aplicativo para descobrir, organizar e acompanhar séries, animes e filmes.

- **Status:** Android em teste fechado na Google Play, para participantes autorizados.
- **Plataforma inicial:** Android, com versão para iOS planejada.
- **Lançamento público:** pendente. Esta página não publica link de acesso ao teste fechado.

A página usa somente HTML e CSS estáticos, publicados pelo GitHub Pages. Não usa APIs, banco de dados, rastreamento ou serviços externos. Este repositório **não contém o código do aplicativo**.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Página em português |
| `styles.css` | Estilos (temas claro e escuro) |
| `assets/trackarc-icon.png` | Ícone oficial do aplicativo |
| `assets/trackarc-favicon.png` | Ícone da aba do navegador |
| `privacidade.html` | Política de Privacidade |
| `termos.html` | Termos de Uso |
| `excluir-conta.html` | Solicitação pública de exclusão por e-mail, sem instalar o app |
| `docs/retencao-e-exclusao.md` | Procedimento manual de atendimento e descarte |
| `assets/tmdb-logo.svg` | Logotipo oficial do TMDB ("Primary short (blue)"), arquivo original sem modificação, obtido em https://www.themoviedb.org/about/logos-attribution |
| `.nojekyll` | Publica os arquivos sem processamento do Jekyll |

## Créditos

Os dados e as imagens de séries, animes e filmes do aplicativo são fornecidos pelo [TMDB](https://www.themoviedb.org).

This product uses the TMDB API but is not endorsed or certified by TMDB.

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

