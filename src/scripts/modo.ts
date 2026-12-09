// Botão >_ : liga e desliga o modo terminal, com animação.
// Efeito padrão: "circulo". Para testar outros: ?efeito=cortina | matrix | dna
//
// Dois mecanismos, ambos sem deixar elementos "pela metade":
// - circulo / cortina: View Transitions. O navegador anima imagens do site antes/depois
//   por cima da página; o site real já está trocado por baixo.
// - matrix / dna: uma tela (canvas) cobre a página, a troca acontece escondida
//   embaixo dela e depois a tela se desfaz revelando o site novo. Enquanto a tela
//   existe, ela bloqueia os cliques.
// Sem suporte ou com "reduzir movimento": troca na hora.

const raiz = document.documentElement;
const botao = document.querySelector<HTMLButtonElement>('.pf .modo');
const FUNDO = '#0a0f1c';
const BASES: Record<string, string> = { A: '#34d399', C: '#60a5fa', G: '#fbbf24', T: '#f472b6' };
const PARES: Record<string, string> = { A: 'T', T: 'A', C: 'G', G: 'C' };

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

// ---------- efeitos em canvas (cobre, troca, descobre) ----------
function criarTela() {
  const c = document.createElement('canvas');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = innerWidth * dpr;
  c.height = innerHeight * dpr;
  Object.assign(c.style, { position: 'fixed', inset: '0', width: innerWidth + 'px', height: innerHeight + 'px', zIndex: '9999', cursor: 'progress' });
  c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  const g = c.getContext('2d')!;
  g.scale(dpr, dpr);
  return { c, g, w: innerWidth, h: innerHeight };
}

function animar(passo: (t: number) => boolean): Promise<void> {
  return new Promise((fim) => {
    const t0 = performance.now();
    const quadro = (agora: number) => (passo(agora - t0) ? requestAnimationFrame(quadro) : fim());
    requestAnimationFrame(quadro);
  });
}

const base = () => 'ACGT'[Math.floor(Math.random() * 4)];

// Chuva de letras A, C, G e T (estilo Matrix): as colunas descem cobrindo o site,
// a troca acontece embaixo, e uma segunda chuva desce limpando e revelando o site novo.
async function matrix() {
  const { c, g, w, h } = criarTela();
  const tam = 16;
  const cols = Math.ceil(w / tam);
  const nova = () => Array.from({ length: cols }, () => { const y0 = -Math.random() * h * 0.5; return { y0, y: y0, v: 0.9 + Math.random() * 1.1 }; });
  g.font = `600 ${tam - 2}px "JetBrains Mono", monospace`;
  g.textAlign = 'center';
  const DUR = 650; // ms por fase (ajustado pela velocidade de cada coluna)
  const correr = (gotas: ReturnType<typeof nova>, cobrir: boolean) => animar((t) => {
    let falta = false;
    gotas.forEach((d, i) => {
      d.y = d.y0 + (t / DUR) * d.v * h * 1.6;
      const x = i * tam;
      const ate = Math.min(d.y, h);
      if (ate > 0) {
        if (cobrir) { g.fillStyle = FUNDO; g.fillRect(x, 0, tam, ate); }
        else g.clearRect(x, 0, tam, ate);
      }
      if (d.y < h + tam * 8) {
        falta = true;
        // rastro de letras na ponta da gota
        for (let k = 0; k < 8; k++) {
          const yy = d.y - k * tam;
          if (yy < 0 || yy > h + tam) continue;
          if (!cobrir) { g.fillStyle = FUNDO; g.fillRect(x, yy - tam + 3, tam, tam); }
          const b = base();
          g.globalAlpha = k === 0 ? 1 : 0.85 - k * 0.1;
          g.fillStyle = k === 0 ? '#e6ffe9' : BASES[b];
          g.fillText(b, x + tam / 2, yy);
          g.globalAlpha = 1;
        }
      }
    });
    return falta;
  });
  await correr(nova(), true);
  trocar();
  await correr(nova(), false);
  c.remove();
}

// Dupla hélice de DNA girando que desce pela tela: na ida cobre o site (com os
// pares de bases), a troca acontece embaixo, e na volta a hélice desce de novo
// revelando o site novo acima dela.
async function dna() {
  const { c, g, w, h } = criarTela();
  const alt = Math.min(140, h * 0.22); // altura da faixa da hélice
  const passo = 22; // distância entre pares de bases
  const pares = Array.from({ length: Math.ceil(w / passo) + 2 }, () => base());
  const DUR = 900;
  const desenharHelice = (meio: number, t: number) => {
    const amp = alt / 2 - 8;
    const fase = t / 180;
    g.lineCap = 'round';
    pares.forEach((b, i) => {
      const x = i * passo;
      const ang = x / 60 + fase;
      const y1 = meio + Math.sin(ang) * amp;
      const y2 = meio - Math.sin(ang) * amp;
      const frente = Math.cos(ang) > 0;
      g.lineWidth = 3;
      g.strokeStyle = BASES[b];
      g.beginPath(); g.moveTo(x, y1); g.lineTo(x, meio); g.stroke();
      g.strokeStyle = BASES[PARES[b]];
      g.beginPath(); g.moveTo(x, meio); g.lineTo(x, y2); g.stroke();
      g.fillStyle = frente ? '#e6ebf5' : '#9aa7c2';
      g.beginPath(); g.arc(x, y1, frente ? 4.5 : 3, 0, Math.PI * 2); g.fill();
      g.fillStyle = frente ? '#9aa7c2' : '#e6ebf5';
      g.beginPath(); g.arc(x, y2, frente ? 3 : 4.5, 0, Math.PI * 2); g.fill();
    });
  };
  const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const fase = (cobrir: boolean, t0: number) => animar((t) => {
    const p = Math.min(t / DUR, 1);
    const meio = -alt / 2 + ease(p) * (h + alt);
    if (cobrir) {
      g.fillStyle = FUNDO; g.fillRect(0, 0, w, Math.max(0, meio));
    } else {
      g.clearRect(0, 0, w, Math.max(0, meio - alt / 2));
      g.fillStyle = FUNDO; g.fillRect(0, Math.max(0, meio - alt / 2), w, h);
    }
    g.fillStyle = FUNDO; g.fillRect(0, meio - alt / 2, w, alt);
    desenharHelice(meio, t + t0);
    return p < 1;
  });
  await fase(true, 0);
  trocar();
  await fase(false, DUR);
  c.remove();
}

let animando = false;
botao?.addEventListener('click', async () => {
  if (animando) return;
  const efeito = new URLSearchParams(location.search).get('efeito') ?? 'circulo';
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  animando = true;
  try {
    if (reduz) trocar();
    else if (efeito === 'matrix') await matrix();
    else if (efeito === 'dna') await dna();
    else if (doc.startViewTransition) await porTransicao(efeito === 'cortina' ? 'cortina' : 'circulo');
    else trocar();
  } finally {
    animando = false;
  }
});
marcar();
