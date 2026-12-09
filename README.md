# alefjan.github.io — portfólio

Site em Astro. Estudo e decisões em `../ESTUDO-PORTFOLIO.md`.

- Conteúdo: `src/conteudo/pt.ts` (fonte; nível 1 = só o que já é público). `publicos` define em que versão cada item aparece e em que ordem.
- Páginas: `/` (geral; sem seletor desde 09/12 — o componente ainda aceita `seletor` se um dia voltar) e os links `/dados/`, `/bioinfo/`, `/biodiversidade/` (sem seletor).
- Idiomas configurados (pt, en, es, zh = chinês simplificado); só o pt tem conteúdo por enquanto.

```
npm install
npm run dev      # http://localhost:4321
npm run build    # gera dist/
```

No ar em https://alefjan.github.io (repo `alefjan/alefjan.github.io`; o workflow `.github/workflows/deploy.yml` publica a cada push na `main`). Conteúdo em `src/conteudo/{pt,en,es,zh}.ts` (mesma forma; ao mudar o pt, mudar os outros). Falta: trocar o link do @biodiverbrasil pelo site quando `biodiverbrasil.com.br` estiver no ar.
