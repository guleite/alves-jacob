/* Ondas da pedra portuguesa: abertura do hero, mar do Atlântico e fundo do contato.
   Cada faixa fica entre duas linhas senoidais em fase, como no calçadão. */
(() => {
  'use strict';
  const AJ = (window.AJ = window.AJ || {});
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const BORDO = '#4B0102';
  const CALCARIO = '#F3F2EE';

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function ajustar(cv) {
    const r = cv.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width * DPR));
    const h = Math.max(1, Math.round(r.height * DPR));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    return { w, h };
  }

  // preenche a área entre duas curvas: y = topo(x) e y = base(x)
  function faixa(ctx, w, passo, topo, base) {
    ctx.beginPath();
    ctx.moveTo(-passo, topo(-passo));
    for (let x = 0; x <= w + passo; x += passo) ctx.lineTo(x, topo(x));
    for (let x = w + passo; x >= -passo; x -= passo) ctx.lineTo(x, base(x));
    ctx.closePath();
    ctx.fill();
  }

  /* ---------------- abertura do hero ---------------- */
  function abertura() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    const cv = hero.querySelector('.hero-ondas');
    const img = hero.querySelector('.hero-foto img');
    const pular = reduz || new URLSearchParams(location.search).has('sem-intro');
    if (pular || !cv || !cv.getContext) {
      cv && cv.remove();
      hero.classList.add('is-aberto');
      return;
    }
    const ctx = cv.getContext('2d');
    let { w, h } = ajustar(cv);
    const H = clamp(w / DPR / 15, 44, 92) * DPR;   // altura da faixa
    const L = H * 4.6;                            // comprimento da onda
    const k = (2 * Math.PI) / L;
    const A = H * 0.52;                           // amplitude
    const n = Math.ceil(h / H) + 4;
    const passo = 6 * DPR;
    let t0 = 0;
    let aberto = false;

    function quadro(t) {
      ctx.clearRect(0, 0, w, h);
      const fase = t * 1.05;
      const onda = (x) => Math.sin(k * x + fase) * A;
      for (let i = 0; i < n; i++) {
        const escura = i % 2 === 0;
        const c = (i - 2) * H + H / 2;
        const inicio = (escura ? 0.72 : 0.16) + (i / n) * 0.5;
        const s = 1 - easeIO(clamp((t - inicio) / 0.8));
        if (s <= 0.002) continue;
        const meia = (s * H) / 2 + (s > 0.97 ? 0.8 * DPR : 0);
        ctx.fillStyle = escura ? BORDO : CALCARIO;
        faixa(ctx, w, passo, (x) => c - meia + onda(x), (x) => c + meia + onda(x));
      }
    }

    quadro(0);

    function loop(agora) {
      const t = (agora - t0) / 1000;
      quadro(t);
      if (img) img.style.transform = `scale(${1.09 - 0.09 * easeOut(clamp(t / 2.8))})`;
      if (!aberto && t > 1.05) { aberto = true; hero.classList.add('is-aberto'); }
      if (t < 2.85) requestAnimationFrame(loop);
      else { cv.remove(); if (img) img.style.transform = ''; }
    }

    const comecar = () => { t0 = performance.now(); requestAnimationFrame(loop); };
    const pronto = img && img.decode ? img.decode().catch(() => {}) : Promise.resolve();
    Promise.race([pronto, new Promise((r) => setTimeout(r, 1600))]).then(() => setTimeout(comecar, 180));
  }

  /* ---------------- laço de quadros só quando visível ---------------- */
  function animarQuandoVisivel(el, desenhar) {
    let visivel = false, rodando = false;
    const io = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      if (visivel && !rodando) { rodando = true; requestAnimationFrame(passo); }
    }, { rootMargin: '120px' });
    io.observe(el);
    function passo(agora) {
      if (!visivel) { rodando = false; return; }
      desenhar(agora / 1000);
      if (reduz) { rodando = false; return; }
      requestAnimationFrame(passo);
    }
  }

  /* ---------------- mar do Atlântico (só linhas) ---------------- */
  function mar() {
    const cv = document.querySelector('.mar-ondas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    AJ.marProgresso = 0;
    animarQuandoVisivel(cv, (t) => {
      const { w, h } = ajustar(cv);
      ctx.clearRect(0, 0, w, h);
      const H = 24 * DPR, L = H * 4.6, k = (2 * Math.PI) / L, A = H * 0.5;
      const fase = t * 0.5 + AJ.marProgresso * 14;
      ctx.lineWidth = 1 * DPR;
      const n = Math.ceil(h / H) + 2;
      for (let i = 0; i < n; i++) {
        const y0 = i * H - H / 2;
        // as linhas somem nas bordas para o mar "entrar" no trilho
        ctx.strokeStyle = `rgba(246, 236, 234, ${0.1 + 0.18 * Math.sin((i / n) * Math.PI)})`;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 6 * DPR) {
          const borda = Math.sin((x / w) * Math.PI);
          const y = y0 + Math.sin(k * x + fase) * A * borda;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    });
  }

  /* ---------------- fundo do contato: faixas que respondem ao ponteiro ---------------- */
  function contato() {
    const sec = document.querySelector('.contato');
    const cv = sec && sec.querySelector('.ct-ondas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const ponteiro = { x: -1e4, y: -1e4, forca: 0, alvo: 0 };
    sec.addEventListener('pointermove', (e) => {
      const r = cv.getBoundingClientRect();
      ponteiro.x = (e.clientX - r.left) * DPR;
      ponteiro.y = (e.clientY - r.top) * DPR;
      ponteiro.alvo = 1;
    });
    sec.addEventListener('pointerleave', () => { ponteiro.alvo = 0; });

    animarQuandoVisivel(cv, (t) => {
      const { w, h } = ajustar(cv);
      ponteiro.forca += (ponteiro.alvo - ponteiro.forca) * 0.06;
      const H = clamp(w / DPR / 14, 46, 96) * DPR;
      const L = H * 4.6, k = (2 * Math.PI) / L, A = H * 0.5;
      const fase = -t * 0.32;
      const sx = 220 * DPR, sy = 160 * DPR, B = H * 0.9 * ponteiro.forca;
      const linha = (j) => {
        const base = j * H;
        const fy = Math.exp(-((base - ponteiro.y) ** 2) / (2 * sy * sy));
        return (x) => base + Math.sin(k * x + fase) * A
          + B * fy * Math.exp(-((x - ponteiro.x) ** 2) / (2 * sx * sx)) * Math.sign(base - ponteiro.y || 1);
      };
      ctx.fillStyle = BORDO;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#5A0C10';
      const n = Math.ceil(h / H) + 3;
      for (let j = -2; j < n; j += 2) faixa(ctx, w, 8 * DPR, linha(j), linha(j + 1));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    abertura();
    mar();
    contato();
  });
})();
