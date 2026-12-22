# StockLite 1.0

Controle leve de materiais, insumos, filamentos e produtos.

## Recursos
- Cadastro de itens, categorias, unidades e estoque mínimo.
- Entradas e saídas com validação para impedir saldo negativo.
- Alertas visuais de reposição.
- Histórico de movimentações.
- Busca e filtros.
- Exportação de inventário CSV e backup/restauração JSON.

## Arquitetura
HTML, CSS e JavaScript estáticos; localStorage; GitHub Pages; sem backend.

## Uso e limitações
O saldo inicial é registrado como entrada inicial no histórico. A edição de itens não altera o saldo: use movimentações para corrigir quantidades e manter rastreabilidade. Os dados ficam apenas no navegador atual; faça backups regulares. MVP sem múltiplos depósitos, usuários, fornecedores, compras ou integração fiscal.