// Botão >_ : liga e desliga o modo terminal, com animação.
// Sem parâmetro, sorteia (ver SORTEIO, no fim). Para testar um efeito: ?efeito=<nome>
// (lista em EFEITOS; circulo e cortina também valem).
//
// Dois mecanismos, ambos sem deixar elementos "pela metade":
// - circulo / cortina: View Transitions. O navegador anima imagens do site antes/depois
//   por cima da página; o site real já está trocado por baixo.
// - os demais: uma tela (canvas) cobre a página, a troca acontece escondida embaixo
//   dela e depois a tela se desfaz revelando o site novo. Enquanto a tela existe, ela
//   bloqueia os cliques. (glitch e embaralhar mexem no site real, mas também ficam
//   atrás de uma tela transparente que bloqueia os cliques.)
// Sem suporte ou com "reduzir movimento": troca na hora.
//
// Cores: indo para o terminal, as animações usam o verde do terminal; voltando para o
// site principal, usam as cores das bases (A verde, C azul, G amarelo, T rosa).

const raiz = document.documentElement;
const botao = document.querySelector<HTMLButtonElement>('.pf .modo');
const PARES: Record<string, string> = { A: 'T', T: 'A', C: 'G', G: 'C' };
const MONO = '"JetBrains Mono", ui-monospace, Consolas, monospace';

type Paleta = { fundo: string; bases: Record<string, string>; claro: string; fraco: string };
const COLORIDA: Paleta = { fundo: '#0a0f1c', bases: { A: '#34d399', C: '#60a5fa', G: '#fbbf24', T: '#f472b6' }, claro: '#e6ebf5', fraco: '#9aa7c2' };
const VERDE: Paleta = { fundo: '#0d1117', bases: { A: '#3fb950', C: '#7ee787', G: '#2ea043', T: '#56d364' }, claro: '#d2ffd9', fraco: '#238636' };
// Chamada antes da troca: se ainda não está no terminal, está indo para ele.
const paleta = () => (raiz.dataset.modo === 'terminal' ? COLORIDA : VERDE);

function marcar() {
  botao?.setAttribute('aria-pressed', String(raiz.dataset.modo === 'terminal'));
}
function trocar() {
  if (raiz.dataset.modo === 'terminal') delete raiz.dataset.modo; else raiz.dataset.modo = 'terminal';
  try { localStorage.setItem('pf-modo', raiz.dataset.modo ?? ''); } catch {}
  marcar();
}

type VT = { ready: Promise<void>; finished: Promise<void> };
const doc = document as Document & { startViewTransition?: (f: () => void) => VT };

function porTransicao(tipo: 'circulo' | 'cortina'): Promise<void> {
  const r = botao!.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = doc.startViewTransition!(trocar);
  t.ready.then(() => {
    raiz.animate(
      { clipPath: tipo === 'cortina'
          ? ['inset(0 0 100% 0)', 'inset(0 0 0% 0)']
          : [`circle(0px at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] },
      { duration: tipo === 'cortina' ? 1100 : 1000, easing: 'cubic-bezier(.65, 0, .35, 1)', pseudoElement: '::view-transition-new(root)' },
    );
  }).catch(() => {});
  return t.finished.catch(() => {});
}

// ---------- utilidades dos efeitos em canvas ----------
const dpr = () => Math.min(devicePixelRatio || 1, 2);
function criarTela() {
  const c = document.createElement('canvas');
  const d = dpr();
  c.width = innerWidth * d;
  c.height = innerHeight * d;
  Object.assign(c.style, { position: 'fixed', inset: '0', width: innerWidth + 'px', height: innerHeight + 'px', zIndex: '9999', cursor: 'progress' });
  c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  const g = c.getContext('2d')!;
  g.scale(d, d);
  return { c, g, w: innerWidth, h: innerHeight };
}
type Ctx = CanvasRenderingContext2D;

function animar(passo: (t: number) => boolean): Promise<void> {
  return new Promise((fim) => {
    const t0 = performance.now();
    const quadro = (agora: number) => (passo(agora - t0) ? requestAnimationFrame(quadro) : fim());
    requestAnimationFrame(quadro);
  });
}
const esperar = (ms: number) => animar((t) => t < ms);

const base = () => 'ACGT'[Math.floor(Math.random() * 4)];
const suave = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const limitar = (x: number) => Math.max(0, Math.min(1, x));
function embaralhada(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Colunas que descem (base da chuva de letras, da chuva de hélices e do gel):
// na ida cada coluna pinta o fundo por onde passa; a troca acontece embaixo; na
// volta cada coluna apaga o que ficou acima dela. "cabeca" desenha a ponta da coluna
// (de y - comp até y).
type Coluna = { y0: number; y: number; v: number; s: number };
async function colunas(larg: number, comp: number, DUR: number, pal: Paleta,
  cabeca: (g: Ctx, x: number, y: number, col: Coluna, i: number, t: number) => void) {
  const { c, g, w, h } = criarTela();
  const n = Math.ceil(w / larg);
  const nova = () => Array.from({ length: n }, () => {
    const y0 = -Math.random() * h * 0.5;
    return { y0, y: y0, v: 0.9 + Math.random() * 1.1, s: Math.random() * 1000 };
  });
  const correr = (cols: Coluna[], cobrir: boolean) => animar((t) => {
    let falta = false;
    cols.forEach((d, i) => {
      d.y = d.y0 + (t / DUR) * d.v * h * 1.6;
      const x = i * larg;
      if (cobrir) {
        if (d.y > 0) { g.fillStyle = pal.fundo; g.fillRect(x, 0, larg, Math.min(d.y, h)); }
      } else {
        const topo = d.y - comp;
        if (topo > 0) g.clearRect(x, 0, larg, Math.min(topo, h));
        if (topo < h) { g.fillStyle = pal.fundo; g.fillRect(x, Math.max(0, topo), larg, h); }
      }
      if (d.y - comp <= h) { falta = true; cabeca(g, x, d.y, d, i, t); }
    });
    return falta;
  });
  await correr(nova(), true);
  trocar();
  await correr(nova(), false);
  c.remove();
}

// ---------- efeitos ----------

// Chuva de letras A, C, G e T (estilo Matrix).
function matrix() {
  const pal = paleta();
  const tam = 16;
  return colunas(tam, tam * 8, 650, pal, (g, x, y) => {
    g.font = `600 ${tam - 2}px ${MONO}`;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    for (let k = 0; k < 8; k++) {
      const yy = y - k * tam;
      const b = base();
      g.globalAlpha = k === 0 ? 1 : 0.85 - k * 0.1;
      g.fillStyle = k === 0 ? pal.claro : pal.bases[b];
      g.fillText(b, x + tam / 2, yy);
    }
    g.globalAlpha = 1;
  });
}

// Desenha um trecho de dupla hélice deitada (pares de bases verticais), com ou sem letras.
function desenharHeliceDeitada(g: Ctx, pal: Paleta, pares: string[], passo: number, meio: number, amp: number, fase: number, letras: boolean) {
  g.lineCap = 'round';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  pares.forEach((b, i) => {
    const x = i * passo;
    const ang = x / 60 + fase;
    const y1 = meio + Math.sin(ang) * amp;
    const y2 = meio - Math.sin(ang) * amp;
    const frente = Math.cos(ang) > 0;
    const folga = letras ? 9 : 0;
    const dir = y1 < y2 ? 1 : -1;
    if (Math.abs(y1 - y2) > folga * 2) {
      g.lineWidth = 3;
      g.strokeStyle = pal.bases[b];
      g.beginPath(); g.moveTo(x, y1 + dir * folga); g.lineTo(x, meio); g.stroke();
      g.strokeStyle = pal.bases[PARES[b]];
      g.beginPath(); g.moveTo(x, meio); g.lineTo(x, y2 - dir * folga); g.stroke();
    }
    if (letras) {
      const grande = `700 15px ${MONO}`, pequena = `600 11px ${MONO}`;
      g.globalAlpha = frente ? 1 : 0.55;
      g.font = frente ? grande : pequena;
      g.fillStyle = pal.bases[b]; g.fillText(b, x, y1);
      g.globalAlpha = frente ? 0.55 : 1;
      g.font = frente ? pequena : grande;
      g.fillStyle = pal.bases[PARES[b]]; g.fillText(PARES[b], x, y2);
      g.globalAlpha = 1;
    } else {
      g.fillStyle = frente ? pal.claro : pal.fraco;
      g.beginPath(); g.arc(x, y1, frente ? 4.5 : 3, 0, Math.PI * 2); g.fill();
      g.fillStyle = frente ? pal.fraco : pal.claro;
      g.beginPath(); g.arc(x, y2, frente ? 3 : 4.5, 0, Math.PI * 2); g.fill();
    }
  });
}

// Hélice de DNA deitada que desce pela tela (só a hélice, com bolinhas).
async function dna() {
  const pal = paleta();
  const { c, g, w, h } = criarTela();
  const alt = Math.min(140, h * 0.22);
  const passo = 22;
  const pares = Array.from({ length: Math.ceil(w / passo) + 2 }, () => base());
  const DUR = 900;
  const fase = (cobrir: boolean, t0: number) => animar((t) => {
    const p = Math.min(t / DUR, 1);
    const meio = -alt / 2 + suave(p) * (h + alt);
    if (cobrir) { g.fillStyle = pal.fundo; g.fillRect(0, 0, w, Math.max(0, meio)); }
    else {
      g.clearRect(0, 0, w, Math.max(0, meio - alt / 2));
      g.fillStyle = pal.fundo; g.fillRect(0, Math.max(0, meio - alt / 2), w, h);
    }
    g.fillStyle = pal.fundo; g.fillRect(0, meio - alt / 2, w, alt);
    desenharHeliceDeitada(g, pal, pares, passo, meio, alt / 2 - 8, (t + t0) / 180, false);
    return p < 1;
  });
  await fase(true, 0);
  trocar();
  await fase(false, DUR);
  c.remove();
}

// Mistura das duas: a mesma hélice que desce, com as letras dos pares de bases nas
// pontas de cada degrau, e um rastro de letras caindo atrás dela (como a chuva).
async function helice() {
  const pal = paleta();
  const { c, g, w, h } = criarTela();
  const alt = Math.min(150, h * 0.24);
  const passo = 22;
  const pares = Array.from({ length: Math.ceil(w / passo) + 2 }, () => base());
  const rastro = pares.map(() => 2 + Math.floor(Math.random() * 5)); // letras no rastro de cada coluna
  const lin = 16;
  const faixa = alt / 2 + lin * 7; // parte que fica acima do meio da hélice (hélice + rastro)
  const DUR = 1000;
  const desenharRastro = (meio: number) => {
    g.font = `600 12px ${MONO}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    pares.forEach((_, i) => {
      for (let k = 1; k <= rastro[i]; k++) {
        const b = base();
        g.globalAlpha = 0.75 - k * 0.11;
        g.fillStyle = pal.bases[b];
        g.fillText(b, i * passo, meio - alt / 2 - k * lin + 4);
      }
    });
    g.globalAlpha = 1;
  };
  const fase = (cobrir: boolean, t0: number) => animar((t) => {
    const p = Math.min(t / DUR, 1);
    const meio = -alt / 2 + suave(p) * (h + faixa + alt / 2);
    if (cobrir) {
      g.fillStyle = pal.fundo; g.fillRect(0, 0, w, Math.max(0, meio + alt / 2));
    } else {
      g.clearRect(0, 0, w, Math.max(0, meio - faixa));
      g.fillStyle = pal.fundo; g.fillRect(0, Math.max(0, meio - faixa), w, h);
    }
    desenharRastro(meio);
    desenharHeliceDeitada(g, pal, pares, passo, meio, alt / 2 - 12, (t + t0) / 200, true);
    return p < 1;
  });
  await fase(true, 0);
  trocar();
  await fase(false, DUR);
  c.remove();
}

// Chuva de hélices: várias hélices em pé, uma por coluna, descendo em velocidades
// diferentes, com as letras dos pares nas pontas de cada degrau.
function helices() {
  const pal = paleta();
  const larg = 64, degrau = 16, n = 11, comp = degrau * n + 10;
  return colunas(larg, comp, 700, pal, (g, x, y, d) => {
    const cx = x + larg / 2, amp = larg / 2 - 12;
    const pts: [number, number, number, number][] = [];
    for (let k = 0; k < n; k++) {
      const yy = y - 8 - k * degrau;
      const ang = k * 0.5 + d.s + y / 90;
      pts.push([cx + Math.sin(ang) * amp, cx - Math.sin(ang) * amp, yy, Math.cos(ang)]);
    }
    // fitas (esqueleto de açúcar-fosfato)
    g.lineWidth = 1.5;
    g.strokeStyle = pal.fraco;
    g.globalAlpha = 0.6;
    for (const lado of [0, 1]) { g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p[lado], p[2]) : g.moveTo(p[lado], p[2]))); g.stroke(); }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    pts.forEach(([x1, x2, yy, z], k) => {
      const b = 'ACGT'[Math.floor(d.s + k * 7) % 4], p = PARES[b];
      const fade = 1 - (k / n) * 0.7;
      g.globalAlpha = fade * 0.8;
      if (Math.abs(x1 - x2) > 18) {
        const dir = x1 < x2 ? 1 : -1;
        g.lineWidth = 2.5;
        g.strokeStyle = pal.bases[b]; g.beginPath(); g.moveTo(x1 + dir * 7, yy); g.lineTo(cx, yy); g.stroke();
        g.strokeStyle = pal.bases[p]; g.beginPath(); g.moveTo(cx, yy); g.lineTo(x2 - dir * 7, yy); g.stroke();
      }
      g.font = `700 ${z > 0 ? 13 : 10}px ${MONO}`;
      g.globalAlpha = fade * (z > 0 ? 1 : 0.55);
      g.fillStyle = pal.bases[b]; g.fillText(b, x1, yy);
      g.font = `700 ${z > 0 ? 10 : 13}px ${MONO}`;
      g.globalAlpha = fade * (z > 0 ? 0.55 : 1);
      g.fillStyle = pal.bases[p]; g.fillText(p, x2, yy);
    });
    g.globalAlpha = 1;
  });
}

// Eletroforese em gel: cada coluna é uma canaleta; as bandas de DNA descem.
function gel() {
  const pal = paleta();
  const larg = 52;
  return colunas(larg, 190, 800, pal, (g, x, y, d) => {
    const b = 'ACGT'[Math.floor(d.s) % 4];
    const posicoes = [0, 18 + (d.s % 26), 62 + (d.s % 40), 120 + (d.s % 50), 175];
    g.shadowColor = pal.bases[b];
    g.shadowBlur = 14;
    g.fillStyle = pal.bases[b];
    posicoes.forEach((o, k) => {
      g.globalAlpha = k === 0 ? 1 : 0.85 - k * 0.15;
      const hh = k === 0 ? 8 : 6;
      g.beginPath();
      g.roundRect(x + 8, y - o - hh, larg - 16, hh, 3);
      g.fill();
    });
    g.shadowBlur = 0;
    g.globalAlpha = 1;
  });
}

// Cromatograma de sequenciamento: picos A/C/G/T passam da esquerda para a direita.
async function cromatograma() {
  const pal = paleta();
  const { c, g, w, h } = criarTela();
  const esp = 14, H = Math.min(h * 0.32, 260), chao = h * 0.62, sig = 4.2;
  const picos = Array.from({ length: Math.ceil(w / esp) + 2 }, () => ({ b: base(), a: 0.45 + Math.random() * 0.55, r: Math.random() * 0.08 }));
  const altura = (b: string, x: number) => {
    let v = 0;
    const i = Math.round(x / esp);
    for (let j = i - 1; j <= i + 1; j++) {
      const p = picos[j];
      if (!p) continue;
      const dx = x - j * esp;
      v += (p.b === b ? p.a : p.r) * Math.exp(-(dx * dx) / (2 * sig * sig));
    }
    return v * H;
  };
  const desenhar = (ate: number) => {
    g.lineWidth = 1.6;
    for (const b of 'ACGT') {
      g.strokeStyle = pal.bases[b];
      g.beginPath();
      for (let x = 0; x <= ate; x += 2) { const y = chao - altura(b, x); x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
    g.font = `700 12px ${MONO}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    picos.forEach((p, j) => {
      if (j * esp > ate) return;
      g.fillStyle = pal.bases[p.b];
      g.fillText(p.b, j * esp, chao - H - 18);
    });
    g.strokeStyle = pal.fraco; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, chao + 1); g.lineTo(ate, chao + 1); g.stroke();
  };
  const cursor = (x: number) => {
    g.strokeStyle = pal.claro; g.lineWidth = 2; g.shadowColor = pal.claro; g.shadowBlur = 12;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
    g.shadowBlur = 0;
  };
  await animar((t) => {
    const p = Math.min(t / 850, 1);
    const frente = suave(p) * (w + 20);
    g.clearRect(0, 0, w, h);
    g.fillStyle = pal.fundo; g.fillRect(0, 0, frente, h);
    desenhar(Math.min(frente, w));
    cursor(frente);
    return p < 1;
  });
  trocar();
  await animar((t) => {
    const p = Math.min(t / 850, 1);
    const frente = suave(p) * (w + 20);
    g.clearRect(0, 0, frente, h);
    cursor(frente);
    return p < 1;
  });
  c.remove();
}

// Grade de quadradinhos (usada pela PCR e pela dissolução em pixels).
function grade(w: number, h: number, tam: number) {
  const nx = Math.ceil(w / tam), ny = Math.ceil(h / tam);
  const N = nx * ny;
  const pos = (i: number) => [(i % nx) * tam, Math.floor(i / nx) * tam] as const;
  return { N, pos };
}

// Dissolução em pixels: blocos aparecem ao acaso cobrindo o site e somem ao acaso.
async function pixels() {
  const pal = paleta();
  const { c, g, w, h } = criarTela();
  const tam = 28;
  const { N, pos } = grade(w, h, tam);
  const cores = Object.values(pal.bases);
  const ida = embaralhada(N);
  let feitos = 0, antes = 0;
  await animar((t) => {
    const p = Math.min(t / 600, 1);
    const total = Math.floor(suave(p) * N);
    for (let k = antes; k < feitos; k++) { const [x, y] = pos(ida[k]); g.fillStyle = pal.fundo; g.fillRect(x, y, tam, tam); }
    for (let k = feitos; k < total; k++) { const [x, y] = pos(ida[k]); g.fillStyle = cores[k % 4]; g.fillRect(x, y, tam, tam); }
    antes = feitos; feitos = total;
    return p < 1;
  });
  g.fillStyle = pal.fundo; g.fillRect(0, 0, w, h);
  trocar();
  const volta = embaralhada(N);
  let limpos = 0;
  await animar((t) => {
    const p = Math.min(t / 600, 1);
    const total = Math.floor(suave(p) * N);
    for (let k = limpos; k < total; k++) { const [x, y] = pos(volta[k]); g.clearRect(x, y, tam, tam); }
    limpos = total;
    return p < 1;
  });
  c.remove();
}

// Alinhamento de sequências: linhas de A/C/G/T entram deslizando, alternando os lados,
// e depois saem para o outro lado. Letras que batem com a linha de cima ficam coloridas.
async function alinhamento() {
  const pal = paleta();
  const { c, g, w, h } = criarTela();
  const alt = 22, larg = 12, d = dpr();
  const linhas = Math.ceil(h / alt);
  const n = Math.ceil(w / larg);
  let ref = Array.from({ length: n }, base);
  const faixas = Array.from({ length: linhas }, (_, r) => {
    const seq = r % 2 ? ref.map((b) => (Math.random() < 0.8 ? b : base())) : (ref = Array.from({ length: n }, base));
    const f = document.createElement('canvas');
    f.width = w * d; f.height = alt * d;
    const fg = f.getContext('2d')!;
    fg.scale(d, d);
    fg.fillStyle = pal.fundo; fg.fillRect(0, 0, w, alt);
    fg.font = `600 13px ${MONO}`;
    fg.textAlign = 'center';
    fg.textBaseline = 'middle';
    seq.forEach((b, i) => {
      const bate = r % 2 === 0 || b === ref[i];
      fg.fillStyle = bate ? pal.bases[b] : pal.fraco;
      fg.globalAlpha = bate ? 1 : 0.6;
      fg.fillText(b, i * larg + larg / 2, alt / 2 + 1);
    });
    return f;
  });
  const fase = (entrando: boolean) => animar((t) => {
    const p = Math.min(t / 900, 1);
    g.clearRect(0, 0, w, h);
    faixas.forEach((f, r) => {
      const atraso = (r / linhas) * 0.45;
      const q = suave(limitar((p - atraso) / 0.55));
      const lado = r % 2 ? 1 : -1; // pares entram pela esquerda, ímpares pela direita
      const x = entrando ? lado * w * (1 - q) : -lado * w * q;
      g.drawImage(f, x, r * alt, w, alt);
    });
    return p < 1;
  });
  await fase(true);
  trocar();
  await fase(false);
  c.remove();
}

// Boot de sistema: linhas de inicialização rolam antes do site novo aparecer.
async function boot() {
  const pal = paleta();
  const { c, g, w, h } = criarTela();
  const destino = pal === VERDE ? 'terminal' : 'genoma-noturno';
  const linhas = [
    'alef@sp boot v1.0',
    '[  OK  ] mounting /home/alef',
    '[  OK  ] loading genome.fa (A C G T)',
    '[  OK  ] indexing reads',
    '[  OK  ] aligning sequences',
    '[  OK  ] calling variants',
    '[  OK  ] loading biodiversity layers',
    '[  OK  ] starting R',
    '[  OK  ] starting python3',
    `[  OK  ] switching theme -> ${destino}`,
    'alef@sp:~$ ',
  ];
  const lh = 20, x0 = Math.min(32, w * 0.05);
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  await animar((t) => {
    const p = Math.min(t / 1100, 1);
    g.clearRect(0, 0, w, h);
    g.globalAlpha = Math.min(1, t / 150);
    g.fillStyle = pal.fundo; g.fillRect(0, 0, w, h);
    g.globalAlpha = 1;
    g.font = `600 13px ${MONO}`;
    const vis = Math.min(linhas.length, Math.floor(p * (linhas.length + 1)));
    for (let i = 0; i < vis; i++) {
      const y = 28 + i * lh;
      const l = linhas[i];
      if (l.startsWith('[  OK  ]')) {
        g.fillStyle = pal.fraco; g.fillText('[', x0, y);
        g.fillStyle = pal.bases.A; g.fillText('  OK  ', x0 + g.measureText('[').width, y);
        g.fillStyle = pal.fraco; g.fillText(']', x0 + g.measureText('[  OK  ').width, y);
        g.fillStyle = pal.claro; g.fillText(l.slice(8), x0 + g.measureText('[  OK  ]').width, y);
      } else {
        g.fillStyle = pal.claro; g.fillText(l, x0, y);
      }
    }
    if (vis === linhas.length && Math.floor(t / 250) % 2 === 0) {
      g.fillStyle = pal.bases.A;
      g.fillRect(x0 + g.measureText(linhas[linhas.length - 1]).width, 28 + (vis - 1) * lh - 8, 8, 16);
    }
    return p < 1;
  });
  trocar();
  await esperar(150);
  await animar((t) => { const p = Math.min(t / 350, 1); c.style.opacity = String(1 - p); return p < 1; });
  c.remove();
}

// TV de tubo (CRT): a tela fecha numa linha e num ponto, como TV antiga desligando,
// e liga de novo já na versão nova.
async function crt() {
  const pal = paleta();
  const { c, g, w, h } = criarTela();
  const cy = h / 2;
  const brilho = (x: number, y: number, larg: number, alt: number) => {
    g.shadowColor = pal.bases.A; g.shadowBlur = 24; g.fillStyle = pal.claro;
    g.fillRect(x, y, larg, alt); g.shadowBlur = 0;
  };
  await animar((t) => { // fecha na vertical
    const p = Math.min(t / 380, 1);
    const meia = Math.max(1.5, (h / 2) * (1 - suave(p)));
    g.clearRect(0, 0, w, h);
    g.fillStyle = pal.fundo;
    g.fillRect(0, 0, w, cy - meia); g.fillRect(0, cy + meia, w, h);
    g.globalAlpha = 0.65 * p; g.fillStyle = pal.claro; g.fillRect(0, cy - meia, w, meia * 2); g.globalAlpha = 1;
    return p < 1;
  });
  await animar((t) => { // linha vira ponto
    const p = Math.min(t / 220, 1);
    const larg = Math.max(6, w * (1 - suave(p)));
    g.fillStyle = pal.fundo; g.fillRect(0, 0, w, h);
    brilho(w / 2 - larg / 2, cy - 1.5, larg, 3);
    return p < 1;
  });
  trocar();
  await esperar(120);
  await animar((t) => { // ponto vira linha
    const p = Math.min(t / 200, 1);
    const larg = Math.max(6, w * suave(p));
    g.fillStyle = pal.fundo; g.fillRect(0, 0, w, h);
    brilho(w / 2 - larg / 2, cy - 1.5, larg, 3);
    return p < 1;
  });
  await animar((t) => { // abre na vertical, com linhas de varredura sumindo
    const p = Math.min(t / 450, 1);
    const meia = Math.max(1.5, (h / 2) * suave(p));
    g.clearRect(0, 0, w, h);
    g.fillStyle = pal.fundo;
    g.fillRect(0, 0, w, cy - meia); g.fillRect(0, cy + meia, w, h);
    g.globalAlpha = 0.5 * (1 - p); g.fillStyle = pal.claro; g.fillRect(0, cy - meia, w, meia * 2);
    g.globalAlpha = 0.35 * (1 - p); g.fillStyle = '#000';
    for (let y = cy - meia; y < cy + meia; y += 4) g.fillRect(0, y, w, 1.5);
    g.globalAlpha = 1;
    return p < 1;
  });
  c.remove();
}

// Glitch: o site treme, as cores se separam e faixas "corrompidas" passam pela tela;
// a troca acontece no meio, escondida pelo ruído.
async function glitch() {
  const pal = paleta();
  const { c, g, w, h } = criarTela();
  const pf = document.querySelector<HTMLElement>('.pf');
  const cores = [...Object.values(pal.bases), pal.fundo, pal.claro];
  let trocou = false;
  await animar((t) => {
    const p = Math.min(t / 800, 1);
    if (!trocou && p >= 0.5) { trocar(); trocou = true; }
    const f = Math.sin(Math.PI * p);
    if (pf) {
      pf.style.transform = `translate(${(Math.random() - 0.5) * 18 * f}px, ${(Math.random() - 0.5) * 5 * f}px)`;
      pf.style.filter = `drop-shadow(${5 * f}px 0 0 rgba(255,0,90,.75)) drop-shadow(${-5 * f}px 0 0 rgba(0,220,255,.75))`;
    }
    g.clearRect(0, 0, w, h);
    const n = Math.floor(f * 16);
    for (let i = 0; i < n; i++) {
      g.globalAlpha = 0.3 + Math.random() * 0.6;
      g.fillStyle = cores[Math.floor(Math.random() * cores.length)];
      const alt = 2 + Math.random() * 38;
      g.fillRect((Math.random() - 0.3) * w * 0.4, Math.random() * h, w * (0.4 + Math.random() * 0.8), alt);
    }
    if (p > 0.44 && p < 0.56) { g.globalAlpha = 0.85; g.fillStyle = pal.fundo; g.fillRect(0, 0, w, h); }
    g.globalAlpha = 1;
    return p < 1;
  });
  if (pf) { pf.style.transform = ''; pf.style.filter = ''; }
  c.remove();
}

// Texto embaralhando: a troca acontece na hora e todos os textos visíveis viram
// caracteres aleatórios, que se "decifram" de cima para baixo.
async function embaralhar() {
  const { c } = criarTela(); // tela transparente, só para bloquear cliques
  trocar();
  const pf = document.querySelector('.pf');
  const nos: { n: Text; o: string; y: number }[] = [];
  if (pf) {
    const andar = document.createTreeWalker(pf, NodeFilter.SHOW_TEXT);
    while (andar.nextNode()) {
      const n = andar.currentNode as Text;
      if (!n.data.trim() || !n.parentElement) continue;
      const r = n.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || r.width === 0) continue;
      nos.push({ n, o: n.data, y: limitar(r.top / innerHeight) });
    }
  }
  const SIMB = 'ACGT01<>/{}#_*$';
  const sorteio = () => SIMB[Math.floor(Math.random() * SIMB.length)];
  try {
    await animar((t) => {
      const p = Math.min(t / 1000, 1);
      nos.forEach(({ n, o, y }) => {
        const q = limitar((p - y * 0.4) / 0.6);
        const k = Math.floor(o.length * q);
        n.data = o.slice(0, k) + o.slice(k).replace(/\S/g, sorteio);
      });
      return p < 1;
    });
  } finally {
    nos.forEach(({ n, o }) => { n.data = o; });
    c.remove();
  }
}

// ---------- homenagens a filmes e jogos ----------
// Só a ideia do efeito, com desenho próprio: sem logos, personagens, músicas ou frases.

// Anel de letras em fogo (inspirado em O Senhor dos Anéis).
async function anel() {
  const { c, g, w, h } = criarTela();
  const cx = w / 2, cy = h / 2, R = Math.hypot(cx, cy) + 60, m = Math.min(w, h);
  const FUNDO = '#0b0704';
  const desenharAnel = (r: number, giro: number) => {
    if (r < 4) return;
    g.save();
    g.strokeStyle = '#d4a017'; g.shadowColor = '#ff9800'; g.shadowBlur = 22; g.lineWidth = 4;
    g.beginPath(); g.arc(cx, cy, r + 16, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(cx, cy, Math.max(1, r - 16), 0, Math.PI * 2); g.stroke();
    g.shadowBlur = 0;
    const n = Math.max(12, Math.floor((2 * Math.PI * r) / 15));
    g.font = `italic 700 15px Georgia, serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 0; i < n; i++) {
      const a = giro + (i / n) * Math.PI * 2;
      g.save();
      g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      g.rotate(a + Math.PI / 2);
      g.fillStyle = i % 3 ? '#ff9a2e' : '#fff1c1';
      g.fillText('ACGT'[i % 4], 0, 0);
      g.restore();
    }
    g.restore();
  };
  await animar((t) => {
    const p = Math.min(t / 800, 1);
    g.clearRect(0, 0, w, h);
    g.globalAlpha = suave(p); g.fillStyle = FUNDO; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    desenharAnel(suave(p) * m * 0.3, t / 700);
    return p < 1;
  });
  trocar();
  await animar((t) => {
    const p = Math.min(t / 900, 1);
    const r = m * 0.3 + suave(p) * (R - m * 0.3);
    g.clearRect(0, 0, w, h);
    g.fillStyle = FUNDO; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.arc(cx, cy, Math.max(0, r - 18), 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'source-over';
    desenharAnel(r, (t + 800) / 700);
    return p < 1;
  });
  c.remove();
}

// Painel do relógio do tempo e rastros de fogo (inspirado em De Volta para o Futuro):
// três linhas (destino, presente, última partida) com mês, dia, ano, AM/PM, hora e
// minuto, cada uma numa cor.
async function delorean() {
  const { c, g, w, h } = criarTela();
  const FUNDO = '#05060a';
  const ys = [h * 0.8, h * 0.88];
  const lingua = (raiz.lang || 'pt').slice(0, 2);
  const textos = ({
    en: { linhas: ['DESTINATION', 'PRESENT', 'LAST DEPARTED'], campos: ['MONTH', 'DAY', 'YEAR', '', 'HOUR', 'MIN'] },
    es: { linhas: ['DESTINO', 'PRESENTE', 'ÚLTIMA SALIDA'], campos: ['MES', 'DÍA', 'AÑO', '', 'HORA', 'MIN'] },
    zh: { linhas: ['目的地', '现在', '上次出发'], campos: ['月', '日', '年', '', '时', '分'] },
  } as Record<string, { linhas: string[]; campos: string[] }>)[lingua] ?? { linhas: ['DESTINO', 'PRESENTE', 'ÚLTIMA PARTIDA'], campos: ['MÊS', 'DIA', 'ANO', '', 'HORA', 'MIN'] };
  const CORES = ['#ff3b30', '#38ff6a', '#ffb000'];
  const agora = new Date();
  // Destino e última partida: as datas do filme; presente: a hora de quem está vendo o site.
  const datas = [new Date(1955, 10, 5, 6, 15), agora, new Date(1985, 9, 26, 1, 35)];
  const valores = (d: Date) => {
    const h12 = d.getHours() % 12 || 12;
    return {
      v: [d.toLocaleDateString(raiz.lang || 'pt-BR', { month: 'short' }).replace('.', '').toUpperCase().slice(0, 3),
        String(d.getDate()).padStart(2, '0'), String(d.getFullYear()), '', String(h12).padStart(2, '0'), String(d.getMinutes()).padStart(2, '0')],
      pm: d.getHours() >= 12,
    };
  };
  const larguras = [110, 70, 120, 44, 70, 70];
  const vw = document.documentElement.clientWidth || w; // sem a barra de rolagem
  const PW = Math.min(vw - 24, 640), s = PW / 640;
  const altLinha = 108 * s, PH = altLinha * 3 + 16 * s;
  const px = vw / 2 - PW / 2, py = Math.max(12, h * 0.36 - PH / 2);
  const painel = (alfa: number) => {
    g.globalAlpha = alfa;
    g.fillStyle = '#2a2d33'; g.fillRect(px, py, PW, PH);
    g.strokeStyle = '#6b717c'; g.lineWidth = 2; g.strokeRect(px, py, PW, PH);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    datas.forEach((d, r) => {
      const { v, pm } = valores(d);
      const y0 = py + 10 * s + r * altLinha;
      let x = px + (PW - 554 * s) / 2;
      larguras.forEach((lw, k) => {
        const bw = lw * s;
        g.font = `700 ${Math.max(8, 10 * s)}px ${MONO}`;
        g.fillStyle = '#d7dbe2';
        if (textos.campos[k]) g.fillText(textos.campos[k], x + bw / 2, y0 + 8 * s);
        if (k === 3) { // AM / PM
          ['AM', 'PM'].forEach((txt, j) => {
            const yy = y0 + (28 + j * 22) * s;
            g.fillStyle = '#d7dbe2'; g.fillText(txt, x + bw / 2 - 8 * s, yy);
            const aceso = (j === 1) === pm;
            g.fillStyle = aceso ? CORES[r] : '#3a1a1a';
            if (aceso) { g.shadowColor = CORES[r]; g.shadowBlur = 10; }
            g.beginPath(); g.arc(x + bw / 2 + 12 * s, yy, 4 * s, 0, Math.PI * 2); g.fill();
            g.shadowBlur = 0;
          });
        } else {
          g.fillStyle = '#120808'; g.fillRect(x, y0 + 16 * s, bw, 50 * s);
          g.font = `700 ${34 * s}px ${MONO}`;
          g.fillStyle = CORES[r]; g.shadowColor = CORES[r]; g.shadowBlur = 14;
          g.fillText(v[k], x + bw / 2, y0 + 42 * s);
          g.shadowBlur = 0;
        }
        x += bw + 14 * s;
      });
      // plaquinha com o nome da linha
      g.font = `700 ${Math.max(8, 11 * s)}px ${MONO}`;
      const tw = g.measureText(textos.linhas[r]).width + 24 * s;
      g.fillStyle = '#101114'; g.fillRect(vw / 2 - tw / 2, y0 + 72 * s, tw, 18 * s);
      g.fillStyle = '#f2f2f2'; g.fillText(textos.linhas[r], vw / 2, y0 + 81 * s);
    });
    g.globalAlpha = 1;
  };
  const fogo = (ate: number, alfa: number) => {
    for (const y of ys) {
      for (let x = 0; x < ate; x += 5) {
        const alt = 4 + Math.random() * 14;
        g.globalAlpha = alfa * (0.5 + Math.random() * 0.5);
        g.fillStyle = Math.random() < 0.5 ? '#ff6a00' : '#ffc400';
        g.fillRect(x, y - alt, 4, alt);
      }
    }
    g.globalAlpha = 1;
  };
  const raio = () => {
    g.strokeStyle = '#cfe8ff'; g.lineWidth = 2; g.shadowColor = '#6fb7ff'; g.shadowBlur = 16;
    g.beginPath();
    let x = Math.random() * w, y = 0;
    g.moveTo(x, y);
    while (y < h) { x += (Math.random() - 0.5) * 80; y += 20 + Math.random() * 40; g.lineTo(x, y); }
    g.stroke(); g.shadowBlur = 0;
  };
  await animar((t) => {
    const p = Math.min(t / 1100, 1);
    const frente = suave(limitar((p - 0.25) / 0.75)) * (w + 60);
    g.clearRect(0, 0, w, h);
    g.globalAlpha = Math.min(1, p * 3); g.fillStyle = FUNDO; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    painel(Math.min(1, p * 3));
    fogo(Math.min(frente, w), 1);
    g.fillStyle = '#e8f4ff'; g.shadowColor = '#6fb7ff'; g.shadowBlur = 30;
    for (const y of ys) { g.beginPath(); g.arc(frente, y - 6, 10, 0, Math.PI * 2); g.fill(); }
    g.shadowBlur = 0;
    return p < 1;
  });
  await animar((t) => { // um clarão só, sem piscar
    const p = Math.min(t / 300, 1);
    g.fillStyle = FUNDO; g.fillRect(0, 0, w, h);
    painel(1);
    raio(); raio();
    g.globalAlpha = suave(p); g.fillStyle = '#f4faff'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    return p < 1;
  });
  trocar();
  await animar((t) => {
    const p = Math.min(t / 700, 1);
    g.clearRect(0, 0, w, h);
    fogo(w, 1 - p);
    g.globalAlpha = Math.pow(1 - p, 2); g.fillStyle = '#f4faff'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    return p < 1;
  });
  c.remove();
}

// Salto para o hiperespaço (inspirado em Star Wars): estrelas viram riscos.
async function hiperespaco() {
  const { c, g, w, h } = criarTela();
  const cx = w / 2, cy = h / 2, R = Math.hypot(cx, cy);
  const estrelas = Array.from({ length: 380 }, () => ({ a: Math.random() * Math.PI * 2, d: (0.03 + Math.random() * 0.97) * R }));
  const riscos = (estica: number, afasta: number, alfa: number) => {
    g.lineCap = 'round';
    estrelas.forEach((s, i) => {
      const d1 = s.d * (1 + afasta);
      const d2 = d1 * (1 + estica * 2.5) + estica * 30;
      g.strokeStyle = i % 5 ? '#e8f0ff' : '#9cc8ff';
      g.globalAlpha = alfa;
      g.lineWidth = 1 + (s.d / R) * 1.5;
      g.beginPath();
      g.moveTo(cx + Math.cos(s.a) * d1, cy + Math.sin(s.a) * d1);
      g.lineTo(cx + Math.cos(s.a) * d2, cy + Math.sin(s.a) * d2);
      g.stroke();
    });
    g.globalAlpha = 1;
  };
  await animar((t) => {
    const p = Math.min(t / 1000, 1);
    g.clearRect(0, 0, w, h);
    g.globalAlpha = Math.min(1, p * 3); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    riscos(Math.pow(p, 2.2), 0, Math.min(1, p * 3));
    if (p > 0.82) { g.globalAlpha = (p - 0.82) / 0.18; g.fillStyle = '#eaf3ff'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    return p < 1;
  });
  trocar();
  await animar((t) => {
    const p = Math.min(t / 700, 1);
    g.clearRect(0, 0, w, h);
    g.globalAlpha = Math.pow(1 - p, 1.5); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    riscos(1 - p, p * 2, 1 - p);
    g.globalAlpha = Math.max(0, 0.9 - p * 2); g.fillStyle = '#eaf3ff'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    return p < 1;
  });
  c.remove();
}

// Nave estelar atravessando a tela (inspirada em Star Trek; desenho próprio e
// simplificado, de perfil: disco, pescoço, casco de baixo e uma nacele). Na ida ela
// arrasta o espaço por cima do site; na volta passa de novo, limpando o espaço, e
// acelera para a dobra no fim.
async function nave() {
  const { c, g, w, h } = criarTela();
  const FUNDO = '#03040a';
  const L = Math.min(w * 0.42, 460), cy = h * 0.45;
  const estrelas = Array.from({ length: 240 }, () => [Math.random() * w, Math.random() * h, 0.4 + Math.random() * 1.4]);
  const ceu = (de: number, ate: number) => {
    if (ate <= de) return;
    g.fillStyle = FUNDO; g.fillRect(de, 0, ate - de, h);
    g.fillStyle = '#dfe8ff';
    estrelas.forEach(([x, y, r]) => { if (x >= de && x < ate) { g.globalAlpha = 0.35 + r * 0.35; g.fillRect(x, y, r, r); } });
    g.globalAlpha = 1;
  };
  const elipse = (x: number, y: number, rx: number, ry: number) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const desenharNave = (x: number, estica: number) => {
    if (estica > 0) { // rastro de dobra
      const grad = g.createLinearGradient(x - L * (0.6 + estica * 3), 0, x, 0);
      grad.addColorStop(0, 'rgba(111,208,255,0)'); grad.addColorStop(1, 'rgba(111,208,255,.55)');
      g.fillStyle = grad; g.fillRect(x - L * (0.6 + estica * 3), cy - L * 0.18, L * (0.6 + estica * 3), L * 0.3);
    }
    g.save();
    g.translate(x, cy);
    g.scale(L * (1 + estica * 0.8), L);
    const casco = '#cfd6e0', sombra = '#8e98a8';
    g.fillStyle = sombra; // pilone
    g.beginPath(); g.moveTo(-0.22, 0.05); g.lineTo(-0.15, 0.05); g.lineTo(-0.29, -0.12); g.lineTo(-0.36, -0.12); g.closePath(); g.fill();
    g.fillStyle = casco; g.beginPath(); g.roundRect(-0.66, -0.17, 0.54, 0.055, 0.027); g.fill(); // nacele
    g.shadowColor = '#6fd0ff'; g.shadowBlur = 14;
    g.fillStyle = '#6fd0ff'; g.fillRect(-0.6, -0.152, 0.42, 0.014);
    g.shadowColor = '#ff4a3a'; g.fillStyle = '#ff4a3a'; elipse(-0.125, -0.1425, 0.024, 0.024);
    g.shadowBlur = 0;
    g.fillStyle = casco; elipse(-0.1, 0.08, 0.25, 0.055); // casco de baixo
    g.shadowColor = '#ffb347'; g.shadowBlur = 14; g.fillStyle = '#ffb347'; elipse(0.145, 0.082, 0.024, 0.024); g.shadowBlur = 0;
    g.fillStyle = sombra; // pescoço
    g.beginPath(); g.moveTo(0.1, -0.09); g.lineTo(0.2, -0.09); g.lineTo(0.04, 0.04); g.lineTo(-0.04, 0.04); g.closePath(); g.fill();
    g.fillStyle = casco; elipse(0.3, -0.11, 0.3, 0.045); // disco
    g.fillStyle = '#e9eef5'; elipse(0.3, -0.152, 0.08, 0.022);
    g.fillStyle = '#fff6c8';
    for (let i = 0; i < 12; i++) g.fillRect(0.08 + i * 0.038, -0.113, 0.01, 0.007);
    g.restore();
  };
  await animar((t) => {
    const p = Math.min(t / 1200, 1);
    const x = -L * 0.7 + suave(p) * (w + L * 1.5);
    g.clearRect(0, 0, w, h);
    ceu(0, Math.min(w, x - L * 0.2));
    if (p >= 1) ceu(0, w);
    else desenharNave(x, 0);
    return p < 1;
  });
  trocar();
  await animar((t) => {
    const p = Math.min(t / 1200, 1);
    const x = -L * 0.7 + Math.pow(p, 2) * (w + L * 3);
    g.clearRect(0, 0, w, h);
    ceu(Math.max(0, x + L * 0.62), w);
    if (p < 1) desenharNave(x, Math.max(0, (p - 0.55) / 0.45));
    return p < 1;
  });
  c.remove();
}

// Portais (inspirado em Portal): um portal laranja engole o site e um azul, saindo
// do botão, abre o site novo.
async function portal() {
  const { c, g, w, h } = criarTela();
  const FUNDO = '#05070c', AZUL = '#3fa9ff', LARANJA = '#ff8a1f';
  const r = botao!.getBoundingClientRect();
  const bx = r.left + r.width / 2, by = r.top + r.height / 2;
  const ox = bx > w / 2 ? w * 0.18 : w * 0.82, oy = h / 2;
  const R = Math.hypot(w, h) * 1.05;
  const aro = (x: number, y: number, rx: number, cor: string) => {
    if (rx < 1) return;
    g.save();
    g.strokeStyle = cor; g.shadowColor = cor; g.shadowBlur = 28; g.lineWidth = 7;
    g.beginPath(); g.ellipse(x, y, rx, rx * 1.6, 0, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = 0.45; g.lineWidth = 3;
    g.beginPath(); g.ellipse(x, y, rx * 0.86, rx * 1.6 * 0.86, 0, 0, Math.PI * 2); g.stroke();
    g.restore();
  };
  await animar((t) => {
    const p = Math.min(t / 900, 1);
    const rx = Math.pow(p, 1.8) * R;
    g.clearRect(0, 0, w, h);
    g.fillStyle = FUNDO;
    g.beginPath(); g.ellipse(ox, oy, rx, rx * 1.6, 0, 0, Math.PI * 2); g.fill();
    aro(ox, oy, rx, LARANJA);
    aro(bx, by, Math.min(1, p * 3) * 18, AZUL);
    return p < 1;
  });
  trocar();
  await animar((t) => {
    const p = Math.min(t / 900, 1);
    const rx = 18 + Math.pow(p, 1.8) * R;
    g.clearRect(0, 0, w, h);
    g.fillStyle = FUNDO; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.ellipse(bx, by, rx, rx * 1.6, 0, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'source-over';
    aro(bx, by, rx, AZUL);
    return p < 1;
  });
  c.remove();
}

// Troca de personagem (no clima de GTA): a "câmera" sobe, o site encolhe e embaça,
// aparece a vista de cima, que aqui é um tecido de células com uma rota rosa; a câmera
// desliza para o lado e desce de novo no site novo. Nada é cortado: o site real só
// diminui e volta.
async function gta() {
  const { c, g, w, h } = criarTela();
  const pf = document.querySelector<HTMLElement>('.pf');
  const origem = `50% ${scrollY + innerHeight / 2}px`;
  const tam = 70;
  const celulas: { x: number; y: number; r: number; cor: string }[] = [];
  for (let y = -tam; y < h + tam; y += tam * 0.86) for (let x = -tam; x < w * 2 + tam; x += tam) {
    celulas.push({ x: x + (Math.random() - 0.5) * 18 + (Math.round(y / tam) % 2 ? tam / 2 : 0), y: y + (Math.random() - 0.5) * 18, r: tam * (0.38 + Math.random() * 0.1), cor: Math.random() < 0.12 ? '#7a3b6b' : '#2f5d48' });
  }
  const nuvens = Array.from({ length: 9 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 80 + Math.random() * 140 }));
  const mapa = (dx: number, alfa: number, subida: number) => {
    g.globalAlpha = alfa;
    g.fillStyle = '#1b2a22'; g.fillRect(0, 0, w, h);
    celulas.forEach((q) => {
      const x = q.x - dx;
      if (x < -tam || x > w + tam) return;
      g.fillStyle = q.cor; g.beginPath(); g.arc(x, q.y, q.r, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(x + q.r * 0.15, q.y - q.r * 0.1, q.r * 0.32, 0, Math.PI * 2); g.fill();
    });
    g.strokeStyle = '#ff4fa3'; g.lineWidth = 5; g.lineJoin = 'round'; // rota
    g.beginPath(); g.moveTo(w * 0.15 - dx * 0.5, h * 0.75); g.lineTo(w * 0.45 - dx * 0.5, h * 0.55); g.lineTo(w * 0.9 - dx * 0.5, h * 0.35); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.55)'; // nuvens passando (a câmera sobe ou desce)
    nuvens.forEach((n) => { const y = ((n.y + subida * h * 1.5) % (h + 400)) - 200; g.beginPath(); g.ellipse(n.x, y, n.r, n.r * 0.45, 0, 0, Math.PI * 2); g.fill(); });
    g.globalAlpha = 1;
  };
  if (pf) { pf.style.transformOrigin = origem; pf.style.transition = 'none'; }
  try {
    await animar((t) => { // sobe
      const p = Math.min(t / 800, 1), e = suave(p);
      if (pf) { pf.style.transform = `scale(${1 - 0.65 * e})`; pf.style.filter = `blur(${3 * e}px)`; }
      g.clearRect(0, 0, w, h);
      mapa(0, limitar((p - 0.25) / 0.6), p);
      return p < 1;
    });
    trocar();
    await animar((t) => { // desliza para o lado, como quem procura o outro personagem
      const p = Math.min(t / 700, 1);
      g.clearRect(0, 0, w, h);
      mapa(suave(p) * w * 0.8, 1, 1);
      return p < 1;
    });
    await animar((t) => { // desce
      const p = Math.min(t / 800, 1), e = suave(p);
      if (pf) { pf.style.transform = `scale(${0.35 + 0.65 * e})`; pf.style.filter = `blur(${3 * (1 - e)}px)`; }
      g.clearRect(0, 0, w, h);
      mapa(w * 0.8, 1 - limitar(p / 0.7), 1 - p);
      return p < 1;
    });
  } finally {
    if (pf) { pf.style.transform = ''; pf.style.filter = ''; pf.style.transformOrigin = ''; pf.style.transition = ''; }
    c.remove();
  }
}

// Bola simplificada (no clima de Pokémon), sem piscar: uma bola só cresce girando do
// centro até cobrir a tela e depois se abre ao meio, revelando o site novo.
async function batalha() {
  const { c, g, w, h } = criarTela();
  const cx = w / 2, cy = h / 2, R = Math.hypot(cx, cy) + 30;
  const VERM = '#e3350d', BRANCO = '#f4f4f4', PRETO = '#16161a';
  const metade = (r: number, de: number, cor: string, dy: number) => {
    g.fillStyle = cor; g.beginPath(); g.arc(cx, cy + dy, r, de, de + Math.PI); g.closePath(); g.fill();
    g.fillStyle = PRETO; g.fillRect(cx - r, cy + dy + (de === 0 ? 0 : -r * 0.06), r * 2, r * 0.06);
  };
  await animar((t) => {
    const p = Math.min(t / 900, 1);
    const r = suave(p) * R, giro = (1 - suave(p)) * Math.PI * 1.5;
    g.clearRect(0, 0, w, h);
    if (r < 1) return true;
    g.save(); g.translate(cx, cy); g.rotate(giro); g.translate(-cx, -cy);
    metade(r, Math.PI, VERM, 0);
    metade(r, 0, BRANCO, 0);
    g.fillStyle = PRETO; g.beginPath(); g.arc(cx, cy, r * 0.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = BRANCO; g.beginPath(); g.arc(cx, cy, r * 0.18, 0, Math.PI * 2); g.fill();
    g.strokeStyle = PRETO; g.lineWidth = Math.max(2, r * 0.05); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.restore();
    return p < 1;
  });
  trocar();
  await esperar(150);
  await animar((t) => {
    const p = Math.min(t / 800, 1);
    const d = suave(p) * (h / 2 + R);
    g.clearRect(0, 0, w, h);
    metade(R, Math.PI, VERM, -d);
    metade(R, 0, BRANCO, d);
    return p < 1;
  });
  c.remove();
}

// The Talos Principle: três ideias (estudo em portfolio/ESTUDO-ANIMACAO-TALOS.md).
// O jogo é sobre um androide que se pergunta se é uma pessoa. Desenho e textos próprios.
const TALOS: Record<string, { linhas: string[]; fim: string; iteracao: string; leitura: string; titulo: string }> = {
  pt: { titulo: 'terminal · biblioteca', linhas: ['> verificando a consciência do usuário...', '> pergunta 1/1: o que torna alguém uma pessoa?', '  [1] ter um corpo humano', '  [2] pensar', '  [3] questionar o que é ser uma pessoa'], fim: '> resposta aceita. iniciando nova iteração...', iteracao: 'iteração 7 · reiniciando', leitura: 'pessoa? 97%' },
  en: { titulo: 'terminal · library', linhas: ['> checking user consciousness...', '> question 1/1: what makes someone a person?', '  [1] having a human body', '  [2] thinking', '  [3] questioning what being a person means'], fim: '> answer accepted. starting new iteration...', iteracao: 'iteration 7 · rebooting', leitura: 'person? 97%' },
  es: { titulo: 'terminal · biblioteca', linhas: ['> verificando la consciencia del usuario...', '> pregunta 1/1: ¿qué hace que alguien sea una persona?', '  [1] tener un cuerpo humano', '  [2] pensar', '  [3] cuestionar qué es ser una persona'], fim: '> respuesta aceptada. iniciando nueva iteración...', iteracao: 'iteración 7 · reiniciando', leitura: '¿persona? 97%' },
  zh: { titulo: '终端 · 图书馆', linhas: ['> 正在验证用户的意识……', '> 问题 1/1：是什么让一个人成为人？', '  [1] 拥有人类的身体', '  [2] 会思考', '  [3] 追问成为人意味着什么'], fim: '> 答案已接受。正在开始新的迭代……', iteracao: '第 7 次迭代 · 重启中', leitura: '人？97%' },
};
const textosTalos = () => TALOS[(raiz.lang || 'pt').slice(0, 2)] ?? TALOS.pt;

// 1. Terminal do bibliotecário: uma pergunta sobre o que é ser uma pessoa, a terceira
// opção é escolhida sozinha e o terminal inicia "nova iteração". Do lado de fora da
// janela, um androide (desenho próprio, no estilo dos robôs do jogo: casca branca,
// rosto escuro, juntas pretas) digita e acena com a cabeça quando a resposta sai.
function robo(g: Ctx, x: number, chao: number, H: number, t: number, aceno: number, olhaDireita: boolean) {
  const u = H;
  g.save();
  g.translate(x, chao);
  if (!olhaDireita) g.scale(-1, 1);
  const BRANCO = '#e9ecef', SOMBRA = '#bfc5cc', JUNTA = '#1b1e24', OLHO = '#9fe3ff';
  const membro = (pts: number[][], larg: number) => {
    g.strokeStyle = BRANCO; g.lineWidth = larg * u; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a * u, b * u) : g.moveTo(a * u, b * u))); g.stroke();
    g.fillStyle = JUNTA; pts.slice(0, -1).forEach(([a, b]) => { g.beginPath(); g.arc(a * u, b * u, larg * u * 0.42, 0, Math.PI * 2); g.fill(); });
  };
  // perna de trás e braço de trás (mais escuros)
  g.globalAlpha = 0.85;
  membro([[-0.04, -0.42], [-0.05, -0.2], [-0.06, 0]], 0.065);
  membro([[-0.1, -0.7], [-0.13, -0.55], [-0.11, -0.42]], 0.05);
  g.globalAlpha = 1;
  // bacia, tronco e pescoço
  g.fillStyle = JUNTA; g.beginPath(); g.roundRect(-0.08 * u, -0.47 * u, 0.16 * u, 0.07 * u, 0.02 * u); g.fill();
  g.fillStyle = BRANCO; g.beginPath(); g.roundRect(-0.12 * u, -0.76 * u, 0.24 * u, 0.3 * u, 0.06 * u); g.fill();
  g.fillStyle = SOMBRA; g.fillRect(-0.005 * u, -0.72 * u, 0.01 * u, 0.22 * u);
  g.fillStyle = JUNTA; g.fillRect(-0.025 * u, -0.8 * u, 0.05 * u, 0.06 * u);
  // perna da frente
  membro([[0.04, -0.42], [0.05, -0.2], [0.04, 0]], 0.07);
  // cabeça (acena: gira um pouco para baixo)
  g.save();
  g.translate(0, -0.8 * u);
  g.rotate(aceno * 0.25);
  g.fillStyle = BRANCO; g.beginPath(); g.ellipse(0, -0.09 * u, 0.085 * u, 0.105 * u, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = JUNTA; g.beginPath(); g.ellipse(0.035 * u, -0.085 * u, 0.055 * u, 0.075 * u, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = OLHO; g.shadowColor = OLHO; g.shadowBlur = 10;
  g.globalAlpha = 0.75 + 0.25 * Math.sin(t / 300);
  g.fillRect(0.03 * u, -0.1 * u, 0.045 * u, 0.008 * u);
  g.globalAlpha = 1; g.shadowBlur = 0;
  g.restore();
  // braço da frente, digitando
  const dedo = Math.sin(t / 90) * 0.008;
  membro([[0.1, -0.7], [0.2, -0.56], [0.31, -0.6 + dedo]], 0.055);
  g.restore();
}

async function talos() {
  const { c, g, w, h } = criarTela();
  const T = textosTalos();
  const vw = document.documentElement.clientWidth || w;
  const fs = vw < 520 ? 12 : 14, lh = fs * 1.9;
  const todas = [...T.linhas, '', T.fim];
  const JH = lh * (T.linhas.length + 3) + 44;
  // robô ao lado da janela quando cabe; no celular, embaixo dela
  const lado = vw >= 860;
  const RH = lado ? Math.min(h * 0.6, 380) : Math.min(220, Math.max(120, h - JH - 80));
  const JW = lado ? Math.min(vw - RH * 0.6 - 48, 640) : Math.min(vw - 24, 640);
  const bloco = lado ? JW + RH * 0.6 + 24 : JW;
  const jx = lado ? vw / 2 - bloco / 2 + RH * 0.6 + 24 : vw / 2 - JW / 2;
  const jy = lado ? Math.max(16, h * 0.45 - JH / 2) : Math.max(16, (h - JH - RH - 30) / 2);
  const rx = lado ? jx - 24 - RH * 0.36 : vw / 2 - RH * 0.15;
  const rchao = lado ? jy + JH / 2 + RH * 0.45 : jy + JH + 20 + RH;
  const total = todas.reduce((s, l) => s + l.length, 0);
  const janela = (mostrar: number, escolhida: boolean) => {
    g.fillStyle = '#15181d'; g.fillRect(jx, jy, JW, JH);
    g.strokeStyle = '#7d8a96'; g.lineWidth = 1.5; g.strokeRect(jx, jy, JW, JH);
    g.fillStyle = '#262b33'; g.fillRect(jx, jy, JW, 30);
    g.font = `600 ${fs}px ${MONO}`; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = '#aeb8c4'; g.fillText(T.titulo, jx + 14, jy + 15);
    let resto = mostrar;
    todas.forEach((l, i) => {
      if (resto <= 0) return;
      const parte = l.slice(0, resto);
      resto -= l.length;
      const y = jy + 30 + 22 + i * lh;
      if (i === 4 && escolhida) { g.fillStyle = '#d8dee6'; g.fillRect(jx + 10, y - lh / 2 + 2, JW - 20, lh - 4); g.fillStyle = '#15181d'; }
      else g.fillStyle = i === todas.length - 1 ? '#8fe3a8' : '#d8dee6';
      g.fillText(parte, jx + 16, y);
    });
  };
  const ate4 = todas.slice(0, 5).reduce((s, l) => s + l.length, 0);
  const cena = (t: number, mostrar: number, alfa: number) => {
    g.clearRect(0, 0, w, h);
    g.globalAlpha = alfa * 0.92; g.fillStyle = '#0b0d10'; g.fillRect(0, 0, w, h);
    g.globalAlpha = alfa;
    const escolhida = mostrar > ate4 + 4;
    janela(mostrar, escolhida);
    const aceno = escolhida ? Math.max(0, Math.sin(Math.min(1, (mostrar - ate4) / 30) * Math.PI)) : 0;
    robo(g, rx, rchao, RH, t, aceno, lado);
    g.globalAlpha = 1;
  };
  await animar((t) => {
    const p = Math.min(t / 2300, 1);
    cena(t, Math.floor(Math.min(1, p / 0.85) * total), Math.min(1, t / 250));
    return p < 1;
  });
  trocar();
  await animar((t) => {
    const p = Math.min(t / 500, 1);
    cena(t + 2300, total, 1);
    c.style.opacity = String(1 - suave(p));
    return p < 1;
  });
  c.remove();
}

// 2. Despertar do androide: a tela fecha como pálpebras, reinicia e abre com a visão do
// robô (mira, cantos, linha de varredura e a leitura "pessoa? 97%").
async function talosOlho() {
  const { c, g, w, h } = criarTela();
  const T = textosTalos();
  const vw = document.documentElement.clientWidth || w;
  const cy = h / 2, curva = h * 0.12, PALP = '#07080a', AZUL = '#9fe3ff';
  const palpebras = (abre: number) => { // 0 = fechada, 1 = aberta
    const meia = (h / 2 + curva) * abre;
    g.fillStyle = PALP;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, cy - meia + curva); g.quadraticCurveTo(w / 2, cy - meia - curva, 0, cy - meia + curva); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(0, h); g.lineTo(w, h); g.lineTo(w, cy + meia - curva); g.quadraticCurveTo(w / 2, cy + meia + curva, 0, cy + meia - curva); g.closePath(); g.fill();
  };
  const visao = (t: number, alfa: number) => {
    g.globalAlpha = alfa; g.strokeStyle = AZUL; g.lineWidth = 2;
    const r = Math.min(vw, h) * 0.12, cx = vw / 2;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(cx - r * 1.5, cy); g.lineTo(cx - r * 0.6, cy); g.moveTo(cx + r * 0.6, cy); g.lineTo(cx + r * 1.5, cy);
    g.moveTo(cx, cy - r * 1.5); g.lineTo(cx, cy - r * 0.6); g.moveTo(cx, cy + r * 0.6); g.lineTo(cx, cy + r * 1.5); g.stroke();
    const m = 24, k = 40;
    [[m, m, 1, 1], [vw - m, m, -1, 1], [m, h - m, 1, -1], [vw - m, h - m, -1, -1]].forEach(([x, y, sx, sy]) => {
      g.beginPath(); g.moveTo(x, y + sy * k); g.lineTo(x, y); g.lineTo(x + sx * k, y); g.stroke();
    });
    const ly = (t / 4) % h;
    g.globalAlpha = alfa * 0.35; g.fillStyle = AZUL; g.fillRect(0, ly, w, 2);
    g.globalAlpha = alfa;
    g.font = `600 13px ${MONO}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = AZUL;
    g.fillText(T.leitura, m + 8, h - m - 48);
    g.globalAlpha = 1;
  };
  await animar((t) => {
    const p = Math.min(t / 700, 1);
    g.clearRect(0, 0, w, h);
    palpebras(1 - suave(p));
    return p < 1;
  });
  g.fillStyle = PALP; g.fillRect(0, 0, w, h);
  g.font = `600 13px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = AZUL;
  g.fillText(T.iteracao, vw / 2, cy);
  trocar();
  await esperar(600);
  await animar((t) => {
    const p = Math.min(t / 1400, 1);
    g.clearRect(0, 0, w, h);
    visao(t, p < 0.75 ? Math.min(1, p * 3) : (1 - p) / 0.25);
    palpebras(suave(limitar(p / 0.55)));
    return p < 1;
  });
  c.remove();
}

// 3. Subida da torre: um feixe de luz sobe do meio, se alarga devagar até cobrir tudo
// (sem piscar) e depois se desfaz de baixo para cima, com partículas subindo.
async function talosTorre() {
  const { c, g, w, h } = criarTela();
  const LUZ = '#f4efe1';
  const parts = Array.from({ length: 120 }, () => ({ x: Math.random(), y: Math.random() * h, v: 0.08 + Math.random() * 0.2, r: 1 + Math.random() * 2 }));
  const particulas = (t: number, largura: number, alfa: number) => {
    g.fillStyle = '#fffbe9';
    parts.forEach((q) => {
      const x = w / 2 + (q.x - 0.5) * largura;
      const y = (q.y - t * q.v + h * 10) % h;
      g.globalAlpha = alfa * 0.8; g.beginPath(); g.arc(x, y, q.r, 0, Math.PI * 2); g.fill();
    });
    g.globalAlpha = 1;
  };
  await animar((t) => {
    const p = Math.min(t / 1300, 1);
    const larg = 6 + suave(p) * w * 1.3;
    g.clearRect(0, 0, w, h);
    const grad = g.createLinearGradient(w / 2 - larg / 2, 0, w / 2 + larg / 2, 0);
    grad.addColorStop(0, 'rgba(244,239,225,0)'); grad.addColorStop(0.3, LUZ); grad.addColorStop(0.7, LUZ); grad.addColorStop(1, 'rgba(244,239,225,0)');
    g.globalAlpha = 0.35 + 0.65 * suave(p);
    g.fillStyle = grad; g.fillRect(w / 2 - larg / 2, 0, larg, h);
    if (p > 0.7) { g.globalAlpha = (p - 0.7) / 0.3; g.fillStyle = LUZ; g.fillRect(0, 0, w, h); }
    g.globalAlpha = 1;
    particulas(t, larg * 0.6, 1);
    return p < 1;
  });
  trocar();
  await animar((t) => {
    const p = Math.min(t / 1100, 1);
    const topo = h * (1 - suave(p)) ; // a luz some de baixo para cima
    g.clearRect(0, 0, w, h);
    const grad = g.createLinearGradient(0, topo - 120, 0, topo + 60);
    grad.addColorStop(0, LUZ); grad.addColorStop(1, 'rgba(244,239,225,0)');
    g.fillStyle = LUZ; g.fillRect(0, 0, w, Math.max(0, topo - 120));
    g.fillStyle = grad; g.fillRect(0, topo - 120, w, 180);
    particulas(t + 1300, w, 1 - p);
    return p < 1;
  });
  c.remove();
}

const EFEITOS: Record<string, () => Promise<void>> = {
  matrix, dna, helice, helices, gel, cromatograma, pixels, alinhamento, boot, crt, glitch, embaralhar,
  anel, delorean, hiperespaco, nave, portal, gta, batalha, talos, 'talos-olho': talosOlho, 'talos-torre': talosTorre,
};

// Sem ?efeito= na URL, a animação é sorteada pelo sentido da troca. A hélice com
// letras é a principal (95% das vezes); as outras dividem os 5% restantes.
const SORTEIO: Record<'paraTerminal' | 'paraNormal', [string, number][]> = {
  paraTerminal: [['helice', 95], ['boot', 2.5], ['glitch', 2.5]], // tecnologia
  paraNormal: [['helice', 95], ['gel', 5 / 3], ['alinhamento', 5 / 3], ['cromatograma', 5 / 3]], // biologia
  // Aprovadas e guardadas, fora do sorteio por enquanto: helices, hiperespaco, portal.
};
function sortear() {
  const lista = SORTEIO[raiz.dataset.modo === 'terminal' ? 'paraNormal' : 'paraTerminal'];
  let r = Math.random() * lista.reduce((s, [, peso]) => s + peso, 0);
  for (const [nome, peso] of lista) { r -= peso; if (r <= 0) return nome; }
  return lista[0][0];
}

let animando = false;
botao?.addEventListener('click', async () => {
  if (animando) return;
  const efeito = new URLSearchParams(location.search).get('efeito') ?? sortear();
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  animando = true;
  try {
    if (reduz) trocar();
    else if (EFEITOS[efeito]) await EFEITOS[efeito]();
    else if (doc.startViewTransition) await porTransicao(efeito === 'cortina' ? 'cortina' : 'circulo');
    else trocar();
  } catch {
    document.querySelectorAll('body > canvas[aria-hidden]').forEach((c) => c.remove());
  } finally {
    animando = false;
  }
});
marcar();
