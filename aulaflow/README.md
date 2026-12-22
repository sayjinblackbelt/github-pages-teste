# AulaFlow 1.0

Planejador de aulas para educadores, com modelos reutilizáveis e histórico de planejado/realizado.

## Recursos
- Planejamentos com turma, data, duração, objetivos, conteúdos, atividades, materiais e observações.
- Status: planejada, realizada ou cancelada.
- Busca, filtros e ordenação.
- Modelos reutilizáveis, duplicação e impressão.
- Exportação e restauração de backup JSON.

## Arquitetura
- HTML, CSS e JavaScript sem backend.
- Persistência local via localStorage.
- Compatível com GitHub Pages.
- Sem envio de dados para servidores da aplicação.

## Privacidade
Os registros ficam no navegador/dispositivo utilizado. Evite inserir dados pessoais sensíveis de educandos. Faça backups regulares e não compartilhe arquivos de backup sem necessidade.

## Limitações do MVP
Sem cadastro de alunos, notas, diário de classe ou sincronização entre dispositivos.

## Uso
Abra o site publicado pelo GitHub Pages. Para transferir dados entre dispositivos, exporte o backup JSON em um e importe no outro.