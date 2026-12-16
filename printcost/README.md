# PrintCost — Calculadora de custos de impressão 3D

Ferramenta web para estimar o custo de produção e o preço de venda de peças impressas em 3D.

## Funcionalidades

- Cálculo proporcional do custo do filamento por grama.
- Estimativa do custo de energia a partir da potência média, tempo de impressão e tarifa por kWh.
- Custo operacional da máquina configurado em R$ 3,00 por hora, separado da energia elétrica.
- Seleção entre peça comum e chaveiro, além de cor única ou colorida.
- Aplicação automática de preços mínimos: peça comum (R$ 30,00 uma cor; R$ 45,00 colorida) e chaveiro (R$ 20,00 uma cor; R$ 35,00 colorido).
- Campo para custos adicionais, como embalagem, acabamento e manutenção.
- Preço sugerido a partir da margem desejada sobre o preço final.
- Detalhamento de custos, lucro estimado e tempo de impressão.
- Persistência das últimas configurações no navegador com `localStorage`.
- Interface responsiva e sem dependências externas.

## Fórmulas

**Utilização da máquina**

`tempo de impressão em horas × R$ 3,00`

**Material**

`(preço do rolo ÷ peso do rolo em gramas) × gramas utilizadas`

**Energia**

`(potência média em watts ÷ 1000) × horas de impressão × tarifa por kWh`

**Custo total**

`material + energia + utilização da máquina + custos adicionais`

**Preço sugerido com margem sobre a venda**

`custo total ÷ (1 − margem desejada ÷ 100)`

A margem sobre o preço de venda é diferente de um simples acréscimo sobre o custo. Exemplo: para custo de R$ 10,00 e margem de 30%, o preço calculado é R$ 14,29. O sistema compara esse valor com o mínimo da categoria e utiliza o maior dos dois. Quando o preço mínimo prevalece, o lucro e a margem efetiva são recalculados sobre o preço final.

## Regras comerciais configuradas

| Produto | Cor única | Colorido |
|---|---:|---:|
| Peça comum | R$ 30,00 | R$ 45,00 |
| Chaveiro | R$ 20,00 | R$ 35,00 |

O custo de máquina de R$ 3,00/h é uma premissa operacional configurável futuramente. Ele não substitui a revisão periódica dos custos reais de manutenção e depreciação.

## Limitações da versão inicial

O resultado é uma estimativa. O usuário deve considerar separadamente mão de obra, impostos, taxas de plataforma, depreciação, falhas, manutenção e acabamento, quando aplicáveis. A potência média real varia conforme impressora, material, temperatura e condições de uso.

## Tecnologias

HTML5, CSS3 e JavaScript puro. Sem backend, frameworks ou serviços externos.

## Publicação

Repositório: https://github.com/sayjinblackbelt/github-pages-teste

Caminho: `printcost/`

URL prevista no GitHub Pages:
https://sayjinblackbelt.github.io/github-pages-teste/printcost/

---

PrintCost 1.1 · Sotão 3D
