import { defineConfig } from 'astro/config';

// Site pessoal em alefjan.github.io (GitHub Pages, repo alefjan/alefjan.github.io).
// Idiomas: pt (padrão, sem prefixo), en, es e zh (chinês simplificado, lang="zh-Hans").
// Por enquanto só o pt tem conteúdo; os outros entram depois que o visual for aprovado.
export default defineConfig({
  site: 'https://alefjan.github.io',
  trailingSlash: 'always',
  i18n: {
    locales: ['pt', 'en', 'es', 'zh'],
    defaultLocale: 'pt',
    routing: { prefixDefaultLocale: false },
  },
});
