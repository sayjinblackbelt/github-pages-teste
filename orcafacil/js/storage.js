export const STORAGE_KEY = "orcafacil_data_v1";
export const CURRENT_VERSION = 1;
const emptyData = () => ({version:CURRENT_VERSION,settings:{businessName:"Meu negócio",businessPhone:"",businessEmail:"",businessAddress:"",defaultValidity:7,defaultPayment:"A combinar",logoDataUrl:""},clients:[],products:[],quotes:[],counters:{quoteNumber:1}});
const safeLogo = value => typeof value==="string" && value.length<=280000 && /^data:image\\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value) ? value : "";
export function loadData(){
  try{
    const raw=localStorage.getItem(STORAGE_KEY);
    if(!raw)return emptyData();
    const parsed=JSON.parse(raw);
    if(!parsed||typeof parsed!=="object"||!Array.isArray(parsed.clients)||!Array.isArray(parsed.products)||!Array.isArray(parsed.quotes))throw new Error("Estrutura de dados inválida.");
    if(parsed.version>CURRENT_VERSION)throw new Error("Os dados foram criados por uma versão mais recente do OrçaFácil.");
    const merged={...emptyData(),...parsed,settings:{...emptyData().settings,...(parsed.settings||{})},counters:{...emptyData().counters,...(parsed.counters||{})}};\n    merged.settings.logoDataUrl=safeLogo(merged.settings.logoDataUrl);\n    const maxNumber=merged.quotes.reduce((max,q)=>Math.max(max,Number(q.number)||0),0);\n    merged.counters.quoteNumber=Math.max(1,Number(merged.counters.quoteNumber)||1,maxNumber+1);\n    return merged;
  }catch(error){console.error("Falha ao carregar OrçaFácil:",error);return emptyData();}
}
export function saveData(data){
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify({...data,version:CURRENT_VERSION}));return true;}
  catch(error){console.error("Falha ao salvar OrçaFácil:",error);return false;}
}
export function validateBackup(value){
  if(!value||typeof value!=="object"||value.version!==CURRENT_VERSION)throw new Error("Arquivo incompatível com esta versão do OrçaFácil.");
  for(const key of ["clients","products","quotes"])if(!Array.isArray(value[key]))throw new Error("Backup inválido: estrutura de "+key+" ausente.");
  if(!value.settings||typeof value.settings!=="object")throw new Error("Backup inválido: configurações ausentes.");
  const merged={...emptyData(),...value,settings:{...emptyData().settings,...value.settings},counters:{...emptyData().counters,...(value.counters||{})}};\n  merged.settings.logoDataUrl=safeLogo(merged.settings.logoDataUrl);\n  const maxNumber=merged.quotes.reduce((max,q)=>Math.max(max,Number(q.number)||0),0);\n  merged.counters.quoteNumber=Math.max(1,Number(merged.counters.quoteNumber)||1,maxNumber+1);\n  return merged;
}
export function exportBackup(data){
  const blob=new Blob([JSON.stringify({...data,version:CURRENT_VERSION},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="orcafacil-backup-"+new Date().toISOString().slice(0,10)+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}