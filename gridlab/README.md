# GridLab — MVP 1.2

Planilha web gratuita, estática e executada no navegador.

## Recursos
- Grade editável com 100 linhas e 20 colunas visíveis.
- Múltiplas planilhas por arquivo.
- Importação de Excel (.xlsx/.xls) e CSV/TSV.
- Exportação de todas as abas para Excel (.xlsx).
- Exportação da aba ativa para CSV.
- Fórmulas básicas: operações aritméticas e referências de células.
- Funções: SOMA, MÉDIA, MÍNIMO, MÁXIMO, CONT.NÚM, SE, PROCV, CONT.SE e SOMASE (também aliases em inglês).
- Comparações lógicas: =, <>, !=, <, >, <= e >=.
- Critérios de texto e numéricos em CONT.SE e SOMASE.
- PROCV com busca exata por padrão e busca aproximada opcional com VERDADEIRO.
- Formatação por célula: negrito, alinhamento central, cor de preenchimento, cor do texto e bordas.
- Formatos de exibição: geral, moeda (R$), porcentagem e data.
- Preferências de formatação salvas automaticamente no navegador.
- Salvamento automático local via localStorage.

## Guia de Navegação
A página apresenta um acesso destacado ao guia de navegação no topo, separado das abas de trabalho. O guia explica o uso da Planilha, do Guia de Fórmulas e do Guia de Tabelas, com atalhos diretos para cada área.

## Guia de Tabelas
A interface oferece uma aba didática com passos para organizar dados em linhas e colunas, exemplo de tabela e boas práticas. Filtros, ordenação e tabelas estruturadas ainda não fazem parte do editor.

## Guia de Fórmulas
A interface inclui uma aba separada com explicações simples, exemplos prontos para copiar, operadores de comparação e referências de células.

## Exemplos de fórmulas
- `=SE(A1>=7;"Aprovado";"Revisar")`
- `=PROCV(E2;A2:C20;3;FALSO)`
- `=CONT.SE(B2:B20;"Aprovado")`
- `=SOMASE(A2:A20;">10";B2:B20)`

As fórmulas são uma implementação simplificada: não há compatibilidade integral com a linguagem de fórmulas do Excel.

## Uso
Abra o endereço do GitHub Pages, edite as células, ou use **Abrir arquivo** para carregar uma planilha existente. Use **Exportar Excel** para baixar um arquivo .xlsx.

## Privacidade e limites
O conteúdo é processado no navegador e salvo no armazenamento local do navegador. Nenhuma conta ou backend é necessário. A biblioteca SheetJS Community Edition é carregada de uma CDN; por isso, a primeira abertura requer conexão à internet. Depois de carregada, a planilha funciona localmente na aba aberta.

O MVP não reproduz integralmente o Excel: macros/VBA, tabelas dinâmicas, gráficos, validações complexas, comentários, estilos avançados, fórmulas externas e recursos proprietários podem não ser preservados. A formatação aplicada no GridLab é mantida no armazenamento local do navegador, mas não é gravada no arquivo Excel exportado pela versão atual da biblioteca SheetJS Community Edition. CSV não preserva formatação. Formatação e fórmulas avançadas de arquivos importados podem sofrer alterações. Sempre mantenha uma cópia do arquivo original.

## Endereço previsto
https://sayjinblackbelt.github.io/github-pages-teste/gridlab/

## Tecnologia
HTML, CSS, JavaScript e SheetJS Community Edition para leitura/gravação de arquivos de planilha.


### Abas de planilha
Use **＋ Nova aba** ao lado das abas inferiores para criar páginas dentro do mesmo arquivo. Cada aba mantém seus próprios dados e formatação; clique no nome para alternar entre elas. As abas são salvas no navegador e incluídas na exportação Excel. É possível criar várias abas; o limite de cinco aplica-se apenas às áreas principais de navegação do aplicativo.
