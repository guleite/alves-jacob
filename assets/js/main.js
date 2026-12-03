/* Alves Jacob: idioma, cabeçalho, rolagem, áreas, Atlântico, passos, perguntas. */
(() => {
  'use strict';
  const AJ = (window.AJ = window.AJ || {});
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = matchMedia('(min-width: 900px)');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* =================== IDIOMA =================== */
  AJ.lang = 'pt';
  AJ.ouvintes = [];
  const EN = window.AJ_EN || {};
  const META = {
    pt: {
      title: 'Alves Jacob Advogados | Seu advogado no Brasil, no seu idioma',
      desc: document.querySelector('meta[name="description"]').content,
    },
    en: {
      title: 'Alves Jacob Law Firm | Your lawyer in Brazil, in your language',
      desc: 'Law firm in Rio de Janeiro and São Paulo since 2003. Visas, companies, property, family matters and disputes for foreigners and for Brazilians living between two countries. We work in Portuguese, English, Spanish and French.',
    },
  };

  function aplicarIdioma(l) {
    AJ.lang = l === 'en' ? 'en' : 'pt';
    const en = AJ.lang === 'en';
    document.documentElement.lang = en ? 'en' : 'pt-BR';
    $$('[data-i18n]').forEach((el) => {
      if (el._pt === undefined) el._pt = el.innerHTML;
      const chave = el.dataset.i18n;
      el.innerHTML = en ? (EN[chave] !== undefined ? EN[chave] : el._pt) : el._pt;
    });
    $$('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(';').forEach((par) => {
        const [attr, chave] = par.split(':');
        const k = '_pt_' + attr;
        if (el[k] === undefined) el[k] = el.getAttribute(attr) || '';
        el.setAttribute(attr, en && EN[chave] !== undefined ? EN[chave] : el[k]);
      });
    });
    $$('.idioma [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === AJ.lang)));
    document.title = META[AJ.lang].title;
    $('meta[name="description"]').content = META[AJ.lang].desc;
    try { localStorage.setItem('aj-lang', AJ.lang); } catch (e) {}
    AJ.ouvintes.forEach((f) => f(AJ.lang));
  }

  AJ.aplicarIdioma = aplicarIdioma;

  function idiomaInicial() {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' || q === 'pt') return q;
    try { const s = localStorage.getItem('aj-lang'); if (s) return s; } catch (e) {}
    const langs = navigator.languages || [navigator.language || 'pt'];
    return langs.some((x) => /^pt/i.test(x)) ? 'pt' : 'en';
  }

  $$('.idioma [data-lang]').forEach((b) => b.addEventListener('click', () => aplicarIdioma(b.dataset.lang)));
  const inicial = idiomaInicial();
  if (inicial === 'en') aplicarIdioma('en');

  /* =================== ROLAGEM SUAVE =================== */
  let lenis = null;
  if (window.Lenis && !reduz) {
    lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  AJ.lenis = lenis;
  AJ.pararRolagem = () => { lenis ? lenis.stop() : (document.documentElement.style.overflow = 'hidden'); };
  AJ.voltarRolagem = () => { lenis ? lenis.start() : (document.documentElement.style.overflow = ''); };

  function irPara(alvo) {
    if (!alvo) return;
    if (lenis) lenis.scrollTo(alvo, { offset: 0, duration: 1.4 });
    else alvo.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' });
  }
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const alvo = id.length > 1 ? document.querySelector(id) : null;
      if (!alvo) return;
      e.preventDefault();
      fecharMenu();
      irPara(alvo);
      history.replaceState(null, '', id);
    });
  });

  /* =================== CABEÇALHO E MENU =================== */
  const topo = $('#topo');
  const menuBtn = $('.menu-btn');
  function fecharMenu() {
    if (!topo.classList.contains('menu-aberto')) return;
    topo.classList.remove('menu-aberto');
    menuBtn.setAttribute('aria-expanded', 'false');
    AJ.voltarRolagem();
  }
  menuBtn.addEventListener('click', () => {
    const abrir = !topo.classList.contains('menu-aberto');
    topo.classList.toggle('menu-aberto', abrir);
    menuBtn.setAttribute('aria-expanded', String(abrir));
    abrir ? AJ.pararRolagem() : AJ.voltarRolagem();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharMenu(); });

  // link da seção atual
  const links = $$('.topo-nav a');
  const io = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('is-atual', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['areas', 'escritorios', 'como-funciona', 'socio', 'contato'].forEach((id) => { const s = document.getElementById(id); s && io.observe(s); });

  /* =================== ÁREAS (JORNADAS) =================== */
  const itens = $$('.jr-item');
  let atual = itens.findIndex((i) => i.classList.contains('is-on'));

  function ondaRevelar(fig) {
    if (reduz || !fig) return;
    const dur = 900, t0 = performance.now(), fase = Math.random() * 6;
    function q(agora) {
      const t = clamp((agora - t0) / dur);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const base = 112 - e * 130;
      const pts = [];
      for (let x = 0; x <= 100; x += 4) pts.push(`${x}% ${base + Math.sin((x / 100) * Math.PI * 3 + fase + t * 2) * 5}%`);
      pts.push('100% 100%', '0% 100%');
      fig.style.clipPath = `polygon(${pts.join(',')})`;
      if (t < 1) requestAnimationFrame(q); else fig.style.clipPath = '';
    }
    requestAnimationFrame(q);
  }

  function ativar(i) {
    const item = itens[i];
    if (desktop.matches) {
      if (i === atual) return;
      const antes = itens[atual];
      if (antes) {
        antes.classList.remove('is-on');
        antes.classList.add('is-saindo');
        $('.jr-tab', antes).setAttribute('aria-expanded', 'false');
        setTimeout(() => antes.classList.remove('is-saindo'), 950);
      }
      item.classList.add('is-on');
      $('.jr-tab', item).setAttribute('aria-expanded', 'true');
      ondaRevelar($('.jr-foto', item));
      atual = i;
    } else {
      const abrir = !item.classList.contains('is-on');
      itens.forEach((it, j) => {
        const on = j === i && abrir;
        it.classList.toggle('is-on', on);
        $('.jr-tab', it).setAttribute('aria-expanded', String(on));
      });
      atual = abrir ? i : -1;
    }
  }
  itens.forEach((it, i) => $('.jr-tab', it).addEventListener('click', () => ativar(i)));
  desktop.addEventListener('change', () => {
    if (desktop.matches && atual < 0) ativar(0);
    medir();
  });

  /* =================== ATLÂNTICO =================== */
  const atl = $('.atl');
  const trilho = $('.atl-trilho');
  const rotaPonto = $('.rota-ponto');
  const paradas = $$('.rota-pare');
  const alvosParada = ['.atl-lis', '.atl-rio', '.atl-sp'];
  const fotosAtl = $$('.atl-foto');
  let atlTopo = 0, atlDist = 0, rotaW = 0;
  const rota = $(".atl-rota");

  function medir() {
    if (desktop.matches) {
      atl.style.height = '';
      const tw = trilho.scrollWidth;
      atlDist = Math.max(0, tw - innerWidth);
      atl.style.height = atlDist + innerHeight + 'px';
      atlTopo = atl.getBoundingClientRect().top + scrollY;
      rotaW = rota ? rota.clientWidth : 0;
      // posição de cada parada na rota = progresso em que o painel fica centrado
      paradas.forEach((p, i) => {
        const el = $(alvosParada[i]);
        const centro = el.offsetLeft + el.offsetWidth / 2 - innerWidth / 2;
        const x = clamp(centro / atlDist);
        p.style.setProperty('--x', x.toFixed(3));
        p._x = x;
      });
    } else {
      atl.style.height = '';
      atlDist = 0;
    }
    rolar(scrollY);
  }

  function rolarAtl(y) {
    if (!atlDist) return;
    const p = clamp((y - atlTopo) / atlDist);
    trilho.style.transform = `translate3d(${(-p * atlDist).toFixed(1)}px,0,0)`;
    rotaPonto.style.transform = `translateX(${(p * rotaW - 4).toFixed(1)}px)`;
    paradas.forEach((pa) => pa.classList.toggle('is-passou', p >= (pa._x || 0) - 0.04));
    AJ.marProgresso = p;
    // paralaxe leve dentro das fotos
    fotosAtl.forEach((f) => {
      const img = f._img || (f._img = $('img', f));
      const r = f.getBoundingClientRect();
      const rel = (r.left + r.width / 2 - innerWidth / 2) / innerWidth;
      img.style.transform = `translate3d(${(-rel * 6 - 5).toFixed(2)}%,0,0)`;
    });
  }

  /* =================== PASSOS =================== */
  const passos = $('.passos');
  const ondaPassos = $('.passos-onda path');
  if (ondaPassos) ondaPassos.setAttribute('pathLength', '1');
  if (passos) {
    new IntersectionObserver(([e], obs) => {
      if (e.isIntersecting) { passos.classList.add('is-visto'); obs.disconnect(); }
    }, { threshold: 0.35 }).observe(passos);
  }

  /* =================== PERGUNTAS (abre e fecha com altura) =================== */
  $$('.faq details').forEach((d) => {
    const s = $('summary', d), r = $('.faq-r', d);
    s.addEventListener('click', (e) => {
      if (reduz) return;
      e.preventDefault();
      if (d._anim) d._anim.cancel();
      if (!d.open) {
        d.open = true;
        const h = r.scrollHeight;
        d._anim = r.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,.7,.12,1)' });
      } else {
        const h = r.scrollHeight;
        d._anim = r.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.65,0,.35,1)' });
        d._anim.onfinish = () => { d.open = false; };
      }
    });
  });

  /* =================== ROLAGEM: cabeçalho, botão flutuante, Atlântico =================== */
  const flutua = $('.flutua');
  const contato = $('#contato');
  let ultimoY = scrollY;

  function rolar(y) {
    // o cabeçalho ganha fundo assim que a página sai do lugar, para não passar sobre o texto da hero
    topo.classList.toggle('is-solido', y > 24);
    const descendo = y > ultimoY + 2, subindo = y < ultimoY - 2;
    const limite = innerHeight * 0.5;
    if (descendo && y > limite) topo.classList.add('is-oculto');
    if (subindo || y < limite) topo.classList.remove('is-oculto');
    ultimoY = y;

    const rc = contato.getBoundingClientRect();
    const fichaAberta = document.body.classList.contains('ficha-on');
    // no Atlântico fixado a rota ocupa o rodapé da tela e o painel final já tem chamada
    const noAtl = atlDist > 0 && y > atlTopo - 40 && y < atlTopo + atlDist + innerHeight * 0.25;
    flutua.classList.toggle('is-visivel', y > innerHeight * 0.85 && rc.top > innerHeight * 0.75 && !fichaAberta && !noAtl);

    rolarAtl(y);
  }
  AJ.atualizarFlutua = () => rolar(scrollY);

  if (lenis) lenis.on('scroll', () => rolar(lenis.scroll));
  else addEventListener('scroll', () => rolar(scrollY), { passive: true });

  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(medir, 120); });
  addEventListener('load', medir);
  AJ.ouvintes.push(() => requestAnimationFrame(medir));
  document.fonts && document.fonts.ready.then(medir);
  medir();
})();
