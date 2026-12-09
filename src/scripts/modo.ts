// Botão >_ : liga e desliga o modo terminal, com animação.
// Efeito padrão: "circulo". Para testar outros: ?efeito=<nome> (lista em EFEITOS, no fim).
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

// Mitose: uma célula cresce do centro e cobre o site; depois ela se divide em duas
// (o sulco aperta em cima e embaixo primeiro) e as metades se afastam.
async function mitose() {
  const pal = paleta();
  const { c, g, w, h } = criarTela();
  const cx = w / 2, cy = h / 2, R = Math.hypot(cx, cy) + 10;
  const m = Math.min(w, h);
  const cromos = Array.from({ length: 12 }, (_, i) => ({ x: (Math.random() - 0.5) * m * 0.6, y: (Math.random() - 0.5) * m * 0.6, ya: ((i + 0.5) / 12 - 0.5) * m * 0.55, b: base() }));
  g.font = `700 16px ${MONO}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  await animar((t) => {
    const p = Math.min(t / 650, 1);
    const r = suave(p) * R;
    g.clearRect(0, 0, w, h);
    g.fillStyle = pal.fundo;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = pal.bases.A; g.lineWidth = 3; g.stroke();
    cromos.forEach((k) => {
      if (Math.hypot(k.x, k.y) < r - 20) { g.fillStyle = pal.bases[k.b]; g.fillText(k.b + PARES[k.b], cx + k.x, cy + k.y); }
    });
    return p < 1;
  });
  trocar();
  const rx = m * 0.28, ry = h * 0.56;
  await animar((t) => {
    const p = Math.min(t / 1200, 1);
    const junta = suave(limitar(p / 0.3)); // cromossomos vão para o meio
    const d = suave(limitar((p - 0.2) / 0.8)) * (w / 2 + rx + 10);
    g.clearRect(0, 0, w, h);
    g.fillStyle = pal.fundo;
    g.fillRect(0, 0, Math.max(0, cx - d), h);
    g.fillRect(Math.min(w, cx + d), 0, w, h);
    g.beginPath(); g.ellipse(cx - d, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(cx + d, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = pal.bases.A; g.lineWidth = 3;
    g.beginPath(); g.ellipse(cx - d, cy, rx, ry, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
    g.beginPath(); g.ellipse(cx + d, cy, rx, ry, 0, Math.PI / 2, Math.PI * 1.5); g.stroke();
    cromos.forEach((k) => {
      const y = cy + k.y + (k.ya - k.y) * junta;
      const afasta = 14 + Math.abs(k.x) * (1 - junta);
      g.fillStyle = pal.bases[k.b]; g.fillText(k.b, cx + k.x * (1 - junta) - afasta * junta - d - 14 * junta * (d > 0 ? 1 : 0), y);
      g.fillStyle = pal.bases[PARES[k.b]]; g.fillText(PARES[k.b], cx + k.x * (1 - junta) + afasta * junta + d + 14 * junta * (d > 0 ? 1 : 0), y);
    });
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

// PCR: as cópias dobram a cada ciclo (1, 2, 4, 8...) até cobrir a tela.
async function pcr() {
  const pal = paleta();
  const { c, g, w, h } = criarTela();
  const tam = 20;
  const { N, pos } = grade(w, h, tam);
  const ordem = embaralhada(N);
  const letras = Array.from({ length: N }, base);
  const ciclos = Math.ceil(Math.log2(N));
  const lingua = (raiz.lang || 'pt').slice(0, 2);
  const [rCiclo, rCopias] = ({ en: ['cycle', 'copies'], es: ['ciclo', 'copias'], zh: ['循环', '拷贝'] } as Record<string, string[]>)[lingua] ?? ['ciclo', 'cópias'];
  g.font = `700 12px ${MONO}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const celula = (k: number, nova: boolean) => {
    const i = ordem[k];
    const [x, y] = pos(i);
    g.fillStyle = pal.fundo; g.fillRect(x, y, tam, tam);
    g.globalAlpha = nova ? 1 : 0.3;
    g.fillStyle = pal.bases[letras[i]]; g.fillText(letras[i], x + tam / 2, y + tam / 2 + 1);
    g.globalAlpha = 1;
  };
  let feitas = 0, antes = 0;
  await animar((t) => {
    const p = Math.min(t / 1100, 1);
    const ciclo = Math.min(ciclos, Math.floor(p * (ciclos + 1)));
    const total = Math.min(N, 2 ** ciclo);
    if (total > feitas) {
      for (let k = antes; k < feitas; k++) celula(k, false);
      for (let k = feitas; k < total; k++) celula(k, true);
      antes = feitas; feitas = total;
    }
    g.font = `700 13px ${MONO}`;
    g.textAlign = 'left';
    const texto = `PCR · ${rCiclo} ${ciclo} · ${total} ${rCopias}`;
    g.fillStyle = pal.fundo; g.fillRect(12, h - 40, g.measureText(texto).width + 20, 28);
    g.fillStyle = pal.claro; g.fillText(texto, 22, h - 26);
    g.font = `700 12px ${MONO}`;
    g.textAlign = 'center';
    return p < 1;
  });
  for (let k = antes; k < N; k++) celula(k, false);
  trocar();
  const saida = embaralhada(N);
  let limpas = 0;
  await animar((t) => {
    const p = Math.min(t / 800, 1);
    const total = p >= 1 ? N : Math.min(N, Math.floor(2 ** (p * (ciclos + 1))) - 1);
    for (let k = limpas; k < total; k++) { const [x, y] = pos(saida[k]); g.clearRect(x, y, tam, tam); }
    limpas = Math.max(limpas, total);
    return p < 1;
  });
  c.remove();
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

const EFEITOS: Record<string, () => Promise<void>> = {
  matrix, dna, helice, helices, gel, cromatograma, mitose, pcr, pixels, alinhamento, boot, crt, glitch, embaralhar,
};

let animando = false;
botao?.addEventListener('click', async () => {
  if (animando) return;
  const efeito = new URLSearchParams(location.search).get('efeito') ?? 'circulo';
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
