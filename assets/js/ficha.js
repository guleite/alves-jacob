/* Ficha do caso: popup que qualifica o contato e abre o WhatsApp.
   À esquerda, um documento com campos numerados que se preenchem a cada resposta;
   à direita, a pergunta da vez. No fim, data, selo e mensagem pronta. */
(() => {
  'use strict';
  const AJ = (window.AJ = window.AJ || {});

  // ---- configurar antes de publicar ----
  const AJ_WHATSAPP = '5521983708551';   // número do escritório (site atual)
  const AJ_LEAD_ENDPOINT = '';           // opcional: URL que recebe o lead em JSON (CRM / planilha)

  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const L = () => (AJ.lang === 'en' ? 'en' : 'pt');

  const TXT = {
    pt: {
      passo: (a, b) => `Pergunta ${a} de ${b}`,
      voltar: 'Voltar',
      contatoTit: 'Para quem o advogado responde?',
      nome: 'Nome completo',
      whats: 'WhatsApp com código do país',
      resumo: 'Em uma frase, o que aconteceu? (opcional)',
      resumoPh: 'Ex.: meu visto vence em março e preciso renovar',
      lgpd: 'Seus dados vão direto para o WhatsApp do escritório e servem só para responder ao seu contato. <a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a>.',
      enviar: 'Assinar e enviar pelo WhatsApp',
      erroNome: 'Escreva seu nome para o advogado saber com quem fala.',
      erroWhats: 'Confira o número: use o código do país, como +55 ou +351.',
      fimTit: 'Ficha assinada.',
      fimTxt: 'O WhatsApp abriu em outra aba com a mensagem pronta. É só enviar.',
      fimBtn: 'Abrir o WhatsApp de novo',
      fechar: 'Fechar',
      msgAbre: 'Olá! Preenchi a ficha do caso no site da Alves Jacob.',
      data: 'Data',
    },
    en: {
      passo: (a, b) => `Question ${a} of ${b}`,
      voltar: 'Back',
      contatoTit: 'Who should the lawyer reply to?',
      nome: 'Full name',
      whats: 'WhatsApp with country code',
      resumo: 'In one sentence, what happened? (optional)',
      resumoPh: 'E.g. my visa expires in March and I need to renew it',
      lgpd: 'Your details go straight to the firm’s WhatsApp and are used only to reply to you. <a href="privacidade.html" target="_blank" rel="noopener">Privacy policy</a>.',
      enviar: 'Sign and send on WhatsApp',
      erroNome: 'Add your name so the lawyer knows who they are talking to.',
      erroWhats: 'Check the number: include the country code, such as +44 or +1.',
      fimTit: 'Form signed.',
      fimTxt: 'WhatsApp opened in another tab with the message ready. Just press send.',
      fimBtn: 'Open WhatsApp again',
      fechar: 'Close',
      msgAbre: 'Hello! I filled in the case form on the Alves Jacob website.',
      data: 'Date',
    },
  };

  // perguntas de escolha (auto-avançam)
  const ESCOLHAS = [
    {
      id: 'idioma', rot: { pt: 'Idioma de atendimento', en: 'Preferred language' },
      q: { pt: 'Em que idioma prefere ser atendido?', en: 'Which language would you like us to use?' },
      ops: [
        { v: 'pt', pt: 'Português', en: 'Português' },
        { v: 'en', pt: 'English', en: 'English' },
        { v: 'es', pt: 'Español', en: 'Español' },
        { v: 'fr', pt: 'Français', en: 'Français' },
      ],
    },
    {
      id: 'onde', rot: { pt: 'Onde você está', en: 'Where you are' },
      q: { pt: 'Onde você está hoje?', en: 'Where are you right now?' },
      ops: [
        { v: 'br', pt: 'No Brasil', en: 'In Brazil' },
        { v: 'pt', pt: 'Em Portugal', en: 'In Portugal' },
        { v: 'ext', pt: 'Em outro país', en: 'In another country' },
      ],
    },
    {
      id: 'assunto', rot: { pt: 'Assunto', en: 'Matter' },
      q: { pt: 'Sobre o que é o caso?', en: 'What is the case about?' },
      ops: [
        { v: 'morar', pt: 'Morar no Brasil: vistos e documentos', en: 'Moving to Brazil: visas and documents' },
        { v: 'empresa', pt: 'Empresa ou investimento', en: 'A company or an investment' },
        { v: 'imovel', pt: 'Compra, venda ou aluguel de imóvel', en: 'Buying, selling or renting property' },
        { v: 'familia', pt: 'Família ou herança', en: 'Family or inheritance' },
        { v: 'disputa', pt: 'Disputa, cobrança ou defesa criminal', en: 'A dispute, a debt or criminal defence' },
        { v: 'portugal', pt: 'Portugal, Estados Unidos ou Reino Unido', en: 'Portugal, the US or the UK' },
        { v: 'escritorio', pt: 'Sou de um escritório do exterior', en: 'I work at a law firm abroad' },
        { v: 'outro', pt: 'Outro assunto', en: 'Something else' },
      ],
    },
    {
      id: 'local', rot: { pt: 'Local do caso', en: 'Where the case is' },
      q: { pt: 'Onde o caso acontece?', en: 'Where is the case based?' },
      ops: [
        { v: 'rj', pt: 'Rio de Janeiro', en: 'Rio de Janeiro' },
        { v: 'sp', pt: 'São Paulo', en: 'São Paulo' },
        { v: 'br', pt: 'Outra cidade do Brasil', en: 'Elsewhere in Brazil' },
        { v: 'pt', pt: 'Portugal', en: 'Portugal' },
        { v: 'nd', pt: 'Ainda não sei', en: 'Not sure yet' },
      ],
    },
    {
      id: 'prazo', rot: { pt: 'Prazo', en: 'Timing' },
      q: { pt: 'Existe algum prazo?', en: 'Is there a deadline?' },
      ops: [
        { v: 'urgente', pt: 'Sim, tenho um prazo correndo', en: 'Yes, a deadline is running' },
        { v: 'semanas', pt: 'Preciso resolver nas próximas semanas', en: 'I need this sorted in the coming weeks' },
        { v: 'planejando', pt: 'Estou me planejando', en: "I'm planning ahead" },
      ],
    },
  ];
  // campos de texto do último passo + data da assinatura
  const TEXTOS = [
    { id: 'nome', rot: { pt: 'Nome', en: 'Name' } },
    { id: 'whats', rot: { pt: 'WhatsApp', en: 'WhatsApp' } },
    { id: 'resumo', rot: { pt: 'Resumo', en: 'Summary' } },
    { id: 'data', rot: { pt: 'Data', en: 'Date' } },
  ];
  const CAMPOS = [...ESCOLHAS, ...TEXTOS];
  const TOTAL = ESCOLHAS.length + 1; // perguntas + passo de contato

  const ficha = $('#ficha');
  if (!ficha) return;
  const folha = $('.ficha-folha', ficha);
  const lista = $('.ficha-campos', ficha);
  const painel = $('.ficha-pergunta', ficha);

  const R = {};          // respostas: id -> valor (v para escolhas, texto para os demais)
  let passo = 0;         // 0..ESCOLHAS.length (último = contato)
  let assinada = false;
  let ultimoGatilho = null;
  let linkWA = '';

  /* ---------- documento: campos numerados ---------- */
  function montarCampos() {
    lista.innerHTML = CAMPOS.map((c, i) => `
      <li data-campo="${c.id}">
        <span class="n">${i + 1}</span>
        <span class="r">${c.rot[L()]}</span>
        <span class="v"></span>
      </li>`).join('');
    lista.querySelectorAll('li').forEach((li, i) => {
      li.addEventListener('click', () => {
        if (assinada || !li.classList.contains('is-feito')) return;
        const idx = i < ESCOLHAS.length ? i : ESCOLHAS.length;
        irPasso(idx);
      });
    });
  }

  function rotuloValor(id) {
    const e = ESCOLHAS.find((x) => x.id === id);
    if (e) {
      const op = e.ops.find((o) => o.v === R[id]);
      return op ? op[L()] : '';
    }
    return R[id] || '';
  }

  function escreverValor(id, animar) {
    const li = lista.querySelector(`[data-campo="${id}"]`);
    if (!li) return;
    const alvo = rotuloValor(id);
    const v = $('.v', li);
    li.classList.toggle('is-feito', !!alvo);
    if (!animar || reduz) { v.textContent = alvo; return; }
    clearInterval(v._t);
    let i = 0;
    v.textContent = '';
    v._t = setInterval(() => {
      i += 2;
      v.textContent = alvo.slice(0, i);
      if (i >= alvo.length) clearInterval(v._t);
    }, 16);
  }

  function marcarAtual() {
    lista.querySelectorAll('li').forEach((li) => li.classList.remove('is-atual'));
    if (assinada) return;
    if (passo < ESCOLHAS.length) {
      lista.querySelector(`[data-campo="${ESCOLHAS[passo].id}"]`).classList.add('is-atual');
    } else {
      ['nome', 'whats', 'resumo'].forEach((id) => lista.querySelector(`[data-campo="${id}"]`).classList.add('is-atual'));
    }
  }

  /* ---------- painel: pergunta da vez ---------- */
  function renderizar(focar) {
    const t = TXT[L()];
    marcarAtual();
    if (assinada) return renderFim(focar);
    if (passo < ESCOLHAS.length) {
      const e = ESCOLHAS[passo];
      painel.innerHTML = `
        <div class="fp-anima">
          <p class="fp-passo">${t.passo(passo + 1, TOTAL)}</p>
          <h3 class="fp-tit" id="fp-tit">${e.q[L()]}</h3>
          <div class="fp-ops" role="group" aria-labelledby="fp-tit">
            ${e.ops.map((o) => `<button type="button" class="fp-op" data-v="${o.v}" aria-pressed="${R[e.id] === o.v}">${o[L()]}</button>`).join('')}
          </div>
          ${passo > 0 ? `<button type="button" class="fp-voltar">${t.voltar}</button>` : ''}
        </div>`;
      painel.querySelectorAll('.fp-op').forEach((b) => b.addEventListener('click', () => escolher(e.id, b.dataset.v)));
    } else {
      const whatsPadrao = R.whats || (R.onde === 'br' ? '+55 ' : R.onde === 'pt' ? '+351 ' : '+');
      painel.innerHTML = `
        <form class="fp-anima" novalidate>
          <p class="fp-passo">${t.passo(TOTAL, TOTAL)}</p>
          <h3 class="fp-tit">${t.contatoTit}</h3>
          <div class="fp-form">
            <label>${t.nome}<input name="nome" autocomplete="name" required value="${esc(R.nome || '')}"></label>
            <label>${t.whats}<input name="whats" type="tel" inputmode="tel" autocomplete="tel" required value="${esc(whatsPadrao)}"></label>
            <label>${t.resumo}<textarea name="resumo" rows="2" maxlength="280" placeholder="${t.resumoPh}">${esc(R.resumo || '')}</textarea></label>
            <p class="fp-erro" role="alert"></p>
            <p class="fp-lgpd">${t.lgpd}</p>
            <button type="submit" class="btn fp-enviar">${t.enviar}</button>
          </div>
          <button type="button" class="fp-voltar">${t.voltar}</button>
        </form>`;
      const form = $('form', painel);
      form.querySelectorAll('input, textarea').forEach((inp) => {
        inp.addEventListener('input', () => {
          if (inp.name === 'whats') inp.value = inp.value.replace(/[^\d+()\-\s]/g, '');
          const val = inp.value.trim();
          R[inp.name] = inp.name === 'whats' ? (/\d/.test(val) ? val : '') : val;
          escreverValor(inp.name, false);
          const erro = $('.fp-erro', form);
          if (erro && erro.textContent) erro.textContent = '';
        });
      });
      form.addEventListener('submit', enviar);
    }
    const volta = $('.fp-voltar', painel);
    if (volta) volta.addEventListener('click', () => irPasso(Math.max(0, passo - 1)));
    if (focar) {
      const alvo = $('.fp-op[aria-pressed="true"]', painel) || $('.fp-op, input', painel);
      alvo && alvo.focus({ preventScroll: true });
    }
  }

  function renderFim(focar) {
    const t = TXT[L()];
    painel.innerHTML = `
      <div class="fp-anima fp-fim">
        <h3 class="fp-tit">${t.fimTit}</h3>
        <p>${t.fimTxt}</p>
        <a class="btn" href="${linkWA}" target="_blank" rel="noopener">${t.fimBtn}</a>
        <button type="button" class="fp-voltar" data-fechar>${t.fechar}</button>
      </div>`;
    $('[data-fechar]', painel).addEventListener('click', fechar);
    if (focar) $('.btn', painel).focus({ preventScroll: true });
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  function escolher(id, v) {
    R[id] = v;
    escreverValor(id, true);
    painel.querySelectorAll('.fp-op').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
    // pula perguntas já respondidas (ex.: assunto vindo do botão da área)
    setTimeout(() => {
      let prox = passo + 1;
      while (prox < ESCOLHAS.length && R[ESCOLHAS[prox].id] && ESCOLHAS[prox]._preset) prox++;
      irPasso(prox);
    }, reduz ? 0 : 260);
  }

  function irPasso(i) {
    passo = Math.min(i, ESCOLHAS.length);
    renderizar(true);
  }

  /* ---------- envio ---------- */
  function enviar(e) {
    e.preventDefault();
    const t = TXT[L()];
    const form = e.currentTarget;
    const erro = $('.fp-erro', form);
    const nome = form.nome.value.trim();
    const whats = form.whats.value.trim();
    const digitos = whats.replace(/\D/g, '');
    if (nome.length < 2) { erro.textContent = t.erroNome; form.nome.focus(); return; }
    if (digitos.length < 8 || digitos.length > 15) { erro.textContent = t.erroWhats; form.whats.focus(); return; }
    R.nome = nome; R.whats = whats; R.resumo = form.resumo.value.trim();

    R.data = new Intl.DateTimeFormat(L() === 'en' ? 'en-GB' : 'pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    ['nome', 'whats', 'resumo'].forEach((id) => escreverValor(id, false));
    escreverValor('data', true);

    const linhas = [t.msgAbre, ''];
    CAMPOS.forEach((c, i) => {
      if (c.id === 'data') return;
      const val = rotuloValor(c.id);
      if (val) linhas.push(`${i + 1}. ${c.rot[L()]}: ${val}`);
    });
    linkWA = `https://wa.me/${AJ_WHATSAPP}?text=${encodeURIComponent(linhas.join('\n'))}`;

    // abre no próprio clique (evita bloqueio de pop-up)
    window.open(linkWA, '_blank', 'noopener');

    if (AJ_LEAD_ENDPOINT) {
      try {
        fetch(AJ_LEAD_ENDPOINT, {
          method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ origem: 'site-alves-jacob', idioma_site: L(), ...R }),
        }).catch(() => {});
      } catch (err) {}
    }

    assinada = true;
    ficha.classList.add('is-assinada');
    renderizar(true);
  }

  /* ---------- abrir e fechar ---------- */
  function abrir(preset, gatilho) {
    ultimoGatilho = gatilho || document.activeElement;
    if (assinada) {
      // nova ficha
      Object.keys(R).forEach((k) => delete R[k]);
      assinada = false;
      ficha.classList.remove('is-assinada');
    }
    ESCOLHAS.forEach((e) => { e._preset = false; });
    const assunto = ESCOLHAS.find((e) => e.id === 'assunto');
    if (preset && assunto.ops.some((o) => o.v === preset)) { R.assunto = preset; assunto._preset = true; }
    // linhas da hero: a pessoa já escolheu o idioma da conversa
    const idi = gatilho && gatilho.dataset && gatilho.dataset.idioma;
    const idioma = ESCOLHAS.find((e) => e.id === 'idioma');
    if (idi && idioma.ops.some((o) => o.v === idi)) { R.idioma = idi; idioma._preset = true; }
    montarCampos();
    CAMPOS.forEach((c) => escreverValor(c.id, false));
    passo = ESCOLHAS.findIndex((e) => !R[e.id]);
    if (passo < 0) passo = ESCOLHAS.length;

    ficha.hidden = false;
    document.body.classList.add('ficha-on');
    AJ.pararRolagem && AJ.pararRolagem();
    AJ.atualizarFlutua && AJ.atualizarFlutua();
    renderizar(false);
    requestAnimationFrame(() => {
      ficha.classList.add('is-aberta');
      const alvo = $('.fp-op, input', painel);
      alvo && alvo.focus({ preventScroll: true });
    });
  }

  function fechar() {
    ficha.classList.remove('is-aberta');
    document.body.classList.remove('ficha-on');
    AJ.voltarRolagem && AJ.voltarRolagem();
    setTimeout(() => {
      ficha.hidden = true;
      AJ.atualizarFlutua && AJ.atualizarFlutua();
      if (ultimoGatilho && ultimoGatilho.focus) ultimoGatilho.focus({ preventScroll: true });
    }, reduz ? 0 : 380);
  }

  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-ficha]');
    if (g) {
      e.preventDefault();
      // quem escolhe português ou inglês na hero passa a ver o site nesse idioma
      const idi = g.dataset.idioma;
      if ((idi === 'pt' || idi === 'en') && idi !== AJ.lang && AJ.aplicarIdioma) AJ.aplicarIdioma(idi);
      abrir(g.dataset.ficha || '', g);
      return;
    }
    if (!ficha.hidden && e.target.closest('[data-fechar]')) fechar();
  });

  document.addEventListener('keydown', (e) => {
    if (ficha.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); fechar(); return; }
    if (e.key === 'Tab') {
      const foc = [...folha.querySelectorAll('button, a[href], input, textarea')].filter((el) => el.offsetParent !== null);
      if (!foc.length) return;
      const prim = foc[0], ult = foc[foc.length - 1];
      if (e.shiftKey && document.activeElement === prim) { e.preventDefault(); ult.focus(); }
      else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); prim.focus(); }
    }
  });

  // troca de idioma com a ficha aberta
  (AJ.ouvintes = AJ.ouvintes || []).push(() => {
    if (ficha.hidden) return;
    montarCampos();
    CAMPOS.forEach((c) => escreverValor(c.id, false));
    renderizar(false);
  });

  AJ.abrirFicha = abrir;
})();
