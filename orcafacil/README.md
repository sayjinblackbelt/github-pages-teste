# OrçaFácil

Aplicação web estática para cadastro de clientes, catálogo reutilizável e gestão de orçamentos comerciais.

## Status

- Fundação visual e arquitetura inicial implementadas.
- Aplicação em desenvolvimento: MVP 1.0.
- Ainda não considerar pronta para uso comercial.

## Tecnologias

- HTML5, CSS3 e JavaScript ES Modules.
- GitHub Pages.
- localStorage para persistência local.
- Exportação JSON para backup.
- Impressão do navegador / salvar como PDF.

## Estrutura

```text
orcafacil/
├── index.html
├── css/
│   ├── style.css
│   └── components.css
├── js/
│   ├── app.js
│   ├── storage.js
│   ├── clients.js
│   ├── products.js
│   ├── quotes.js
│   ├── calculations.js
│   ├── dashboard.js
│   ├── settings.js
│   ├── backup.js
│   └── utils.js
├── tests/
│   └── calculations.test.mjs
├── package.json
└── README.md
```

## Escopo do MVP 1.0

1. Dashboard e indicadores.
2. Cadastro de clientes.
3. Catálogo permanente de produtos e serviços.
4. Criação, edição, duplicação e acompanhamento de orçamentos.
5. Documento comercial para impressão/PDF.
6. Configurações comerciais e backup/restauração.\n\n## Testes\n\nO workflow **OrçaFácil — Validação** verifica a sintaxe dos módulos JavaScript e executa testes automatizados do motor financeiro com Node.js.

## Dados e privacidade

Os dados são armazenados no navegador utilizado. Não há sincronização entre dispositivos nem envio a um servidor. Faça backups regulares. Evite armazenar dados pessoais desnecessários.

## Desenvolvimento

O projeto não utiliza backend. Os módulos JavaScript são carregados como ES Modules e devem ser acessados pela URL publicada ou por um servidor HTTP local; abrir o arquivo diretamente via `file://` pode bloquear imports do navegador.

## Publicação

URL planejada: https://sayjinblackbelt.github.io/github-pages-teste/orcafacil/

O deploy é realizado pelo workflow GitHub Pages do repositório principal.
