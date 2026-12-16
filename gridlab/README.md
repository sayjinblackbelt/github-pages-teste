# GridLab — MVP 1.0

Planilha web gratuita, estática e executada no navegador.

## Recursos
- Grade editável com 100 linhas e 20 colunas visíveis.
- Múltiplas planilhas por arquivo.
- Importação de Excel (.xlsx/.xls) e CSV/TSV.
- Exportação de todas as abas para Excel (.xlsx).
- Exportação da aba ativa para CSV.
- Fórmulas básicas: operações aritméticas e referências de células.
- Funções: SOMA, MÉDIA, MÍNIMO, MÁXIMO e CONT.NÚM (também aliases em inglês).
- Negrito e alinhamento central por célula.
- Salvamento automático local via localStorage.

## Uso
Abra o endereço do GitHub Pages, edite as células, ou use **Abrir arquivo** para carregar uma planilha existente. Use **Exportar Excel** para baixar um arquivo .xlsx.

## Privacidade e limites
O conteúdo é processado no navegador e salvo no armazenamento local do navegador. Nenhuma conta ou backend é necessário. A biblioteca SheetJS Community Edition é carregada de uma CDN; por isso, a primeira abertura requer conexão à internet. Depois de carregada, a planilha funciona localmente na aba aberta.

O MVP não reproduz integralmente o Excel: macros/VBA, tabelas dinâmicas, gráficos, validações complexas, comentários, estilos avançados, fórmulas externas e recursos proprietários podem não ser preservados. Formatação e fórmulas avançadas de arquivos importados podem sofrer alterações. Sempre mantenha uma cópia do arquivo original.

## Endereço previsto
https://sayjinblackbelt.github.io/github-pages-teste/gridlab/

## Tecnologia
HTML, CSS, JavaScript e SheetJS Community Edition para leitura/gravação de arquivos de planilha.
