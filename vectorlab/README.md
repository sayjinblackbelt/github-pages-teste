# VectorLab

Editor gráfico vetorial gratuito, executado diretamente no navegador e hospedado no GitHub Pages.

## Acesso
https://sayjinblackbelt.github.io/github-pages-teste/vectorlab/

## MVP 1.0

- Prancheta com dimensões personalizadas.
- Ferramentas de seleção, retângulo, elipse, linha, polígono e texto.
- Seleção e movimentação de objetos.
- Preenchimento, contorno, espessura e opacidade.
- Propriedades geométricas (posição e dimensões).
- Lista de objetos, seleção por camada e alteração da ordem.
- Duplicar, excluir, desfazer e refazer.
- Zoom, ajuste à prancheta e grade visual.
- Abrir SVG e salvar SVG.
- Exportar PNG.
- Salvamento automático local no navegador.

## Recursos da etapa 1.1\n\n- Redimensionamento por alças nos cantos.\n- Seleção múltipla com Shift + clique.\n- Movimento, duplicação e exclusão de múltiplos objetos.\n- Alinhamento horizontal e vertical usando o primeiro selecionado como referência.\n- Edição de conteúdo, família, tamanho, negrito e itálico dos textos.\n\n## Arquitetura

- HTML5, CSS3 e JavaScript nativo.
- SVG como estrutura vetorial e formato principal.
- Canvas API para exportação PNG.
- localStorage para recuperação local.
- Sem backend, conta ou dependências pagas.

## Limitações conhecidas do MVP

- O importador SVG prioriza formas básicas e texto. Elementos path, filtros, máscaras, símbolos, clipping e recursos SVG avançados não são convertidos para objetos editáveis nesta versão.
- A ferramenta de texto cria objetos simples; edição tipográfica avançada ainda não está disponível.
- O redimensionamento por alças, nós Bézier, agrupamento, gradientes e operações booleanas ficam para versões futuras.
- Os projetos salvos automaticamente ficam no armazenamento do navegador e não sincronizam entre dispositivos. Use Salvar SVG para manter uma cópia.

## Roadmap

1.1 — Redimensionamento por alças, seleção múltipla, alinhamento e edição tipográfica.
1.2 — Curvas Bézier, nós, agrupamento e gradientes.
1.3 — Camadas avançadas, guias, réguas, encaixe e exportação de impressão.
2.0 — Operações booleanas, máscaras, vetorização e recursos avançados.

## Desenvolvimento

Projeto estático: abra `index.html` em um navegador moderno ou publique a pasta `vectorlab/` pelo GitHub Pages.
