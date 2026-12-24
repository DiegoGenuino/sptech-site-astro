# Proposta não oficial de site para a SPTech (Astro)

Projeto de estudante. Não é o site da SPTech e não recolhe dados.

## Rodar

Precisa de Node 22.23.4 ou mais novo.

    npm install
    npm run dev      # abre em http://localhost:4321
    npm run build    # gera o site pronto na pasta dist

## Onde fica cada coisa

- `src/content/`: o conteúdo que um CMS pode editar, um arquivo JSON por item
  (cursos, mensalidades, parceiras, perguntas, processo seletivo, estágio, contatos, documentos, pós e história).
- `src/content.config.ts`: os campos de cada tipo de conteúdo. O build falha se faltar algum.
- `src/pages/`: uma página por endereço. Os textos fixos ficam aqui.
- `src/components/` e `src/layouts/`: peças repetidas, topo e rodapé.
- `src/styles/` e `src/scripts/`: visual, alto contraste, menu e animações.
- `public/img/`: fotos, flyers e logos.

Nenhum CMS está ligado ainda.

As animações ficam desligadas para quem pede menos movimento no computador ou no navegador.
