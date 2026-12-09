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

// Rastros de fogo e salto no tempo (inspirado em De Volta para o Futuro).
async function delorean() {
  const { c, g, w, h } = criarTela();
  const FUNDO = '#05060a';
  const ys = [h * 0.74, h * 0.82];
  const lingua = (raiz.lang || 'pt').slice(0, 2);
  const rotulo = ({ en: 'DESTINATION', es: 'DESTINO', zh: '目的地' } as Record<string, string>)[lingua] ?? 'DESTINO';
  const data = new Date().toLocaleDateString(raiz.lang || 'pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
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
  const painel = (alfa: number) => {
    g.globalAlpha = alfa;
    g.font = `700 13px ${MONO}`;
    const larg = Math.max(220, g.measureText(data).width * 1.6 + 40);
    const x = w / 2 - larg / 2, y = h * 0.3;
    g.fillStyle = '#16181d'; g.fillRect(x, y, larg, 84);
    g.strokeStyle = '#555b66'; g.lineWidth = 2; g.strokeRect(x, y, larg, 84);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#c9ced8'; g.fillText(rotulo, w / 2, y + 18);
    g.font = `700 26px ${MONO}`;
    g.fillStyle = '#ff3b30'; g.shadowColor = '#ff3b30'; g.shadowBlur = 12;
    g.fillText(data, w / 2, y + 52);
    g.shadowBlur = 0; g.globalAlpha = 1;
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
    const p = Math.min(t / 900, 1);
    const frente = suave(p) * (w + 60);
    g.clearRect(0, 0, w, h);
    g.globalAlpha = Math.min(1, p * 1.6); g.fillStyle = FUNDO; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    painel(Math.min(1, p * 2));
    fogo(Math.min(frente, w), 1);
    g.fillStyle = '#e8f4ff'; g.shadowColor = '#6fb7ff'; g.shadowBlur = 30;
    for (const y of ys) { g.beginPath(); g.arc(frente, y - 6, 10, 0, Math.PI * 2); g.fill(); }
    g.shadowBlur = 0;
    return p < 1;
  });
  await animar((t) => { // clarão com raios
    const p = Math.min(t / 260, 1);
    g.fillStyle = FUNDO; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++) raio();
    g.globalAlpha = p; g.fillStyle = '#f4faff'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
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

// Teletransporte (inspirado em Star Trek): o site se desfaz em brilhos e volta.
async function teletransporte() {
  const { c, g, w, h } = criarTela();
  const N = Math.min(900, Math.floor((w * h) / 1500));
  const brilhos = Array.from({ length: N }, () => ({ x: Math.random() * w, y: Math.random() * h, f: Math.random() * 6.28, v: 0.01 + Math.random() * 0.02, s: 0.8 + Math.random() * 1.8, ouro: Math.random() < 0.35 }));
  const desenhar = (t: number, forca: number) => {
    brilhos.forEach((b) => {
      const a = forca * (0.5 + 0.5 * Math.sin(t * b.v + b.f));
      if (a < 0.05) return;
      g.globalAlpha = a;
      g.fillStyle = b.ouro ? '#ffd98a' : '#bfe6ff';
      g.fillRect(b.x - b.s / 2, b.y - b.s * 2, b.s, b.s * 4);
      g.fillRect(b.x - b.s * 2, b.y - b.s / 2, b.s * 4, b.s);
    });
    g.globalAlpha = 1;
  };
  await animar((t) => {
    const p = Math.min(t / 900, 1);
    g.clearRect(0, 0, w, h);
    g.globalAlpha = suave(p); g.fillStyle = '#02040a'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    desenhar(t, Math.sin((Math.PI * p) / 2));
    return p < 1;
  });
  trocar();
  await animar((t) => {
    const p = Math.min(t / 900, 1);
    g.clearRect(0, 0, w, h);
    g.globalAlpha = 1 - suave(p); g.fillStyle = '#02040a'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    desenhar(t + 900, Math.cos((Math.PI * p) / 2));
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

// Painéis inclinados com pôr do sol neon (no clima de GTA VI).
async function neon() {
  const { c, g, w, h } = criarTela();
  const inc = h * 0.35, n = 5;
  const bw = (w + inc) / n + 2;
  const degrade = g.createLinearGradient(0, 0, 0, h);
  degrade.addColorStop(0, '#2b0f4c'); degrade.addColorStop(0.45, '#ff3d8b'); degrade.addColorStop(0.75, '#ff8a3d'); degrade.addColorStop(1, '#ffd166');
  const tons = ['#00000000', '#00000022', '#00000044', '#00000011', '#00000033'];
  const painel = (i: number, dx: number) => {
    const x0 = -inc + i * (bw - 2) + dx;
    g.beginPath();
    g.moveTo(x0 + inc, 0); g.lineTo(x0 + inc + bw, 0); g.lineTo(x0 + bw, h); g.lineTo(x0, h); g.closePath();
    g.fillStyle = degrade; g.fill();
    g.fillStyle = tons[i]; g.fill();
  };
  const nome = () => {
    g.font = `italic 800 ${Math.min(64, w / 11)}px 'Space Grotesk', system-ui, sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 6; g.strokeStyle = '#120420'; g.strokeText('portfolio.md', w / 2, h / 2);
    g.fillStyle = '#fff4fb'; g.fillText('portfolio.md', w / 2, h / 2);
  };
  await animar((t) => {
    const p = Math.min(t / 800, 1);
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < n; i++) painel(i, (1 - suave(limitar((p - i * 0.1) / 0.6))) * (w + inc * 2));
    if (p > 0.7) { g.globalAlpha = (p - 0.7) / 0.3; nome(); g.globalAlpha = 1; }
    return p < 1;
  });
  trocar();
  await esperar(250);
  await animar((t) => {
    const p = Math.min(t / 800, 1);
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < n; i++) painel(i, -suave(limitar((p - (n - 1 - i) * 0.1) / 0.6)) * (w + inc * 2));
    return p < 1;
  });
  c.remove();
}

// Peças de quatro quadrados encaixando até cobrir a tela (inspirado em The Talos Principle).
async function talos() {
  const { c, g, w, h } = criarTela();
  const tam = Math.max(28, Math.min(44, Math.floor(Math.min(w, h) / 12)));
  const nx = Math.ceil(w / tam), ny = Math.ceil(h / tam);
  const bases = [[[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]],
    [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[2, 0], [0, 1], [1, 1], [2, 1]]];
  const formas: number[][][] = [];
  const vistos = new Set<string>();
  for (const b of bases) {
    let f = b;
    for (let r = 0; r < 4; r++) {
      f = f.map(([x, y]) => [-y, x]);
      const mx = Math.min(...f.map((q) => q[0])), my = Math.min(...f.map((q) => q[1]));
      const norm = f.map(([x, y]) => [x - mx, y - my]).sort((a, b2) => a[1] - b2[1] || a[0] - b2[0]);
      const k = JSON.stringify(norm);
      if (!vistos.has(k)) { vistos.add(k); formas.push(norm); }
    }
  }
  const livre = Array.from({ length: ny }, () => Array(nx).fill(true));
  const cores = ['#5ee05e', '#ffd23f', '#ff4b4b', '#c9c9c9', '#5ec8ff'];
  const pecas: { cels: number[][]; cor: string }[] = [];
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    if (!livre[y][x]) continue;
    let cels: number[][] = [[x, y]];
    for (const i of embaralhada(formas.length)) {
      const f = formas[i];
      const dx = x - f[0][0], dy = y - f[0][1];
      const pos = f.map(([a, b]) => [a + dx, b + dy]);
      if (pos.every(([a, b]) => a >= 0 && a < nx && b < ny && livre[b][a])) { cels = pos; break; }
    }
    cels.forEach(([a, b]) => { livre[b][a] = false; });
    pecas.push({ cels, cor: cores[Math.floor(Math.random() * cores.length)] });
  }
  const ESCURO = '#0a0c10';
  const desenhar = (pc: { cels: number[][]; cor: string }, alfa: number, dy: number) => {
    pc.cels.forEach(([a, b]) => { g.fillStyle = ESCURO; g.fillRect(a * tam, b * tam + dy, tam, tam); });
    g.globalAlpha = alfa;
    pc.cels.forEach(([a, b]) => {
      g.fillStyle = pc.cor; g.fillRect(a * tam + 3, b * tam + 3 + dy, tam - 6, tam - 6);
      g.fillStyle = ESCURO; g.globalAlpha = alfa * 0.45; g.fillRect(a * tam + 9, b * tam + 9 + dy, tam - 18, tam - 18); g.globalAlpha = alfa;
    });
    g.globalAlpha = 1;
  };
  const ordem = embaralhada(pecas.length);
  await animar((t) => {
    const p = Math.min(t / 900, 1);
    g.clearRect(0, 0, w, h);
    ordem.forEach((k, j) => {
      const q = limitar((p * 1.3 - (j / pecas.length) * 1.0) / 0.3);
      if (q > 0) desenhar(pecas[k], q, -(1 - suave(q)) * 24);
    });
    return p < 1;
  });
  trocar();
  const saida = embaralhada(pecas.length);
  await animar((t) => {
    const p = Math.min(t / 800, 1);
    g.clearRect(0, 0, w, h);
    saida.forEach((k, j) => {
      const q = limitar((p * 1.3 - (j / pecas.length) * 1.0) / 0.3);
      if (q < 1) desenhar(pecas[k], 1 - q, -suave(q) * 24);
    });
    return p < 1;
  });
  c.remove();
}

// Início de batalha (no clima dos jogos de Pokémon): a tela pisca e faixas
// fecham alternando os lados.
async function batalha() {
  const { c, g, w, h } = criarTela();
  const n = 14, alt = h / n;
  await animar((t) => { // três piscadas
    const p = Math.min(t / 420, 1);
    g.clearRect(0, 0, w, h);
    if (Math.floor(p * 6) % 2 === 0 && p < 1) { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, 0, w, h); }
    return p < 1;
  });
  const faixas = (fechar: boolean) => animar((t) => {
    const p = Math.min(t / 650, 1);
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#0b0b0f';
    for (let i = 0; i < n; i++) {
      const q = suave(limitar((p - (i / n) * 0.3) / 0.7));
      const larg = (fechar ? q : 1 - q) * w;
      g.fillRect(i % 2 ? w - larg : 0, Math.floor(i * alt), larg, Math.ceil(alt) + 1);
    }
    return p < 1;
  });
  await faixas(true);
  trocar();
  await esperar(120);
  await faixas(false);
  c.remove();
}

const EFEITOS: Record<string, () => Promise<void>> = {
  matrix, dna, helice, helices, gel, cromatograma, mitose, pcr, pixels, alinhamento, boot, crt, glitch, embaralhar,
  anel, delorean, hiperespaco, teletransporte, portal, neon, talos, batalha,
};

// Sem ?efeito= na URL, a animação é sorteada pelo sentido da troca. A hélice com
// letras é a principal (metade das vezes); o resto divide a outra metade.
const SORTEIO: Record<'paraTerminal' | 'paraNormal', [string, number][]> = {
  paraTerminal: [['helice', 4], ['boot', 2], ['glitch', 2]], // tecnologia
  paraNormal: [['helice', 4], ['gel', 4 / 3], ['alinhamento', 4 / 3], ['cromatograma', 4 / 3]], // biologia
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
