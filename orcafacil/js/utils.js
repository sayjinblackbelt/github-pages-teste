export const $ = id => document.getElementById(id);
export const uid = () => crypto.randomUUID ? crypto.randomUUID() : "id-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
export const money = cents => new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format((Number.isFinite(cents)?cents:0)/100);
export const toCents = value => Math.round((Number(value)||0)*100);
export const fromCents = cents => (Number(cents)||0)/100;
export const escapeHTML = value => String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
export const dateBR = value => value?new Intl.DateTimeFormat("pt-BR").format(new Date(value+"T12:00:00")):"—";
export const todayISO = () => {const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");};
export const addDaysISO = days => {const d=new Date();d.setDate(d.getDate()+Number(days||0));return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}
export const statusLabel = status => ({draft:"Rascunho",sent:"Enviado",approved:"Aprovado",rejected:"Recusado"}[status]||"Rascunho");
export const statusClass = status => ({draft:"status-draft",sent:"status-sent",approved:"status-approved",rejected:"status-rejected"}[status]||"status-draft");
export function toast(message,type="success"){
  const region=$("toastRegion");if(!region)return;
  const node=document.createElement("div");node.className="toast"+(type==="error"?" error":"");node.textContent=message;region.append(node);setTimeout(()=>node.remove(),3200);
}
export function downloadText(filename,text,type="application/json"){
  const blob=new Blob([text],{type});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function safeNumber(value,min=0,max=Number.MAX_SAFE_INTEGER){
  const number=Number(value);if(!Number.isFinite(number)||number<min||number>max)throw new Error("Informe um valor numérico válido.");return number;
}