# ReadTrack — Controle de leitura

Aplicação web leve para cadastrar livros e acompanhar o progresso de leitura.

## Funcionalidades

- Cadastro, edição e exclusão de livros.
- Pesquisa bibliográfica por título, autor ou ISBN.
- Google Books como fonte principal e Open Library como alternativa automática quando a pesquisa principal não retorna resultados.
- Consulta bibliográfica com botão em destaque na tela de cadastro.
- Resultados com capa, título, autor, editora, ano, ISBN, número de páginas e sinopse, conforme a disponibilidade da fonte.
- Pré-preenchimento dos dados bibliográficos e da sinopse, com possibilidade de revisão e edição manual antes de salvar.
- Cadastro manual disponível mesmo quando as APIs não respondem.
- Capas exibidas nos cartões da biblioteca, quando disponíveis.
- Atualização rápida da página atual e cálculo automático do progresso.
- Separação entre livros em andamento e concluídos.
- Busca local, filtros e indicadores gerais.
- Persistência no navegador com `localStorage`.
- Exportação da biblioteca em JSON, incluindo os metadados bibliográficos.

## Tecnologias

HTML5, CSS3 e JavaScript puro. Sem frameworks, backend ou dependências de execução.

## Fontes bibliográficas

- Google Books API: https://developers.google.com/books/docs/v1/using
- Open Library Search API: https://openlibrary.org/dev/docs/api/search
- Open Library Covers API: https://openlibrary.org/dev/docs/api/covers

As consultas são feitas diretamente pelo navegador. Os dados e as imagens de capa são fornecidos pelas fontes externas; o ReadTrack armazena no navegador os metadados selecionados e o endereço da imagem, não uma cópia da imagem.

A disponibilidade de metadados, capas e número de páginas depende da edição catalogada em cada serviço. Sempre confira se o resultado corresponde à edição que está lendo. Se uma fonte estiver indisponível, o cadastro manual continua funcionando.

A Open Library solicita uso responsável, com baixo volume de requisições e respeito às suas políticas: https://openlibrary.org/developers/api

### Tratamento de indisponibilidade das APIs

A pesquisa tenta o Google Books primeiro. Se a API falhar (por exemplo, quota HTTP 429), não responder ou não encontrar resultados, o ReadTrack consulta automaticamente a Open Library. Quando o Google retorna livros sem capas, a Open Library também é consultada para complementar os resultados. Para a Open Library, a capa pode ser localizada pelo identificador da edição ou pelo ISBN.

## Executar localmente

Abra `index.html` em um navegador moderno. Para publicar, habilite GitHub Pages apontando para a branch `main` e mantenha a pasta `readtrack/` no repositório.

URL publicada:
https://sayjinblackbelt.github.io/github-pages-teste/readtrack/

## Armazenamento e privacidade

Os dados da biblioteca ficam no armazenamento local do navegador e na origem em que a aplicação é aberta. Não há conta de usuário nem sincronização entre dispositivos. As pesquisas bibliográficas enviam o termo digitado diretamente à API consultada (Google Books ou Open Library).

Limpar os dados do site pode apagar a biblioteca. Use a exportação JSON para manter uma cópia de segurança.

## Evolução planejada

Uma próxima etapa poderá incluir um recomendador guiado de livros. A ideia é conduzir o leitor por perguntas curtas sobre gêneros, temas de interesse, estilo narrativo, extensão desejada, ritmo de leitura e livros/autores já apreciados. As respostas poderão gerar sugestões justificadas a partir dos metadados bibliográficos, mantendo a consulta e o cadastro manual como recursos independentes. Esse recurso ainda não está implementado.

## Limitações conhecidas

- Não há conta de usuário nem sincronização em nuvem.
- O progresso é registrado pela página atual, sem histórico detalhado de sessões.
- A sinopse depende dos metadados disponibilizados pelo Google Books ou pela Open Library; alguns registros oferecem apenas informações bibliográficas básicas.
- Ainda não há mecanismo de recomendação personalizada de livros.
- Os resultados bibliográficos podem variar conforme a edição e a cobertura dos catálogos.
- Não há importação de backups nesta versão.

---
ReadTrack 1.1 · Pesquisa bibliográfica integrada
