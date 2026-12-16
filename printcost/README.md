# PrintCost — Calculadora de custos de impressão 3D

Ferramenta web para estimar o custo de produção e o preço de venda de peças impressas em 3D.

## Funcionalidades

- Cálculo proporcional do custo do filamento por grama.
- Estimativa do custo de energia a partir da potência média, tempo de impressão e tarifa por kWh.
- Campo para custos adicionais, como embalagem, acabamento e manutenção.
- Preço sugerido a partir da margem desejada sobre o preço final.
- Detalhamento de custos, lucro estimado e tempo de impressão.
- Persistência das últimas configurações no navegador com `localStorage`.
- Interface responsiva e sem dependências externas.

## Fórmulas

**Material**

`(preço do rolo ÷ peso do rolo em gramas) × gramas utilizadas`

**Energia**

`(potência média em watts ÷ 1000) × horas de impressão × tarifa por kWh`

**Custo total**

`material + energia + custos adicionais`

**Preço sugerido com margem sobre a venda**

`custo total ÷ (1 − margem desejada ÷ 100)`

A margem sobre o preço de venda é diferente de um simples acréscimo sobre o custo. Exemplo: para custo de R$ 10,00 e margem de 30%, o preço sugerido é R$ 14,29.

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

PrintCost 1.0 · Sotão 3D
