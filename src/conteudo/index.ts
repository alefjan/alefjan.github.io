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

export function caminho(lingua: Lingua, versao: pt.Versao): string {
  return conteudos[lingua].versoes.find((v) => v.id === versao)!.caminho;
}
