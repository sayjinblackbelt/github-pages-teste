# QR Studio 1.0

Gerador local de QR Codes para links, textos, redes Wi-Fi e contatos.

## Recursos
- Tipos: URL, texto, Wi-Fi e vCard.
- Cores personalizáveis, nível de correção e tamanho.
- Exportação em PNG e SVG.
- Histórico local dos últimos códigos.
- Layout responsivo.

## Arquitetura
- HTML, CSS e JavaScript estáticos.
- Biblioteca qrcode-generator carregada via CDN jsDelivr.
- Persistência do histórico em localStorage.
- GitHub Pages, sem backend.

## Privacidade
O conteúdo do QR é processado no navegador e não é enviado para uma API de geração. A biblioteca de geração é baixada da CDN. Evite colocar senhas ou informações confidenciais em QR Codes compartilhados publicamente.

## Limitações
- O histórico fica no navegador atual.
- Não há redirecionamento dinâmico, analytics, rastreamento de leitura ou encurtador.
- O QR Code deve ser testado com mais de um leitor antes de impressão em escala.