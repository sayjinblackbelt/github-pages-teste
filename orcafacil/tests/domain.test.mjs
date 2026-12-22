import test from "node:test";
import assert from "node:assert/strict";
import {createQuote,updateQuote,removeQuote,duplicateQuote} from "../js/quotes.js";
import {upsertClient,removeClient} from "../js/clients.js";
import {upsertProduct,archiveProduct} from "../js/products.js";
import {getDashboardMetrics,getRecentQuotes} from "../js/dashboard.js";
import {updateSettings} from "../js/settings.js";
import {validateBackup} from "../js/storage.js";

const makeData=()=>({version:1,settings:{businessName:"Negócio",defaultValidity:7,defaultPayment:"A combinar"},clients:[],products:[],quotes:[],counters:{quoteNumber:1}});

test("client and product operations preserve stable records",()=>{
  const data=makeData();
  upsertClient(data,{id:"c1",name:"Cliente"});
  upsertProduct(data,{id:"p1",name:"Produto",active:true});
  archiveProduct(data,"p1");
  assert.equal(data.clients.length,1);
  assert.equal(data.products[0].active,false);
  removeClient(data,"c1");
  upsertClient(data,{id:"c1",name:"Cliente"});
  data.quotes.push({id:"q0",clientId:"c1"});
  assert.throws(()=>removeClient(data,"c1"),/possui orçamentos/);
});

test("quote lifecycle assigns numbers, recalculates and duplicates safely",()=>{
  const data=makeData();
  const input={clientId:"c1",clientName:"Cliente",clientSnapshot:{name:"Cliente"},businessSnapshot:{businessName:"Negócio"},items:[{description:"Item",quantity:2,unitPriceCents:1500,unitCostCents:700}],discount:{type:"percentage",value:10},createdAt:"2026-12-22",validUntil:"2026-12-29",payment:"Pix"};
  const first=createQuote(data,input);
  assert.equal(first.number,1);
  assert.equal(first.subtotalCents,3000);
  assert.equal(first.totalCents,2700);
  assert.equal(data.counters.quoteNumber,2);
  const updated=updateQuote(data,first.id,{...first,items:[{description:"Item",quantity:1,unitPriceCents:2000,unitCostCents:900}],discount:{type:"fixed",value:500}});
  assert.equal(updated.number,1);
  assert.equal(updated.totalCents,1500);
  const copy=duplicateQuote(data,first.id,10);
  assert.equal(copy.number,2);
  assert.equal(copy.status,"draft");
  assert.equal(data.quotes.length,2);
  removeQuote(data,first.id);
  assert.equal(data.quotes.length,1);
});

test("dashboard metrics use approved quotes only for approved value",()=>{
  const data=makeData();
  data.quotes=[
    {status:"draft",totalCents:5000,createdAt:"2026-12-20"},
    {status:"sent",totalCents:7000,createdAt:"2026-12-21"},
    {status:"approved",totalCents:12000,createdAt:"2026-12-22"}
  ];
  assert.deepEqual(getDashboardMetrics(data),{total:3,open:2,approved:1,approvedValueCents:12000});
  assert.equal(getRecentQuotes(data,1)[0].status,"approved");
});

test("settings validation rejects invalid validity and updates valid values",()=>{
  const current=makeData().settings;
  assert.throws(()=>updateSettings(current,{businessName:"Negócio",defaultValidity:0}),/validade padrão/);
  assert.equal(updateSettings(current,{businessName:"Novo",defaultValidity:15}).defaultValidity,15);
});

test("backup validation normalizes the next quote number",()=>{
  const data=makeData();
  data.quotes=[{number:8}];
  data.counters.quoteNumber=2;
  const restored=validateBackup(data);
  assert.equal(restored.counters.quoteNumber,9);
});
