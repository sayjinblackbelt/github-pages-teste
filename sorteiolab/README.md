# SorteioLab 1.0

Ferramenta local para sorteios aleatórios a partir de uma lista de entradas.

## Recursos
- Lista de participantes (uma entrada por linha).
- Limpeza de linhas vazias, remoção de duplicados e embaralhamento.
- Definição do número de ganhadores, sem repetição dentro do mesmo sorteio.
- Opção para remover ganhadores da lista após o sorteio.
- Resultado copiável, histórico, CSV e backup/restauração JSON.

Acesse https://sayjinblackbelt.github.io/github-pages-teste/sorteiolab/ . O sorteio usa Math.random() no navegador e é adequado para dinâmicas informais. Não é um mecanismo criptograficamente auditável nem deve ser usado para loterias, apostas, premiações regulamentadas ou decisões de alto impacto.

## Privacidade e segurança
A lista e o histórico ficam no localStorage do navegador. Não insira dados sensíveis. A ferramenta não envia participantes a servidores, não usa IA e não requer cadastro.