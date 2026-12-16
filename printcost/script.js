(() => {
  "use strict";
  const STORAGE_KEY = "printcost.settings.v1";
  const $ = id => document.getElementById(id);
  const fields = ["spoolPrice","spoolWeight","usedWeight","printerPower","energyRate","printHours","printMinutes","extraCost","profitMargin"];
  const defaults = {spoolPrice:89.90,spoolWeight:1000,usedWeight:"",printerPower:120,energyRate:0.95,printHours:2,printMinutes:30,extraCost:0,profitMargin:30};
  const money = value => new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(Number.isFinite(value)?value:0);
  const number = id => Number($(id).value);
  function loadSettings(){
    try {
      const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}");
      fields.forEach(id=>{if(saved[id]!==undefined)$(id).value=saved[id];});
    } catch {}
  }
  function saveSettings(){
    const values={};fields.forEach(id=>values[id]=$(id).value);
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(values));}catch{}
  }
  function calculate(){
    const price=number("spoolPrice"),spool=number("spoolWeight"),grams=number("usedWeight");
    const watts=number("printerPower"),rate=number("energyRate"),hours=number("printHours"),minutes=number("printMinutes");
    const extra=number("extraCost"),margin=number("profitMargin");
    const numericValues=[price,spool,grams,watts,rate,hours,minutes,extra,margin];
    if(numericValues.some(v=>!Number.isFinite(v)||v<0)){throw new Error("Revise os campos: use apenas números iguais ou maiores que zero.");}
    if(spool<=0)throw new Error("O peso do rolo deve ser maior que zero.");
    if(grams<=0)throw new Error("Informe o peso de filamento utilizado.");
    if(grams>spool*100)throw new Error("O peso informado parece inválido. Confira o valor em gramas.");
    if(minutes>59)throw new Error("Os minutos devem estar entre 0 e 59.");
    if(hours+minutes/60<=0)throw new Error("Informe um tempo de impressão maior que zero.");
    if(margin>=100)throw new Error("A margem deve ser menor que 100%.");
    const duration=hours+minutes/60;
    const material=price/spool*grams;
    const energy=watts/1000*duration*rate;
    const total=material+energy+extra;
    const suggested=total/(1-margin/100);
    const profit=suggested-total;
    return {material,energy,extra,total,suggested,profit,margin:margin,duration};
  }
  function render(result){
    $("suggestedPrice").textContent=money(result.suggested);
    $("materialResult").textContent=money(result.material);
    $("energyResult").textContent=money(result.energy);
    $("extraResult").textContent=money(result.extra);
    $("totalCost").textContent=money(result.total);
    $("profitResult").textContent=money(result.profit);
    $("marginResult").textContent=result.margin.toLocaleString("pt-BR",{maximumFractionDigits:1})+"%";
    const h=Math.floor(result.duration),m=Math.round((result.duration-h)*60);
    $("timeResult").textContent=(h?h+"h ":"")+(m?m+"min":(h?"":"0min"));
  }
  function update(){
    $("formError").textContent="";
    try{render(calculate());saveSettings();}
    catch(error){$("formError").textContent=error.message;}
  }
  $("costForm").addEventListener("submit",event=>{event.preventDefault();update();});
  fields.forEach(id=>$(id).addEventListener("input",update));
  $("costForm").addEventListener("reset",()=>{
    setTimeout(()=>{
      fields.forEach(id=>$(id).value=defaults[id]);
      $("formError").textContent="";
      update();
    },0);
  });
  loadSettings();
  try{render(calculate());}catch(error){$("formError").textContent=error.message;}
})();