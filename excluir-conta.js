/*
 * Excluir conta do TrackArc pelo site, sem bibliotecas externas.
 *
 * 1. Titularidade: link por e-mail do Supabase Auth com `create_user: false` (nunca cria conta) e PKCE.
 *    Não há login com Google nesta página: o OAuth criaria uma conta para uma identidade Google que nunca usou o
 *    TrackArc. Contas criadas com o Google usam o link enviado ao Gmail delas.
 * 2. Com o código do link, troca por uma sessão (POST /auth/v1/token?grant_type=pkce). O token fica SÓ em memória.
 * 3. Exclusão: POST na Edge Function `delete-account` com `{"confirm":"delete-account"}`. A conta é sempre a da
 *    sessão. Só afirma a exclusão com confirmação: resposta `deleted`/`already_deleted`, ou, depois de falha, o Auth
 *    responder `user_not_found` para o token (exclusão concluída e resposta perdida).
 */
(function () {
  'use strict';

  var config = window.TRACKARC_DELETE_CONFIG;
  var $ = function (id) { return document.getElementById(id); };
  // Projeto Supabase de desenvolvimento. A versão da loja usa outro projeto (PROD): uma configuração de produção que
  // aponte para o DEV excluiria contas do lugar errado, então a página se recusa a funcionar.
  var DEV_SUPABASE_REF = 'lsfehgvbwihrqsnehuad';
  if (!config || !config.supabaseUrl || !config.publishableKey) {
    say($('verify-msg'), 'error', 'Página sem configuração. Peça a exclusão pelo e-mail de contato.');
    $('email-send').disabled = true;
    return;
  }
  if (config.environment === 'production' && config.supabaseUrl.indexOf(DEV_SUPABASE_REF) !== -1) {
    say($('verify-msg'), 'error', 'Página configurada de forma incorreta. Peça a exclusão pelo e-mail de contato.');
    $('email-send').disabled = true;
    return;
  }

  var AUTH = config.supabaseUrl + '/auth/v1';
  var FUNCTION_URL = config.supabaseUrl + '/functions/v1/delete-account';
  var PAGE_URL = location.origin + location.pathname;
  var VERIFIER_KEY = 'trackarc.deleteAccount.pkce';
  var VERIFIER_MAX_AGE_MS = 60 * 60 * 1000;
  var TIMEOUT_MS = typeof config.timeoutMs === 'number' && config.timeoutMs > 0 ? config.timeoutMs : 20000;
  var session = null; // { token, email } — só em memória

  if (config.environment !== 'production') $('preview').hidden = false;
  if (config.supportEmail) {
    $('support-link').href = 'mailto:' + config.supportEmail;
    $('support-link').textContent = config.supportEmail;
  }

  function say(el, tone, text) {
    el.className = 'delete-message' + (tone ? ' ' + tone : '');
    el.textContent = text || '';
    el.hidden = !text;
  }

  function showStep(step) {
    $('step-verify').hidden = step !== 'verify';
    $('step-delete').hidden = step !== 'delete';
    $('step-done').hidden = step !== 'done';
  }

  function headers(token) {
    var h = { apikey: config.publishableKey, 'Content-Type': 'application/json' };
    if (token) h.Authorization = 'Bearer ' + token;
    return h;
  }

  /*
   * Requisição com um prazo que cobre TUDO: conexão, cabeçalhos e leitura do corpo. Se a conexão cair ou o prazo
   * acabar em qualquer ponto, inclusive depois dos cabeçalhos, devolve { status: 0 } ("sem resposta conclusiva").
   * A promessa nunca fica pendurada nem é rejeitada.
   */
  function request(url, options) {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, TIMEOUT_MS);
    options.signal = controller.signal;
    return fetch(url, options)
      .then(function (res) {
        return res.text().then(function (text) {
          var body = null;
          try { body = text ? JSON.parse(text) : null; } catch (e) { body = null; }
          return { status: res.status, body: body };
        });
      })
      .catch(function () { return { status: 0, body: null }; })
      .then(function (result) {
        clearTimeout(timer);
        return result;
      });
  }

  // --- PKCE -------------------------------------------------------------------------------------------------------
  function base64url(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function newVerifier() {
    var bytes = new Uint8Array(48);
    crypto.getRandomValues(bytes);
    return base64url(bytes);
  }

  function challengeOf(verifier) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)).then(function (hash) {
      return base64url(new Uint8Array(hash));
    });
  }

  function saveVerifier(verifier) {
    try { localStorage.setItem(VERIFIER_KEY, JSON.stringify({ v: verifier, t: Date.now() })); } catch (e) { /* sem armazenamento */ }
  }

  function takeVerifier() {
    try {
      var raw = JSON.parse(localStorage.getItem(VERIFIER_KEY) || 'null');
      localStorage.removeItem(VERIFIER_KEY);
      if (raw && typeof raw.v === 'string' && Date.now() - raw.t < VERIFIER_MAX_AGE_MS) return raw.v;
    } catch (e) { /* ilegível */ }
    return null;
  }

  // --- Etapa 1: link por e-mail ------------------------------------------------------------------------------------
  $('email-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var email = $('email').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      say($('verify-msg'), 'error', 'Digite um e-mail válido.');
      return;
    }
    var button = $('email-send');
    button.disabled = true;
    var verifier = newVerifier();
    saveVerifier(verifier);
    challengeOf(verifier).then(function (challenge) {
      return request(AUTH + '/otp?redirect_to=' + encodeURIComponent(PAGE_URL), {
        method: 'POST',
        headers: headers(null),
        // create_user: false — nunca cria conta, inclusive para um e-mail que nunca usou o TrackArc.
        body: JSON.stringify({ email: email, create_user: false, code_challenge: challenge, code_challenge_method: 's256' }),
      });
    }).then(function (res) {
      if (res.status === 429) {
        say($('verify-msg'), 'warn', 'O envio de e-mails está temporariamente limitado. Aguarde e tente novamente mais tarde.');
      } else if (res.status === 0) {
        say($('verify-msg'), 'error', 'Sem conexão com o servidor. Tente de novo.');
      } else {
        // Mesma mensagem exista ou não a conta (não revela quem tem conta).
        say($('verify-msg'), '', 'Se houver uma conta com esse e-mail, enviamos um link. Abra-o neste navegador. O link vale por pouco tempo e só uma vez.');
      }
    }).catch(function () {
      say($('verify-msg'), 'error', 'Este navegador não permite a confirmação segura. Use um navegador atualizado ou peça a exclusão por e-mail.');
    }).then(function () {
      setTimeout(function () { button.disabled = false; }, 60000);
    });
  });

  // --- Volta do link ------------------------------------------------------------------------------------------------
  function readReturn() {
    var params = new URLSearchParams(location.search);
    var hash = new URLSearchParams(location.hash.replace(/^#/, ''));
    var code = params.get('code');
    var errorCode = params.get('error_code') || hash.get('error_code') || params.get('error') || hash.get('error');
    if (code || errorCode) history.replaceState(null, '', PAGE_URL);
    if (errorCode) {
      var expired = errorCode === 'otp_expired' || errorCode === 'flow_state_expired';
      say($('verify-msg'), 'error', expired ? 'O link expirou ou já foi usado. Peça um novo link abaixo.' : 'Não foi possível confirmar o acesso. Peça um novo link abaixo.');
      return Promise.resolve();
    }
    if (!code) return Promise.resolve();
    var verifier = takeVerifier();
    if (!verifier) {
      say($('verify-msg'), 'error', 'Abra o link no mesmo navegador em que você pediu, ou peça um novo link abaixo.');
      return Promise.resolve();
    }
    say($('verify-msg'), '', 'Confirmando o acesso…');
    return request(AUTH + '/token?grant_type=pkce', {
      method: 'POST',
      headers: headers(null),
      body: JSON.stringify({ auth_code: code, code_verifier: verifier }),
    }).then(function (res) {
      if (res.status === 200 && res.body && res.body.access_token) {
        session = { token: res.body.access_token, email: (res.body.user && res.body.user.email) || '' };
        say($('verify-msg'), '', '');
        $('account-email').textContent = session.email || '(conta sem e-mail)';
        showStep('delete');
      } else if (res.status === 0) {
        say($('verify-msg'), 'error', 'Sem conexão com o servidor. Peça um novo link quando a conexão voltar.');
      } else {
        say($('verify-msg'), 'error', 'O link expirou, já foi usado ou foi aberto em outro navegador. Peça um novo link abaixo.');
      }
    });
  }

  // --- Etapa 2: exclusão -------------------------------------------------------------------------------------------
  $('ack').addEventListener('change', function () { $('delete').disabled = !$('ack').checked; });

  $('switch').addEventListener('click', function () {
    var token = session && session.token;
    session = null;
    $('ack').checked = false;
    $('delete').disabled = true;
    say($('delete-msg'), '', '');
    showStep('verify');
    if (token) request(AUTH + '/logout?scope=local', { method: 'POST', headers: headers(token) });
  });

  function accountGone(token) {
    return request(AUTH + '/user', { method: 'GET', headers: headers(token) }).then(function (res) {
      return res.status === 403 && !!res.body && res.body.error_code === 'user_not_found';
    });
  }

  function done() {
    session = null;
    showStep('done');
  }

  $('delete').addEventListener('click', function () {
    if (!session) { showStep('verify'); return; }
    if (!window.confirm('Excluir a conta definitivamente? Isso não pode ser desfeito.')) return;
    var token = session.token;
    var button = $('delete');
    button.disabled = true;
    button.textContent = 'Excluindo…';
    say($('delete-msg'), '', '');
    request(FUNCTION_URL, {
      method: 'POST',
      headers: headers(token),
      body: JSON.stringify({ confirm: 'delete-account' }), // nenhuma conta-alvo: é sempre a da sessão
    }).then(function (res) {
      var status = res.body && res.body.status;
      if (res.status === 200 && (status === 'deleted' || status === 'already_deleted')) return true;
      // Sem resposta conclusiva (conexão caiu, inclusive depois dos cabeçalhos; prazo; 401; 5xx; 200 sem corpo
      // válido): pergunta ao Auth se a conta ainda existe.
      if (res.status === 0 || res.status === 401 || res.status >= 500 || res.status === 200) {
        return accountGone(token).then(function (gone) { return gone || res; });
      }
      return res;
    }).then(function (result) {
      if (result === true) { done(); return; }
      if (result.status === 401) {
        say($('delete-msg'), 'error', 'A confirmação expirou. Use "Usar outra conta" e peça um novo link.');
      } else if (result.status === 0 || result.status >= 500 || result.status === 200) {
        say($('delete-msg'), 'warn', 'Não foi possível confirmar a exclusão. Verifique a conexão e tente de novo; repetir é seguro.');
      } else {
        say($('delete-msg'), 'error', 'O pedido foi recusado. Atualize a página e tente de novo.');
      }
    }).catch(function () {
      say($('delete-msg'), 'warn', 'Não foi possível confirmar a exclusão. Verifique a conexão e tente de novo; repetir é seguro.');
    }).then(function () {
      // Nunca fica em "Excluindo…": ou a tela de concluída, ou o botão volta para repetir.
      if (!$('step-done').hidden) return;
      button.textContent = 'Tentar de novo';
      button.disabled = !$('ack').checked;
    });
  });

  showStep('verify');
  readReturn();
})();
