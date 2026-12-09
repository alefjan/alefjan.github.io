# alefjan.github.io — portfólio

Site em Astro. Estudo e decisões em `../ESTUDO-PORTFOLIO.md`.

- Conteúdo: `src/conteudo/pt.ts` (fonte; nível 1 = só o que já é público). `publicos` define em que versão cada item aparece e em que ordem.
- Páginas: `/` (geral, com seletor "Ver como"; aceita `?v=dados|bioinfo|biodiv`) e os links travados `/dados/`, `/bioinfo/`, `/biodiversidade/` (sem seletor).
- Idiomas configurados (pt, en, es, zh = chinês simplificado); só o pt tem conteúdo por enquanto.

```
npm install
npm run dev      # http://localhost:4321
npm run build    # gera dist/
```

Falta: traduções, deploy no GitHub Pages (repo `alefjan/alefjan.github.io`), trocar o link do @biodiverbrasil pelo site quando `biodiverbrasil.com.br` estiver no ar.
