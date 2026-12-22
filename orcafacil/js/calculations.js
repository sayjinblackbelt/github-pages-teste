export function calculateQuote(items,discount){
  if(!Array.isArray(items)||items.length===0)throw new Error("Adicione pelo menos um item ao orçamento.");
  let subtotalCents=0;
  let totalCostCents=0;
  let hasCompleteCost=true;
  for(const item of items){
    const quantity=Number(item.quantity),unitPrice=Number(item.unitPriceCents);
    if(!Number.isFinite(quantity)||quantity<=0)throw new Error("As quantidades devem ser maiores que zero.");
    if(!Number.isSafeInteger(unitPrice)||unitPrice<0)throw new Error("Existe um preço unitário inválido.");
    subtotalCents+=Math.round(quantity*unitPrice);
    if(item.unitCostCents===null||item.unitCostCents===undefined){hasCompleteCost=false;}
    else{
      const unitCost=Number(item.unitCostCents);
      if(!Number.isSafeInteger(unitCost)||unitCost<0)throw new Error("Existe um custo interno inválido.");
      totalCostCents+=Math.round(quantity*unitCost);
    }
  }
  if(!Number.isSafeInteger(subtotalCents))throw new Error("O valor total excede o limite permitido.");
  let discountCents=0;
  if(discount?.type==="percentage"){
    const percent=Number(discount.value);
    if(!Number.isFinite(percent)||percent<0||percent>100)throw new Error("O desconto percentual deve estar entre 0 e 100.");
    discountCents=Math.round(subtotalCents*percent/100);
  }else if(discount?.type==="fixed"){
    const fixed=Number(discount.value);
    if(!Number.isSafeInteger(fixed)||fixed<0)throw new Error("O desconto fixo é inválido.");
    discountCents=Math.min(fixed,subtotalCents);
  }
  const totalCents=Math.max(0,subtotalCents-discountCents);
  return {subtotalCents,discountCents,totalCents,totalCostCents:hasCompleteCost?totalCostCents:null,profitCents:hasCompleteCost?totalCents-totalCostCents:null};
}
