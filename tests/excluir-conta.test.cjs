// Prova local da página excluir-conta.html em Chromium headless: Auth e função simulados (page.route e fetch
// falso só para a função). Nada sai para a rede.
// Uso: node tests/excluir-conta.test.cjs   (precisa do pacote `playwright` com o Chromium instalado;
//      PLAYWRIGHT_MODULE=/caminho/para/playwright se ele não estiver no NODE_PATH)
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.argv[2] || path.join(__dirname, '..');
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  const type = p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'application/octet-stream';
  res.writeHead(200, { 'content-type': type + '; charset=utf-8' }); fs.createReadStream(p).pipe(res);
}).listen(8765);
const PAGE = 'http://localhost:8765/excluir-conta.html';
let pass = 0; const fail = (m) => { console.log('FALHOU: ' + m); process.exitCode = 1; };
const ok = (c, m) => (c ? (pass++, console.log('PASS ' + m)) : fail(m));

(async () => {
  const browser = await chromium.launch();
  async function scenario(name, handlers, steps, opts = {}) {
    const ctx = await browser.newContext(); const page = await ctx.newPage();
    if (opts.initScript) await page.addInitScript(opts.initScript);
    if (opts.timeoutMs || opts.environment) {
      await page.route('**/excluir-conta.config.js', async (route) => {
        let body = fs.readFileSync(path.join(ROOT, 'excluir-conta.config.js'), 'utf8');
        if (opts.timeoutMs) body = body.replace(/timeoutMs: \d+/, 'timeoutMs: ' + opts.timeoutMs);
        if (opts.environment) body = body.replace(/environment: '[a-z]+'/, "environment: '" + opts.environment + "'");
        await route.fulfill({ contentType: 'text/javascript', body });
      });
    }
    const calls = []; const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.route('https://lsfehgvbwihrqsnehuad.supabase.co/**', async (route) => {
      const r = route.request(); const u = new URL(r.url());
      const call = { path: u.pathname, query: u.search, method: r.method(), headers: r.headers(), body: r.postData() };
      calls.push(call);
      const h = handlers[u.pathname]; const out = h ? h(call, calls) : { status: 500, body: {} };
      if (out === 'abort') return route.abort();
      await route.fulfill({ status: out.status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(out.body) });
    });
    page.on('dialog', (d) => d.accept());
    await steps(page, calls);
    ok(errors.filter((e) => !/Failed to load resource/.test(e)).length === 0, `${name}: sem erros no console (${errors.join(' | ').slice(0, 200)})`);
    await ctx.close();
  }
  const text = (page) => page.evaluate(() => document.body.innerText);
  const exchange = { '/auth/v1/token': () => ({ status: 200, body: { access_token: 'tok-a', user: { email: 'a@exemplo.test' } } }) };

  // 1. Pedido do link: create_user false, PKCE, redirect exato; mesma mensagem para e-mail sem conta (422).
  await scenario('link', { '/auth/v1/otp': () => ({ status: 422, body: { error_code: 'otp_disabled' } }) }, async (page, calls) => {
    await page.goto(PAGE);
    ok(await page.isVisible('#preview'), 'aviso de prévia DEV visível');
    await page.fill('#email', 'google-nunca-usou@gmail.com'); await page.click('#email-send');
    await page.waitForSelector('#verify-msg:not([hidden])');
    const body = JSON.parse(calls[0].body);
    ok(calls[0].path === '/auth/v1/otp' && body.create_user === false && body.code_challenge_method === 's256' && body.code_challenge.length >= 43, 'OTP com create_user:false e PKCE');
    ok(new URLSearchParams(calls[0].query).get('redirect_to') === PAGE, 'redirect_to é a URL exata da página');
    ok(Object.keys(body).sort().join() === 'code_challenge,code_challenge_method,create_user,email', 'corpo sem outros campos');
    ok((await text(page)).includes('Se houver uma conta com esse e-mail'), 'mensagem neutra para e-mail sem conta (nada criado)');
    ok(calls.every((c) => !c.path.includes('/authorize')), 'nenhum OAuth (nenhuma conta criada pela página)');
    ok(!(await page.$('#google')), 'sem botão do Google');
    const stored = await page.evaluate(() => localStorage.getItem('trackarc.deleteAccount.pkce'));
    ok(!!stored, 'verificador PKCE guardado para a volta do link');
  });

  // 2. Volta do link + exclusão confirmada.
  await scenario('exclusao', { ...exchange, '/functions/v1/delete-account': () => ({ status: 200, body: { status: 'deleted' } }) }, async (page, calls) => {
    await page.goto(PAGE);
    await page.evaluate(() => localStorage.setItem('trackarc.deleteAccount.pkce', JSON.stringify({ v: 'verificador-de-teste', t: Date.now() })));
    await page.goto(PAGE + '?code=codigo-1');
    await page.waitForSelector('#step-delete:not([hidden])');
    ok(JSON.parse(calls[0].body).code_verifier === 'verificador-de-teste' && calls[0].query === '?grant_type=pkce', 'troca do código com o verificador');
    ok(page.url() === PAGE, 'código removido da barra de endereço');
    ok((await page.textContent('#account-email')) === 'a@exemplo.test', 'mostra o e-mail da conta');
    ok(await page.isDisabled('#delete'), 'excluir bloqueado sem a ciência');
    ok(await page.evaluate(() => Object.keys(localStorage).length === 0), 'nada da sessão no localStorage');
    await page.check('#ack'); await page.click('#delete');
    await page.waitForSelector('#step-done:not([hidden])');
    const del = calls.find((c) => c.path === '/functions/v1/delete-account');
    ok(del.headers.authorization === 'Bearer tok-a' && JSON.parse(del.body).confirm === 'delete-account' && Object.keys(JSON.parse(del.body)).length === 1, 'função chamada com o token e só a confirmação');
  });

  // 3. Resposta perdida depois da exclusão: user_not_found confirma.
  await scenario('resposta-perdida', { ...exchange, '/functions/v1/delete-account': () => 'abort', '/auth/v1/user': () => ({ status: 403, body: { error_code: 'user_not_found' } }) }, async (page) => {
    await page.goto(PAGE); await page.evaluate(() => localStorage.setItem('trackarc.deleteAccount.pkce', JSON.stringify({ v: 'v', t: Date.now() })));
    await page.goto(PAGE + '?code=c'); await page.waitForSelector('#step-delete:not([hidden])');
    await page.check('#ack'); await page.click('#delete');
    await page.waitForSelector('#step-done:not([hidden])');
    ok(true, 'falha de rede + user_not_found → excluída');
  });

  // 4. Falha antes da exclusão (conta existe): não afirma; repetir funciona.
  let n = 0;
  await scenario('falha-transitoria', { ...exchange, '/functions/v1/delete-account': () => (++n === 1 ? { status: 503, body: { error: { code: 'auth_unavailable' } } } : { status: 200, body: { status: 'deleted' } }), '/auth/v1/user': () => ({ status: 200, body: { id: 'x' } }) }, async (page) => {
    await page.goto(PAGE); await page.evaluate(() => localStorage.setItem('trackarc.deleteAccount.pkce', JSON.stringify({ v: 'v', t: Date.now() })));
    await page.goto(PAGE + '?code=c'); await page.waitForSelector('#step-delete:not([hidden])');
    await page.check('#ack'); await page.click('#delete');
    await page.waitForSelector('#delete-msg:not([hidden])');
    ok((await text(page)).includes('repetir é seguro') && await page.isHidden('#step-done'), '503: aviso, sem afirmar exclusão');
    await page.click('#delete'); await page.waitForSelector('#step-done:not([hidden])');
    ok(n === 2, 'repetição concluiu');
  });

  // 5. Link expirado/usado e link aberto em outro navegador.
  await scenario('link-expirado', {}, async (page) => {
    await page.goto(PAGE + '?error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired');
    ok((await text(page)).includes('O link expirou ou já foi usado'), 'otp_expired: mensagem e pedido de novo link');
    ok(page.url() === PAGE, 'erro removido da barra de endereço');
  });
  await scenario('outro-navegador', exchange, async (page, calls) => {
    await page.goto(PAGE + '?code=c');
    ok((await text(page)).includes('mesmo navegador') && calls.length === 0, 'sem verificador: não troca o código e orienta');
  });
  await scenario('link-reutilizado', { '/auth/v1/token': () => ({ status: 404, body: { error_code: 'flow_state_not_found' } }) }, async (page) => {
    await page.goto(PAGE); await page.evaluate(() => localStorage.setItem('trackarc.deleteAccount.pkce', JSON.stringify({ v: 'v', t: Date.now() })));
    await page.goto(PAGE + '?code=usado');
    await page.waitForSelector('#verify-msg:not([hidden])');
    ok((await text(page)).includes('Peça um novo link') && await page.isHidden('#step-delete'), 'código já usado: não entra');
  });

  // 8. A conexão cai DEPOIS dos cabeçalhos da função (corpo interrompido). O fetch falso entrega status 200 e um corpo
  //    que falha ou nunca termina; o resto (Auth) passa pelo page.route.
  const brokenBody = (mode) => `(() => {
    const real = window.fetch;
    window.fetch = (url, init) => {
      if (!String(url).includes('/functions/v1/delete-account')) return real(url, init);
      window.__deleteCalls = (window.__deleteCalls || 0) + 1;
      const body = new ReadableStream({
        start(c) {
          c.enqueue(new TextEncoder().encode('{"sta'));
          if ('${mode}' === 'error') setTimeout(() => c.error(new TypeError('network error')), 20);
          init && init.signal && init.signal.addEventListener('abort', () => { try { c.error(new DOMException('aborted', 'AbortError')); } catch (e) {} });
        },
      });
      return Promise.resolve(new Response(body, { status: 200, headers: { 'content-type': 'application/json' } }));
    };
  })();`;
  const toDelete = async (page) => {
    await page.goto(PAGE); await page.evaluate(() => localStorage.setItem('trackarc.deleteAccount.pkce', JSON.stringify({ v: 'v', t: Date.now() })));
    await page.goto(PAGE + '?code=c'); await page.waitForSelector('#step-delete:not([hidden])');
    await page.check('#ack'); await page.click('#delete');
  };

  await scenario('corpo-interrompido-excluida', { ...exchange, '/auth/v1/user': () => ({ status: 403, body: { error_code: 'user_not_found' } }) }, async (page, calls) => {
    await toDelete(page);
    await page.waitForSelector('#step-done:not([hidden])', { timeout: 5000 });
    ok(calls.some((c) => c.path === '/auth/v1/user'), 'corpo interrompido: consultou o Auth');
    ok(true, 'corpo interrompido + user_not_found → "Conta excluída"');
  }, { initScript: brokenBody('error') });

  await scenario('corpo-interrompido-conta-existe', { ...exchange, '/auth/v1/user': () => ({ status: 200, body: { id: 'x' } }) }, async (page) => {
    await toDelete(page);
    await page.waitForSelector('#delete-msg:not([hidden])', { timeout: 5000 });
    ok((await page.textContent('#delete')) === 'Tentar de novo' && !(await page.isDisabled('#delete')), 'corpo interrompido + conta existe: sai de "Excluindo…" e libera repetir');
    ok((await text(page)).includes('repetir é seguro') && await page.isHidden('#step-done'), 'corpo interrompido + conta existe: aviso, sem afirmar exclusão');
  }, { initScript: brokenBody('error') });

  await scenario('corpo-nunca-termina', { ...exchange, '/auth/v1/user': () => ({ status: 200, body: { id: 'x' } }) }, async (page) => {
    const started = Date.now();
    await toDelete(page);
    await page.waitForSelector('#delete-msg:not([hidden])', { timeout: 5000 });
    ok(Date.now() - started < 5000, 'corpo que nunca termina: o prazo (300 ms na prova) cobre a leitura do corpo');
    ok((await page.textContent('#delete')) === 'Tentar de novo', 'corpo que nunca termina: sai de "Excluindo…"');
    ok(await page.evaluate(() => window.__deleteCalls) === 1, 'uma única chamada à função');
  }, { initScript: brokenBody('hang'), timeoutMs: 300 });

  // 9. Trava: configuração de produção apontando para o Supabase DEV não funciona (nenhuma chamada sai).
  await scenario('producao-com-dev', {}, async (page, calls) => {
    await page.goto(PAGE);
    ok((await text(page)).includes('Página configurada de forma incorreta') && await page.isDisabled('#email-send'), 'produção + DEV: página travada');
    ok(await page.isHidden('#preview'), 'produção: sem aviso de prévia');
    await page.goto(PAGE + '?code=c');
    ok(calls.length === 0, 'produção + DEV: nenhuma chamada ao Supabase');
  }, { environment: 'production' });

  // 10. Links da página nas três páginas do site, no rodapé e nos textos.
  await scenario('links', {}, async (page) => {
    for (const [file, anchors] of [['index.html', ['excluir-conta.html']], ['privacidade.html', ['excluir-conta.html']], ['termos.html', ['excluir-conta.html', 'privacidade.html#exclusao']]]) {
      await page.goto('http://localhost:8765/' + file);
      const hrefs = await page.$$eval('a', (as) => as.map((a) => a.getAttribute('href')));
      for (const anchor of anchors) ok(hrefs.includes(anchor), `${file}: link para ${anchor}`);
      const footer = await page.$$eval('footer a', (as) => as.map((a) => a.getAttribute('href')));
      ok(footer.includes('excluir-conta.html'), `${file}: rodapé com "Excluir conta"`);
    }
    await page.goto('http://localhost:8765/privacidade.html');
    ok(!!(await page.$('#exclusao')), 'privacidade.html: seção #exclusao');
    await page.goto('http://localhost:8765/termos.html');
    ok(!!(await page.$('#encerramento')), 'termos.html: seção #encerramento');
    await page.goto(PAGE);
    const support = await page.getAttribute('#support-link', 'href');
    ok(support === 'mailto:contato.seriesanime@gmail.com', 'excluir-conta.html: e-mail de suporte real');
    for (const target of ['privacidade.html', 'termos.html', 'index.html', 'excluir-conta.html']) {
      const res = await page.goto('http://localhost:8765/' + target);
      ok(res && res.status() === 200, `link interno responde: ${target}`);
    }
  });

  await browser.close(); server.close();
  console.log(`${pass} verificações`);
})().catch((e) => { console.error(e); process.exit(1); });
