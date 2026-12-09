import * as pt from './pt';
import * as en from './en';
import * as es from './es';
import * as zh from './zh';

export const conteudos = { pt, en, es, zh };
export type Lingua = keyof typeof conteudos;

// Ordem e rótulo do seletor de idioma.
export const linguas: { id: Lingua; rotulo: string }[] = [
  { id: 'pt', rotulo: 'PT' },
  { id: 'en', rotulo: 'EN' },
  { id: 'es', rotulo: 'ES' },
  { id: 'zh', rotulo: '中文' },
];

// Textos do "terminal" (visual A): nomes de arquivo das abas e comandos.
export const terminal: Record<Lingua, {
  arquivos: Record<pt.Versao, string>;
  cargo: string;
  sobre: string;
  modo: string;
}> = {
  pt: { arquivos: { geral: 'portfolio.md', dados: 'dados.py', bioinfo: 'bioinfo.sh', biodiv: 'biodiversidade.R' }, cargo: 'cargo.txt', sobre: 'sobre.txt', modo: 'Modo terminal' },
  en: { arquivos: { geral: 'portfolio.md', dados: 'data.py', bioinfo: 'bioinfo.sh', biodiv: 'biodiversity.R' }, cargo: 'role.txt', sobre: 'about.txt', modo: 'Terminal mode' },
  es: { arquivos: { geral: 'portafolio.md', dados: 'datos.py', bioinfo: 'bioinfo.sh', biodiv: 'biodiversidad.R' }, cargo: 'cargo.txt', sobre: 'sobre.txt', modo: 'Modo terminal' },
  zh: { arquivos: { geral: 'portfolio.md', dados: 'data.py', bioinfo: 'bioinfo.sh', biodiv: 'biodiversity.R' }, cargo: 'role.txt', sobre: 'about.txt', modo: '终端模式' },
};

export function caminho(lingua: Lingua, versao: pt.Versao): string {
  return conteudos[lingua].versoes.find((v) => v.id === versao)!.caminho;
}
