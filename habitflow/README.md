# HabitFlow — Rastreador de hábitos

Aplicação web para cadastrar hábitos, registrar conclusões diárias e acompanhar consistência.

## Funcionalidades

- Cadastro, edição e exclusão de hábitos.
- Marcação de conclusão diária.
- Sequência atual de dias consecutivos por hábito.
- Maior sequência atual entre os hábitos.
- Indicadores de hábitos ativos, conclusão diária e consistência dos últimos sete dias.
- Histórico visual de conclusão dos últimos sete dias.
- Persistência local com `localStorage`.
- Interface responsiva, sem dependências externas.

## Regras de funcionamento

- Cada hábito pode ser marcado como concluído uma vez por data.
- Desmarcar um hábito remove apenas o registro daquele dia.
- A sequência atual considera os dias consecutivos até hoje; se o hábito ainda não foi concluído hoje, considera a sequência encerrada ontem.
- A consistência semanal corresponde à proporção de conclusões registradas sobre o total de hábitos ativos multiplicado por sete dias.
- Os dados permanecem no navegador e não são sincronizados entre dispositivos.

## Tecnologias

HTML5, CSS3 e JavaScript puro. Sem backend, frameworks ou serviços externos.

## Publicação

Repositório: https://github.com/sayjinblackbelt/github-pages-teste

Caminho: `habitflow/`

URL prevista no GitHub Pages:
https://sayjinblackbelt.github.io/github-pages-teste/habitflow/

---

HabitFlow 1.0
