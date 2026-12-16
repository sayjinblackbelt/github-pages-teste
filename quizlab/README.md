# QuizLab — MVP 1.0

Ferramenta estática para criar e responder quizzes de múltipla escolha.

## Funcionalidades
- Criar, editar e excluir quizzes.
- Quatro alternativas por pergunta e seleção da resposta correta.
- Comentário opcional para explicar a resposta.
- Cronômetro configurável por pergunta (15, 30, 45, 60 segundos ou desativado).
- Ordem original ou aleatória.
- Pontuação automática, percentual e revisão das respostas.
- Persistência local com `localStorage`.
- Tema claro/escuro e interface responsiva.

## Tecnologias
HTML5, CSS3 e JavaScript puro. Sem backend e sem dependências de execução.

## Publicação
O projeto pode ser servido pelo GitHub Pages. URL prevista:

https://sayjinblackbelt.github.io/github-pages-teste/quizlab/

## Limitações do MVP
Os quizzes ficam armazenados apenas no navegador/dispositivo em que foram criados. Não há contas, compartilhamento, sincronização ou painel de resultados de uma turma. Para compartilhar um quiz entre dispositivos será necessária uma evolução com exportação/importação ou backend.

## Teste rápido
1. Crie um quiz com duas perguntas.
2. Marque uma alternativa correta em cada pergunta.
3. Salve e atualize a página: o quiz deve permanecer na biblioteca.
4. Responda ao quiz, teste o cronômetro e confira a pontuação/revisão.
5. Edite e exclua o quiz para validar o gerenciamento.
