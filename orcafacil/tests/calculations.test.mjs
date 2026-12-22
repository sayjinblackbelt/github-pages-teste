import test from "node:test";
import assert from "node:assert/strict";
import {calculateQuote} from "../js/calculations.js";

test("calcula subtotal, desconto percentual e total",()=>{
  const result=calculateQuote([
    {quantity:2,unitPriceCents:3500,unitCostCents:1800},
    {quantity:1,unitPriceCents:5000,unitCostCents:2500}
  ],{type:"percentage",value:5});
  assert.equal(result.subtotalCents,12000);
  assert.equal(result.discountCents,600);
  assert.equal(result.totalCents,11400);
  assert.equal(result.totalCostCents,6100);
  assert.equal(result.profitCents,5300);
});

test("aplica desconto fixo sem permitir total negativo",()=>{
  const result=calculateQuote([{quantity:1,unitPriceCents:2500,unitCostCents:1000}],{type:"fixed",value:5000});
  assert.equal(result.discountCents,2500);
  assert.equal(result.totalCents,0);
  assert.equal(result.profitCents,-1000);
});

test("não estima lucro quando algum item não possui custo interno",()=>{
  const result=calculateQuote([
    {quantity:1,unitPriceCents:1000,unitCostCents:400},
    {quantity:2,unitPriceCents:500,unitCostCents:null}
  ],{type:"percentage",value:0});
  assert.equal(result.totalCents,2000);
  assert.equal(result.totalCostCents,null);
  assert.equal(result.profitCents,null);
});

test("rejeita quantidade inválida",()=>{
  assert.throws(()=>calculateQuote([{quantity:0,unitPriceCents:100,unitCostCents:50}],{type:"percentage",value:0}),/quantidades/);
});

test("rejeita desconto percentual acima de 100",()=>{
  assert.throws(()=>calculateQuote([{quantity:1,unitPriceCents:100,unitCostCents:50}],{type:"percentage",value:101}),/desconto percentual/);
});
