import {loadData,saveData} from "./storage.js";
import {$,money,dateBR,statusLabel,statusClass,escapeHTML,todayISO,toast} from "./utils.js";
let data=loadData();
let currentRoute="dashboard";
const routeTitles={dashboard:"Visão geral",quotes:"Orçamentos",clients:"Clientes",products:"Catálogo",settings:"Configurações"};
function persist(){if(!saveData(data))toast("Não foi possível salvar. Exporte um backup e libere espaço no navegador.","error");}
function setRoute(route){
  if(!routeTitles[route])route="dashboard";
  currentRoute=route;
  document.querySelectorAll("[data-route]").forEach(link=>link.classList.toggle("active",link.dataset.route===route));
  $("pageTitle").textContent=routeTitles[route];
  if(route==="dashboard")renderDashboard();
  else if(route==="clients")renderClients();
  else if(route==="products")renderProducts();
  else if(route==="quotes")renderQuotes();
  else if(route==="settings")renderSettings();
  document.querySelector(".sidebar")?.classList.remove("open");
}
function renderDashboard(){
  const total=data.quotes.length;
  const open=data.quotes.filter(q=>q.status==="draft"||q.status==="sent").length;
  const approved=data.quotes.filter(q=>q.status==="approved").length;
  const value=data.quotes.filter(q=>q.status==="approved").reduce((sum,q)=>sum+(q.totalCents||0),0);
  $("statTotalQuotes").textContent=total;
  $("statOpenQuotes").textContent=open;
  $("statApprovedQuotes").textContent=approved;
  $("statApprovedValue").textContent=money(value);
  $("navQuoteCount").textContent=total;
  const recent=[...data.quotes].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,6);
  $("recentQuotes").innerHTML=recent.length?'<table class="data-table"><thead><tr><th>NÚMERO</th><th>CLIENTE</th><th>DATA</th><th>VALOR</th><th>SITUAÇÃO</th></tr></thead><tbody>'+recent.map(q=>{const client=data.clients.find(c=>c.id===q.clientId);return '<tr><td><strong>#'+String(q.number).padStart(6,"0")+'</strong></td><td>'+escapeHTML(client?.name||q.clientName||"Cliente removido")+'</td><td>'+dateBR(q.createdAt)+'</td><td><strong>'+money(q.totalCents||0)+'</strong></td><td><span class="status-pill '+statusClass(q.status)+'">'+statusLabel(q.status)+'</span></td></tr>';}).join("")+'</tbody></table>':'<div class="empty-state"><span class="empty-icon">▤</span><strong>Nenhum orçamento por enquanto</strong><p>Crie seu primeiro orçamento para começar.</p></div>';
  $("todayLabel").textContent=new Intl.DateTimeFormat("pt-BR",{weekday:"short",day:"2-digit",month:"short"}).format(new Date());
}
function renderClients(){ $("app").innerHTML='<div class="page-heading"><div><p class="eyebrow">RELACIONAMENTO</p><h1>Clientes</h1><p>Organize seus contatos e consulte o histórico comercial.</p></div><button class="button button-primary" id="addClient">＋ Novo cliente</button></div><section class="panel"><div class="data-toolbar"><div class="search-box"><input id="clientSearch" placeholder="Buscar cliente..." aria-label="Buscar cliente"></div><span class="muted">'+data.clients.length+' cadastro(s)</span></div><div id="clientTable"></div></section>';renderClientTable();$("addClient").addEventListener("click",()=>openClientModal());$("clientSearch").addEventListener("input",renderClientTable);}
function renderClientTable(){
  const term=($("clientSearch")?.value||"").toLocaleLowerCase("pt-BR");
  const list=data.clients.filter(c=>[c.name,c.email,c.phone,c.document].join(" ").toLocaleLowerCase("pt-BR").includes(term));
  $("clientTable").innerHTML=list.length?'<div class="table-wrap"><table class="data-table"><thead><tr><th>NOME</th><th>CONTATO</th><th>DOCUMENTO</th><th>ORÇAMENTOS</th><th>AÇÕES</th></tr></thead><tbody>'+list.map(c=>'<tr><td><strong>'+escapeHTML(c.name)+'</strong></td><td>'+escapeHTML(c.phone||c.email||"—")+'</td><td>'+escapeHTML(c.document||"—")+'</td><td>'+data.quotes.filter(q=>q.clientId===c.id).length+'</td><td><div class="table-actions"><button class="table-action" data-edit-client="'+c.id+'">Editar</button><button class="table-action" data-delete-client="'+c.id+'">Excluir</button></div></td></tr>').join("")+'</tbody></table></div>':'<div class="empty-state"><span class="empty-icon">♙</span><strong>Nenhum cliente encontrado</strong><p>Cadastre um cliente para utilizar nos orçamentos.</p></div>';
  $("clientTable").querySelectorAll("[data-edit-client]").forEach(b=>b.addEventListener("click",()=>openClientModal(b.dataset.editClient)));
  $("clientTable").querySelectorAll("[data-delete-client]").forEach(b=>b.addEventListener("click",()=>deleteClient(b.dataset.deleteClient)));
}
function openClientModal(id){
  const client=data.clients.find(c=>c.id===id)||{};
  openModal("Cliente",'<div class="form-grid"><div class="field full"><label for="clientName">Nome / razão social *</label><input id="clientName" maxlength="100" required value="'+escapeHTML(client.name||"")+'"></div><div class="field"><label for="clientDoc">CPF/CNPJ</label><input id="clientDoc" maxlength="24" value="'+escapeHTML(client.document||"")+'"></div><div class="field"><label for="clientPhone">Telefone</label><input id="clientPhone" maxlength="30" value="'+escapeHTML(client.phone||"")+'"></div><div class="field"><label for="clientEmail">E-mail</label><input id="clientEmail" type="email" maxlength="120" value="'+escapeHTML(client.email||"")+'"></div><div class="field full"><label for="clientAddress">Endereço</label><input id="clientAddress" maxlength="180" value="'+escapeHTML(client.address||"")+'"></div><div class="field full"><label for="clientNotes">Observações</label><textarea id="clientNotes" maxlength="500">'+escapeHTML(client.notes||"")+'</textarea></div></div>',()=>{
    const name=$("clientName").value.trim();if(!name){toast("Informe o nome do cliente.","error");return false;}
    const record={id:client.id||crypto.randomUUID(),name,document:$("clientDoc").value.trim(),phone:$("clientPhone").value.trim(),email:$("clientEmail").value.trim(),address:$("clientAddress").value.trim(),notes:$("clientNotes").value.trim(),createdAt:client.createdAt||new Date().toISOString()};
    if(id)data.clients=data.clients.map(c=>c.id===id?record:c);else data.clients.push(record);
    persist();renderClients();toast(id?"Cliente atualizado.":"Cliente cadastrado.");return true;
  });
}
function deleteClient(id){if(data.quotes.some(q=>q.clientId===id)){toast("Este cliente possui orçamentos. Preserve o cadastro para manter o histórico.","error");return;}if(confirm("Excluir este cliente?")){data.clients=data.clients.filter(c=>c.id!==id);persist();renderClients();toast("Cliente excluído.");}}
function renderProducts(){ $("app").innerHTML='<div class="page-heading"><div><p class="eyebrow">BASE COMERCIAL</p><h1>Catálogo</h1><p>Cadastre produtos e serviços para reutilizar nos orçamentos.</p></div><button class="button button-primary" id="addProduct">＋ Novo item</button></div><section class="panel"><div class="data-toolbar"><div class="search-box"><input id="productSearch" placeholder="Buscar no catálogo..." aria-label="Buscar no catálogo"></div><span class="muted">'+data.products.length+' item(ns)</span></div><div id="productTable"></div></section>';renderProductTable();$("addProduct").addEventListener("click",()=>openProductModal());$("productSearch").addEventListener("input",renderProductTable);}
function renderProductTable(){
  const term=($("productSearch")?.value||"").toLocaleLowerCase("pt-BR");
  const list=data.products.filter(p=>p.active!==false&&[p.name,p.category,p.code].join(" ").toLocaleLowerCase("pt-BR").includes(term));
  $("productTable").innerHTML=list.length?'<div class="table-wrap"><table class="data-table"><thead><tr><th>PRODUTO / SERVIÇO</th><th>CATEGORIA</th><th>UNIDADE</th><th>PREÇO</th><th>CUSTO INTERNO</th><th>AÇÕES</th></tr></thead><tbody>'+list.map(p=>'<tr><td><strong>'+escapeHTML(p.name)+'</strong><br><span class="muted">'+escapeHTML(p.code||"")+'</span></td><td>'+escapeHTML(p.category)+'</td><td>'+escapeHTML(p.unit)+'</td><td><strong>'+money(p.salePriceCents)+'</strong></td><td>'+((p.costPriceCents??null)===null?"—":money(p.costPriceCents))+'</td><td><div class="table-actions"><button class="table-action" data-edit-product="'+p.id+'">Editar</button><button class="table-action" data-archive-product="'+p.id+'">Arquivar</button></div></td></tr>').join("")+'</tbody></table></div>':'<div class="empty-state"><span class="empty-icon">◇</span><strong>Seu catálogo está vazio</strong><p>Adicione itens para acelerar a criação de orçamentos.</p></div>';
  $("productTable").querySelectorAll("[data-edit-product]").forEach(b=>b.addEventListener("click",()=>openProductModal(b.dataset.editProduct)));
  $("productTable").querySelectorAll("[data-archive-product]").forEach(b=>b.addEventListener("click",()=>archiveProduct(b.dataset.archiveProduct)));
}
function openProductModal(id){
  const p=data.products.find(x=>x.id===id)||{};
  openModal("Produto ou serviço",'<div class="form-grid"><div class="field full"><label for="productName">Nome *</label><input id="productName" maxlength="100" required value="'+escapeHTML(p.name||"")+'"></div><div class="field"><label for="productCategory">Categoria *</label><input id="productCategory" maxlength="60" required value="'+escapeHTML(p.category||"Geral")+'"></div><div class="field"><label for="productUnit">Unidade *</label><select id="productUnit">'+["un","h","kg","g","m","cm","serviço","pacote"].map(u=>'<option '+(p.unit===u?"selected":"")+'>'+u+'</option>').join("")+'</select></div><div class="field"><label for="productPrice">Preço de venda (R$) *</label><input id="productPrice" type="number" min="0" step="0.01" required value="'+(p.salePriceCents!=null?(p.salePriceCents/100).toFixed(2):"0.00")+'"></div><div class="field"><label for="productCost">Custo interno (R$)</label><input id="productCost" type="number" min="0" step="0.01" value="'+(p.costPriceCents!=null?(p.costPriceCents/100).toFixed(2):"")+'"></div><div class="field full"><label for="productCode">Código interno (opcional)</label><input id="productCode" maxlength="40" value="'+escapeHTML(p.code||"")+'"></div><div class="field full"><label for="productDescription">Descrição</label><textarea id="productDescription" maxlength="400">'+escapeHTML(p.description||"")+'</textarea></div></div>',()=>{
    const name=$("productName").value.trim(),category=$("productCategory").value.trim(),price=Number($("productPrice").value),cost=$("productCost").value.trim();
    if(!name||!category||!Number.isFinite(price)||price<0||(cost!==""&&(!Number.isFinite(Number(cost))||Number(cost)<0))){toast("Confira nome, categoria e valores.","error");return false;}
    const record={id:p.id||crypto.randomUUID(),name,category,unit:$("productUnit").value,salePriceCents:Math.round(price*100),costPriceCents:cost===""?null:Math.round(Number(cost)*100),code:$("productCode").value.trim(),description:$("productDescription").value.trim(),active:true,createdAt:p.createdAt||new Date().toISOString()};
    if(id)data.products=data.products.map(x=>x.id===id?record:x);else data.products.push(record);
    persist();renderProducts();toast(id?"Item atualizado.":"Item adicionado ao catálogo.");return true;
  });
}
function archiveProduct(id){if(confirm("Arquivar este item? Ele deixará de aparecer no catálogo ativo, mas os orçamentos anteriores serão preservados.")){data.products=data.products.map(p=>p.id===id?{...p,active:false}:p);persist();renderProducts();toast("Item arquivado.");}}
function renderQuotes(){ $("app").innerHTML='<div class="page-heading"><div><p class="eyebrow">PROPOSTAS COMERCIAIS</p><h1>Orçamentos</h1><p>Crie, acompanhe e consulte suas propostas.</p></div><button class="button button-primary" id="addQuote">＋ Novo orçamento</button></div><section class="panel"><div class="data-toolbar"><div class="search-box"><input id="quoteSearch" placeholder="Buscar por número ou cliente..." aria-label="Buscar orçamento"></div><select id="quoteStatusFilter" class="filter-select"><option value="">Todas as situações</option><option value="draft">Rascunho</option><option value="sent">Enviado</option><option value="approved">Aprovado</option><option value="rejected">Recusado</option></select></div><div id="quoteTable"></div></section>';renderQuoteTable();$("addQuote").addEventListener("click",()=>openQuoteEditor());$("quoteSearch").addEventListener("input",renderQuoteTable);$("quoteStatusFilter").addEventListener("change",renderQuoteTable);}
function renderQuoteTable(){
  const term=($("quoteSearch")?.value||"").toLocaleLowerCase("pt-BR"),status=$("quoteStatusFilter")?.value||"";
  const list=[...data.quotes].filter(q=>{const c=data.clients.find(x=>x.id===q.clientId);return (!status||q.status===status)&&("#"+q.number+" "+(c?.name||q.clientName||"")).toLocaleLowerCase("pt-BR").includes(term);}).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  $("quoteTable").innerHTML=list.length?'<div class="table-wrap"><table class="data-table"><thead><tr><th>NÚMERO</th><th>CLIENTE</th><th>EMISSÃO</th><th>VALIDADE</th><th>VALOR</th><th>SITUAÇÃO</th><th>AÇÕES</th></tr></thead><tbody>'+list.map(q=>{const c=data.clients.find(x=>x.id===q.clientId);return '<tr><td><strong>#'+String(q.number).padStart(6,"0")+'</strong></td><td>'+escapeHTML(c?.name||q.clientName||"Cliente removido")+'</td><td>'+dateBR(q.createdAt)+'</td><td>'+dateBR(q.validUntil)+'</td><td><strong>'+money(q.totalCents||0)+'</strong></td><td><span class="status-pill '+statusClass(q.status)+'">'+statusLabel(q.status)+'</span></td><td><div class="table-actions"><button class="table-action" data-view-quote="'+q.id+'">Ver</button><button class="table-action" data-edit-quote="'+q.id+'">Editar</button></div></td></tr>';}).join("")+'</tbody></table></div>':'<div class="empty-state"><span class="empty-icon">▤</span><strong>Nenhum orçamento encontrado</strong><p>Crie uma proposta para começar.</p></div>';
  $("quoteTable").querySelectorAll("[data-view-quote]").forEach(b=>b.addEventListener("click",()=>viewQuote(b.dataset.viewQuote)));
  $("quoteTable").querySelectorAll("[data-edit-quote]").forEach(b=>b.addEventListener("click",()=>openQuoteEditor(b.dataset.editQuote)));
}
function renderSettings(){
  const s=data.settings;
  $("app").innerHTML='<div class="page-heading"><div><p class="eyebrow">PREFERÊNCIAS</p><h1>Configurações</h1><p>Personalize seus dados comerciais e gerencie seus backups.</p></div></div><div class="settings-grid"><section class="subtle-card"><h2 class="section-title">Dados comerciais</h2><div class="form-grid"><div class="field full"><label for="businessName">Nome comercial</label><input id="businessName" maxlength="100" value="'+escapeHTML(s.businessName)+'"></div><div class="field"><label for="businessPhone">Telefone</label><input id="businessPhone" maxlength="30" value="'+escapeHTML(s.businessPhone)+'"></div><div class="field"><label for="businessEmail">E-mail</label><input id="businessEmail" type="email" maxlength="120" value="'+escapeHTML(s.businessEmail)+'"></div><div class="field full"><label for="businessAddress">Endereço</label><input id="businessAddress" maxlength="180" value="'+escapeHTML(s.businessAddress)+'"></div><div class="field"><label for="defaultValidity">Validade padrão (dias)</label><input id="defaultValidity" type="number" min="1" max="365" value="'+s.defaultValidity+'"></div><div class="field"><label for="defaultPayment">Pagamento padrão</label><input id="defaultPayment" maxlength="120" value="'+escapeHTML(s.defaultPayment)+'"></div></div><div class="settings-actions"><button class="button button-primary" id="saveSettings">Salvar configurações</button></div></section><section class="subtle-card"><h2 class="section-title">Backup e restauração</h2><p class="hint">Exporte clientes, catálogo, orçamentos e configurações em um arquivo JSON. Guarde uma cópia fora deste navegador.</p><div class="settings-actions"><button class="button button-primary" id="exportBackup">↓ Exportar backup</button><label class="button button-secondary" for="importBackup">↑ Restaurar backup</label><input id="importBackup" class="hidden" type="file" accept="application/json,.json"></div><div class="form-divider"></div><p class="hint">A restauração substitui os dados atuais. Faça um backup antes de continuar.</p><button class="button button-danger" id="clearData">Apagar todos os dados</button></section></div>';
  $("saveSettings").addEventListener("click",()=>{const name=$("businessName").value.trim(),validity=Number($("defaultValidity").value);if(!name||!Number.isInteger(validity)||validity<1||validity>365){toast("Confira o nome comercial e a validade.","error");return;}data.settings={...data.settings,businessName:name,businessPhone:$("businessPhone").value.trim(),businessEmail:$("businessEmail").value.trim(),businessAddress:$("businessAddress").value.trim(),defaultValidity:validity,defaultPayment:$("defaultPayment").value.trim()};persist();toast("Configurações salvas.");});
  $("exportBackup").addEventListener("click",()=>{import("./storage.js").then(m=>m.exportBackup(data));});
  $("importBackup").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{const parsed=JSON.parse(await file.text());const m=await import("./storage.js");data=m.validateBackup(parsed);persist();toast("Backup restaurado.");setRoute("dashboard");}catch(err){toast(err.message||"Não foi possível restaurar o backup.","error");}e.target.value="";});
  $("clearData").addEventListener("click",()=>{if(confirm("Isso apagará clientes, catálogo, orçamentos e configurações deste navegador. Esta ação não pode ser desfeita. Exporte um backup antes. Confirma?")){localStorage.removeItem("orcafacil_data_v1");data=loadData();setRoute("dashboard");toast("Dados locais apagados.");}});
}
function openModal(title,body,onSave){
  const root=$("modalRoot");root.innerHTML='<div class="modal-card" role="dialog" aria-modal="true" aria-label="'+escapeHTML(title)+'"><div class="modal-heading"><h2>'+escapeHTML(title)+'</h2><button class="modal-close" id="modalClose" aria-label="Fechar">×</button></div><form id="modalForm">'+body+'<div class="modal-actions"><button type="button" class="button button-secondary" id="modalCancel">Cancelar</button><button type="submit" class="button button-primary">Salvar</button></div></form></div>';
  const close=()=>{root.innerHTML="";};$("modalClose").addEventListener("click",close);$("modalCancel").addEventListener("click",close);root.addEventListener("click",e=>{if(e.target===root)close();},{once:true});
  $("modalForm").addEventListener("submit",e=>{e.preventDefault();if(onSave()!==false)close();});
  root.querySelector("input")?.focus();
}
function openQuoteEditor(){toast("O editor de orçamentos será ativado na próxima etapa.","error");}
function viewQuote(){toast("A visualização será ativada na etapa de orçamentos.","error");}
function bindShell(){
  document.querySelectorAll("[data-route]").forEach(a=>a.addEventListener("click",()=>setRoute(a.dataset.route)));
  $("mobileMenu").addEventListener("click",()=>document.querySelector(".sidebar").classList.toggle("open"));
  ["topNewQuote","heroNewQuote","quickQuote"].forEach(id=>$(id)?.addEventListener("click",()=>openQuoteEditor()));
  window.addEventListener("hashchange",()=>setRoute(location.hash.slice(1)||"dashboard"));
  const initial=location.hash.slice(1)||"dashboard";setRoute(initial);
}
bindShell();