/*
 * Configuração da página excluir-conta.html. Só valores PÚBLICOS (URL do projeto e chave publicável).
 * Nenhuma chave administrativa no site.
 *
 * PRÉVIA: aponta para o projeto de desenvolvimento (DEV). Antes do lançamento, trocar pelo projeto de produção,
 * atualizar o connect-src do Content-Security-Policy em excluir-conta.html e mudar `environment` para 'production'.
 */
window.TRACKARC_DELETE_CONFIG = Object.freeze({
  environment: 'dev',
  supabaseUrl: 'https://lsfehgvbwihrqsnehuad.supabase.co',
  publishableKey: 'sb_publishable_pZZawZG4ckwyU5IBlDSiwA__NGrlpAD',
  supportEmail: 'contato.seriesanime@gmail.com',
  // Prazo de cada requisição, do envio até o fim da leitura da resposta.
  timeoutMs: 20000,
});
