# ReadTrack — Controle de leitura

Aplicação web leve para cadastrar livros e acompanhar o progresso de leitura.

## Funcionalidades

- Cadastro e edição de livros (título, autor, total de páginas e página atual).
- Atualização rápida da página atual.
- Cálculo automático do percentual de progresso.
- Separação entre livros em andamento e concluídos.
- Busca por título ou autor e filtros da biblioteca.
- Indicadores gerais: livros cadastrados, leituras ativas, concluídos e páginas registradas.
- Persistência local com `localStorage`.
- Exportação da biblioteca em JSON.

## Tecnologias

HTML5, CSS3 e JavaScript puro. Sem frameworks, backend ou dependências de execução.

## Executar localmente

Abra `index.html` em um navegador moderno. Para publicar, habilite GitHub Pages apontando para a branch `main` e mantenha a pasta `readtrack/` no repositório.

URL esperada neste repositório:
https://sayjinblackbelt.github.io/github-pages-teste/readtrack/

## Armazenamento e privacidade

Os dados são armazenados no navegador e na origem em que a aplicação é aberta. Eles não são sincronizados entre dispositivos ou navegadores. Limpar os dados do site pode apagar a biblioteca; use a exportação JSON para manter uma cópia de segurança.

## Limitações da versão 1.0

- Não há conta de usuário nem sincronização em nuvem.
- O progresso é registrado pela página atual, sem histórico detalhado de sessões.
- A importação de backups e relatórios avançados ficam para versões futuras.

---
ReadTrack 1.0 · Projeto independente de leitura