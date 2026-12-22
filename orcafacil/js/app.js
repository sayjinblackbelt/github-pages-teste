import {loadData,saveData} from "./storage.js";
import {calculateQuote} from "./calculations.js";
import {upsertClient,removeClient} from "./clients.js";
import {upsertProduct,archiveProduct as archiveCatalogProduct} from "./products.js";
import {createQuote,updateQuote,removeQuote,duplicateQuote as duplicateQuoteRecord} from "./quotes.js";
import {getDashboardMetrics,getRecentQuotes} from "./dashboard.js";
import {updateSettings as mergeSettings} from "./settings.js";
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
  const metrics=getDashboardMetrics(data);
  const {total,open,approved}=metrics;
  const value=metrics.approvedValueCents;
  $("statTotalQuotes").textContent=total;
  $("statOpenQuotes").textContent=open;
  $("statApprovedQuotes").textContent=approved;
  $("statApprovedValue").textContent=money(value);
  $("navQuoteCount").textContent=total;
  const recent=getRecentQuotes(data,6);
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
    upsertClient(data,record);
    persist();renderClients();toast(id?"Cliente atualizado.":"Cliente cadastrado.");return true;
  });
}
function deleteClient(id){if(confirm("Excluir este cliente?")){try{removeClient(data,id);persist();renderClients();toast("Cliente excluído.");}catch(error){toast(error.message,"error");}}}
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
    upsertProduct(data,record);
    persist();renderProducts();toast(id?"Item atualizado.":"Item adicionado ao catálogo.");return true;
  });
}
function archiveProduct(id){if(confirm("Arquivar este item? Ele deixará de aparecer no catálogo ativo, mas os orçamentos anteriores serão preservados.")){archiveCatalogProduct(data,id);persist();renderProducts();toast("Item arquivado.");}}
function renderQuotes(){ $("app").innerHTML='<div class="page-heading"><div><p class="eyebrow">PROPOSTAS COMERCIAIS</p><h1>Orçamentos</h1><p>Crie, acompanhe e consulte suas propostas.</p></div><button class="button button-primary" id="addQuote">＋ Novo orçamento</button></div><section class="panel"><div class="data-toolbar"><div class="search-box"><input id="quoteSearch" placeholder="Buscar por número ou cliente..." aria-label="Buscar orçamento"></div><select id="quoteStatusFilter" class="filter-select"><option value="">Todas as situações</option><option value="draft">Rascunho</option><option value="sent">Enviado</option><option value="approved">Aprovado</option><option value="rejected">Recusado</option></select></div><div id="quoteTable"></div></section>';renderQuoteTable();$("addQuote").addEventListener("click",()=>openQuoteEditor());$("quoteSearch").addEventListener("input",renderQuoteTable);$("quoteStatusFilter").addEventListener("change",renderQuoteTable);}
function renderQuoteTable(){
  const term=($("quoteSearch")?.value||"").toLocaleLowerCase("pt-BR"),status=$("quoteStatusFilter")?.value||"";
  const list=[...data.quotes].filter(q=>{const c=data.clients.find(x=>x.id===q.clientId);return (!status||q.status===status)&&("#"+q.number+" "+(c?.name||q.clientName||"")).toLocaleLowerCase("pt-BR").includes(term);}).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  $("quoteTable").innerHTML=list.length?'<div class="table-wrap"><table class="data-table"><thead><tr><th>NÚMERO</th><th>CLIENTE</th><th>EMISSÃO</th><th>VALIDADE</th><th>VALOR</th><th>SITUAÇÃO</th><th>AÇÕES</th></tr></thead><tbody>'+list.map(q=>{const c=data.clients.find(x=>x.id===q.clientId);return '<tr><td><strong>#'+String(q.number).padStart(6,"0")+'</strong></td><td>'+escapeHTML(c?.name||q.clientName||"Cliente removido")+'</td><td>'+dateBR(q.createdAt)+'</td><td>'+dateBR(q.validUntil)+'</td><td><strong>'+money(q.totalCents||0)+'</strong></td><td><span class="status-pill '+statusClass(q.status)+'">'+statusLabel(q.status)+'</span></td><td><div class="table-actions"><button class="table-action" data-view-quote="'+q.id+'">Ver</button><button class="table-action" data-edit-quote="'+q.id+'">Editar</button><button class="table-action" data-delete-quote="'+q.id+'">Excluir</button></div></td></tr>';}).join("")+'</tbody></table></div>':'<div class="empty-state"><span class="empty-icon">▤</span><strong>Nenhum orçamento encontrado</strong><p>Crie uma proposta para começar.</p></div>';
  $("quoteTable").querySelectorAll("[data-view-quote]").forEach(b=>b.addEventListener("click",()=>viewQuote(b.dataset.viewQuote)));
  $("quoteTable").querySelectorAll("[data-edit-quote]").forEach(b=>b.addEventListener("click",()=>openQuoteEditor(b.dataset.editQuote)));
  $("quoteTable").querySelectorAll("[data-delete-quote]").forEach(b=>b.addEventListener("click",()=>deleteQuote(b.dataset.deleteQuote)));
}
function renderSettings(){
  const s=data.settings;
  $("app").innerHTML='<div class="page-heading"><div><p class="eyebrow">PREFERÊNCIAS</p><h1>Configurações</h1><p>Personalize seus dados comerciais e gerencie seus backups.</p></div></div><div class="settings-grid"><section class="subtle-card"><h2 class="section-title">Dados comerciais</h2><div class="form-grid"><div class="field full"><label for="businessName">Nome comercial</label><input id="businessName" maxlength="100" value="'+escapeHTML(s.businessName)+'"></div><div class="field"><label for="businessPhone">Telefone</label><input id="businessPhone" maxlength="30" value="'+escapeHTML(s.businessPhone)+'"></div><div class="field"><label for="businessEmail">E-mail</label><input id="businessEmail" type="email" maxlength="120" value="'+escapeHTML(s.businessEmail)+'"></div><div class="field full"><label for="businessAddress">Endereço</label><input id="businessAddress" maxlength="180" value="'+escapeHTML(s.businessAddress)+'"></div><div class="field full"><label for="businessLogo">Logotipo (PNG, JPG ou WebP; até 200 KB)</label><input id="businessLogo" type="file" accept="image/png,image/jpeg,image/webp"><small class="hint">Opcional. A imagem será armazenada somente neste navegador.</small><img id="logoPreview" alt="Prévia do logotipo" style="max-width:120px;max-height:60px;object-fit:contain;'+(data.settings.logoDataUrl?'':'display:none;')+'" src="'+(data.settings.logoDataUrl||'')+'"></div><div class="field"><label for="defaultValidity">Validade padrão (dias)</label><input id="defaultValidity" type="number" min="1" max="365" value="'+s.defaultValidity+'"></div><div class="field"><label for="defaultPayment">Pagamento padrão</label><input id="defaultPayment" maxlength="120" value="'+escapeHTML(s.defaultPayment)+'"></div></div><div class="settings-actions"><button class="button button-primary" id="saveSettings">Salvar configurações</button></div></section><section class="subtle-card"><h2 class="section-title">Backup e restauração</h2><p class="hint">Exporte clientes, catálogo, orçamentos e configurações em um arquivo JSON. Guarde uma cópia fora deste navegador.</p><div class="settings-actions"><button class="button button-primary" id="exportBackup">↓ Exportar backup</button><label class="button button-secondary" for="importBackup">↑ Restaurar backup</label><input id="importBackup" class="hidden" type="file" accept="application/json,.json"></div><div class="form-divider"></div><p class="hint">A restauração substitui os dados atuais. Faça um backup antes de continuar.</p><button class="button button-danger" id="clearData">Apagar todos os dados</button></section></div>';
  $("businessLogo").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>200*1024){toast("Use PNG, JPG ou WebP com até 200 KB.","error");e.target.value="";return;}const reader=new FileReader();reader.onload=()=>{data.settings.logoDataUrl=String(reader.result);$("logoPreview").src=data.settings.logoDataUrl;$("logoPreview").style.display="block";persist();toast("Logotipo atualizado.");};reader.onerror=()=>toast("Não foi possível ler a imagem.","error");reader.readAsDataURL(file);});
  $("saveSettings").addEventListener("click",()=>{const name=$("businessName").value.trim(),validity=Number($("defaultValidity").value);if(!name||!Number.isInteger(validity)||validity<1||validity>365){toast("Confira o nome comercial e a validade.","error");return;}try{data.settings=mergeSettings(data.settings,{businessName:name,businessPhone:$("businessPhone").value,businessEmail:$("businessEmail").value,businessAddress:$("businessAddress").value,defaultValidity:validity,defaultPayment:$("defaultPayment").value});persist();toast("Configurações salvas.");}catch(error){toast(error.message,"error");}});
  $("exportBackup").addEventListener("click",()=>{import("./backup.js").then(m=>m.exportBackup(data));});
  $("importBackup").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{const parsed=JSON.parse(await file.text());const m=await import("./backup.js");data=m.validateBackup(parsed);persist();toast("Backup restaurado.");setRoute("dashboard");}catch(err){toast(err.message||"Não foi possível restaurar o backup.","error");}e.target.value="";});
  $("clearData").addEventListener("click",()=>{if(confirm("Isso apagará clientes, catálogo, orçamentos e configurações deste navegador. Esta ação não pode ser desfeita. Exporte um backup antes. Confirma?")){localStorage.removeItem("orcafacil_data_v1");data=loadData();setRoute("dashboard");toast("Dados locais apagados.");}});
}
function openModal(title,body,onSave){
  const root=$("modalRoot");root.innerHTML='<div class="modal-card" role="dialog" aria-modal="true" aria-label="'+escapeHTML(title)+'"><div class="modal-heading"><h2>'+escapeHTML(title)+'</h2><button class="modal-close" id="modalClose" aria-label="Fechar">×</button></div><form id="modalForm">'+body+'<div class="modal-actions"><button type="button" class="button button-secondary" id="modalCancel">Cancelar</button><button type="submit" class="button button-primary">Salvar</button></div></form></div>';
  const close=()=>{root.innerHTML="";};$("modalClose").addEventListener("click",close);$("modalCancel").addEventListener("click",close);root.addEventListener("click",e=>{if(e.target===root)close();},{once:true});
  $("modalForm").addEventListener("submit",e=>{e.preventDefault();if(onSave()!==false)close();});
  root.querySelector("input")?.focus();
}
function deleteQuote(id){if(confirm("Excluir este orçamento? Esta ação não pode ser desfeita.")){removeQuote(data,id);persist();renderQuotes();toast("Orçamento excluído.");}}
function quoteItemRow(item={},index=0){
  const products=data.products.filter(p=>p.active!==false);
  return '<tr data-item-row="'+index+'"><td><input class="item-description" data-field="description" maxlength="120" value="'+escapeHTML(item.description||"")+'" aria-label="Descrição do item"></td><td><input data-field="quantity" type="number" min="0.001" step="0.001" value="'+(item.quantity??1)+'" aria-label="Quantidade"></td><td><input data-field="unitPrice" type="number" min="0" step="0.01" value="'+((item.unitPriceCents??0)/100).toFixed(2)+'" aria-label="Preço unitário"></td><td><input data-field="unitCost" type="number" min="0" step="0.01" value="'+(item.unitCostCents==null?"":(item.unitCostCents/100).toFixed(2))+'" aria-label="Custo unitário"></td><td class="item-line-total">'+money(Math.round(Number(item.quantity||0)*Number(item.unitPriceCents||0)))+'</td><td><button type="button" class="table-action" data-remove-item aria-label="Remover item">×</button></td></tr>';
}
function openQuoteEditor(id){
  const existing=data.quotes.find(q=>q.id===id);
  const quote=existing?JSON.parse(JSON.stringify(existing)):null;
  if(!data.clients.length){toast("Cadastre um cliente antes de criar o orçamento.","error");setRoute("clients");return;}
  const clientOptions=data.clients.map(c=>'<option value="'+c.id+'" '+(quote?.clientId===c.id?"selected":"")+'>'+escapeHTML(c.name)+'</option>').join("");
  const items=quote?.items?.length?quote.items:[];
  const today=quote?.createdAt?.slice(0,10)||todayISO();
  const valid=quote?.validUntil||new Date(Date.now()+Number(data.settings.defaultValidity||7)*86400000).toISOString().slice(0,10);
  const discount=quote?.discount||{type:"percentage",value:0};
  const body='<div class="quote-builder"><div class="quote-main"><section class="subtle-card"><h3 class="section-title">Identificação</h3><div class="form-grid"><div class="field full"><label for="quoteClient">Cliente *</label><select id="quoteClient" required>'+clientOptions+'</select></div><div class="field"><label for="quoteDate">Data de emissão</label><input id="quoteDate" type="date" value="'+today+'" required></div><div class="field"><label for="quoteValidity">Validade até</label><input id="quoteValidity" type="date" value="'+valid+'" required></div></div></section><section class="subtle-card"><h3 class="section-title">Itens do orçamento</h3><div class="item-add-row"><select id="catalogPicker"><option value="">Selecionar item do catálogo...</option>'+data.products.filter(p=>p.active!==false).map(p=>'<option value="'+p.id+'">'+escapeHTML(p.name)+' — '+money(p.salePriceCents)+'</option>').join("")+'</select><button type="button" class="button button-secondary button-small" id="addCatalogItem">Adicionar</button><button type="button" class="button button-secondary button-small" id="addCustomItem">＋ Avulso</button></div><div class="table-wrap" style="margin-top:12px"><table class="quote-items"><thead><tr><th>DESCRIÇÃO</th><th>QTD.</th><th>PREÇO (R$)</th><th>CUSTO (R$)</th><th>TOTAL</th><th></th></tr></thead><tbody id="quoteItemsBody">'+items.map((it,i)=>quoteItemRow(it,i)).join("")+'</tbody></table></div><p class="hint">O preço e o custo são copiados para este orçamento. Alterações futuras no catálogo não modificam este registro.</p></section><section class="subtle-card"><h3 class="section-title">Condições comerciais</h3><div class="form-grid"><div class="field"><label for="quotePayment">Forma de pagamento</label><input id="quotePayment" maxlength="120" value="'+escapeHTML(quote?.payment||data.settings.defaultPayment||"A combinar")+'"></div><div class="field"><label for="quoteDelivery">Prazo de entrega</label><input id="quoteDelivery" maxlength="100" placeholder="Ex.: 5 dias úteis" value="'+escapeHTML(quote?.delivery||"")+'"></div><div class="field full"><label for="quoteNotes">Observações</label><textarea id="quoteNotes" maxlength="1000">'+escapeHTML(quote?.notes||"")+'</textarea></div></div></section></div><aside class="quote-aside"><section class="subtle-card"><h3 class="section-title">Resumo financeiro</h3><div class="field"><label for="discountType">Tipo de desconto</label><select id="discountType"><option value="percentage" '+(discount.type==="percentage"?"selected":"")+'>Percentual (%)</option><option value="fixed" '+(discount.type==="fixed"?"selected":"")+'>Valor fixo (R$)</option></select></div><div class="field" style="margin-top:10px"><label for="discountValue">Desconto</label><input id="discountValue" type="number" min="0" step="0.01" value="'+(discount.value??0)+'"></div><div class="form-divider"></div><div class="quote-totals"><div class="quote-total-row"><span>Subtotal</span><strong id="quoteSubtotal">R$ 0,00</strong></div><div class="quote-total-row"><span>Desconto</span><strong id="quoteDiscount">R$ 0,00</strong></div><div class="quote-total-row grand"><span>Total</span><strong id="quoteTotal">R$ 0,00</strong></div><div class="quote-total-row"><span>Custo estimado</span><strong id="quoteCost">—</strong></div><div class="quote-total-row"><span>Lucro estimado</span><strong id="quoteProfit">—</strong></div></div><p class="hint" id="costHint">O custo e o lucro serão calculados quando todos os itens tiverem custo interno informado.</p></section><section class="subtle-card"><h3 class="section-title">Salvar orçamento</h3><p class="hint">O orçamento será salvo como rascunho. Depois você poderá marcar como enviado, aprovado ou recusado.</p><button type="submit" form="quoteEditorForm" class="button button-primary" style="width:100%">Salvar orçamento</button></section></aside></div>';
  $("modalRoot").innerHTML='<div class="modal-card" role="dialog" aria-modal="true" aria-label="Editor de orçamento" style="width:min(100%,1000px)"><div class="modal-heading"><h2>'+(quote?"Editar orçamento #"+String(quote.number).padStart(6,"0"):"Novo orçamento")+'</h2><button class="modal-close" id="modalClose" aria-label="Fechar">×</button></div><form id="quoteEditorForm">'+body+'</form></div>';
  const root=$("modalRoot"),close=()=>root.innerHTML="";
  $("modalClose").addEventListener("click",close);root.addEventListener("click",e=>{if(e.target===root)close();},{once:true});
  const tbody=$("quoteItemsBody");
  const addRow=item=>{tbody.insertAdjacentHTML("beforeend",quoteItemRow(item,tbody.children.length));bindItemRow(tbody.lastElementChild);updateQuoteTotals();};
  const bindItemRow=row=>{
    row.querySelectorAll("input").forEach(input=>input.addEventListener("input",updateQuoteTotals));
    row.querySelector("[data-remove-item]").addEventListener("click",()=>{row.remove();updateQuoteTotals();});
  };
  [...tbody.children].forEach(bindItemRow);
  $("addCatalogItem").addEventListener("click",()=>{
    const p=data.products.find(x=>x.id===$("catalogPicker").value);
    if(!p){toast("Selecione um item do catálogo.","error");return;}
    addRow({productId:p.id,description:p.name,quantity:1,unitPriceCents:p.salePriceCents,unitCostCents:p.costPriceCents??null});
    $("catalogPicker").value="";
  });
  $("addCustomItem").addEventListener("click",()=>addRow({description:"",quantity:1,unitPriceCents:0,unitCostCents:null}));
  $("discountType").addEventListener("change",updateQuoteTotals);$("discountValue").addEventListener("input",updateQuoteTotals);
  function collectItems(){
    return [...tbody.querySelectorAll("tr")].map(row=>({productId:null,description:row.querySelector('[data-field="description"]').value.trim(),quantity:Number(row.querySelector('[data-field="quantity"]').value),unitPriceCents:Math.round(Number(row.querySelector('[data-field="unitPrice"]').value)*100),unitCostCents:row.querySelector('[data-field="unitCost"]').value.trim()===""?null:Math.round(Number(row.querySelector('[data-field="unitCost"]').value)*100)}));
  }
  function updateQuoteTotals(){
    try{
      const rows=collectItems();const discount={type:$("discountType").value,value:$("discountType").value==="fixed"?Math.round(Number($("discountValue").value||0)*100):Number($("discountValue").value||0)};
      const result=calculateQuote(rows,discount);
      $("quoteSubtotal").textContent=money(result.subtotalCents);$("quoteDiscount").textContent=money(result.discountCents);$("quoteTotal").textContent=money(result.totalCents);$("quoteCost").textContent=result.totalCostCents===null?"—":money(result.totalCostCents);$("quoteProfit").textContent=result.profitCents===null?"—":money(result.profitCents);
      $("costHint").textContent=result.totalCostCents===null?"Informe o custo interno de todos os itens para calcular lucro estimado.":"Estimativa interna; não aparece no documento comercial.";
    }catch(error){$("quoteSubtotal").textContent="—";$("quoteDiscount").textContent="—";$("quoteTotal").textContent="—";$("quoteCost").textContent="—";$("quoteProfit").textContent="—";}
  }
  $("quoteEditorForm").addEventListener("submit",e=>{
    e.preventDefault();
    try{
      const client=data.clients.find(c=>c.id===$("quoteClient").value);if(!client)throw new Error("Selecione um cliente válido.");
      const date=$("quoteDate").value,validUntil=$("quoteValidity").value;if(!date||!validUntil)throw new Error("Informe a emissão e a validade.");if(validUntil<date)throw new Error("A validade não pode ser anterior à emissão.");
      const rows=collectItems();if(rows.some(x=>!x.description))throw new Error("Preencha a descrição de todos os itens.");
      if(rows.some(x=>!Number.isFinite(x.quantity)||x.quantity<=0||!Number.isSafeInteger(x.unitPriceCents)||x.unitPriceCents<0||(x.unitCostCents!==null&&(!Number.isSafeInteger(x.unitCostCents)||x.unitCostCents<0))))throw new Error("Confira quantidades, preços e custos dos itens.");
      const discountType=$("discountType").value,discountValue=Number($("discountValue").value||0);
      if(!Number.isFinite(discountValue)||discountValue<0)throw new Error("Informe um desconto válido.");
      const discount={type:discountType,value:discountType==="fixed"?Math.round(discountValue*100):discountValue};
      const totals=calculateQuote(rows,discount);
      const record={...(quote||{}),id:quote?.id||crypto.randomUUID(),number:quote?.number||data.counters.quoteNumber,clientId:client.id,clientName:client.name,clientSnapshot:{name:client.name,document:client.document||"",phone:client.phone||"",email:client.email||"",address:client.address||""},items:rows.map(row=>({...row})),discount,...totals,status:quote?.status||"draft",createdAt:date,validUntil,payment:$("quotePayment").value.trim(),delivery:$("quoteDelivery").value.trim(),notes:$("quoteNotes").value.trim(),updatedAt:new Date().toISOString()};
      if(quote)updateQuote(data,quote.id,record);else createQuote(data,record);
      persist();close();setRoute("quotes");toast(quote?"Orçamento atualizado.":"Orçamento criado."); 
    }catch(error){toast(error.message||"Não foi possível salvar o orçamento.","error");}
  });
  updateQuoteTotals();$("quoteClient").focus();
}
function buildQuoteDocument(q){
  const client=q.clientSnapshot||data.clients.find(c=>c.id===q.clientId)||{name:q.clientName||"Cliente"};
  const s=data.settings;
  return '<div class="quote-document"><div class="document-top"><div><div class="document-brand">'+(s.logoDataUrl?'<img src="'+s.logoDataUrl+'" alt="" style="max-width:120px;max-height:54px;object-fit:contain;display:block;margin-bottom:8px">':"")+escapeHTML(s.businessName||"Meu negócio")+'</div><div class="document-meta">'+[s.businessPhone,s.businessEmail,s.businessAddress].filter(Boolean).map(escapeHTML).join(" · ")+'</div></div><div><div class="document-number">ORÇAMENTO #'+String(q.number).padStart(6,"0")+'</div><div class="document-meta">Emitido em '+dateBR(q.createdAt)+' · Válido até '+dateBR(q.validUntil)+'</div></div></div><section class="document-section"><h3>CLIENTE</h3><p><strong>'+escapeHTML(client.name||"")+'</strong></p><p>'+escapeHTML(client.document||"")+' '+escapeHTML(client.phone||"")+'</p><p>'+escapeHTML(client.email||"")+'</p><p>'+escapeHTML(client.address||"")+'</p></section><section class="document-section"><h3>ITENS DO ORÇAMENTO</h3><table class="document-table"><thead><tr><th>Descrição</th><th>Qtd.</th><th>Valor unitário</th><th>Total</th></tr></thead><tbody>'+q.items.map(i=>'<tr><td>'+escapeHTML(i.description)+'</td><td>'+i.quantity+'</td><td>'+money(i.unitPriceCents)+'</td><td>'+money(Math.round(i.quantity*i.unitPriceCents))+'</td></tr>').join("")+'</tbody></table></section><section class="document-section"><div style="max-width:300px;margin-left:auto"><p style="display:flex;justify-content:space-between"><span>Subtotal</span><strong>'+money(q.subtotalCents)+'</strong></p><p style="display:flex;justify-content:space-between"><span>Desconto</span><strong>− '+money(q.discountCents)+'</strong></p></div></section><div class="document-grand-total"><span>TOTAL</span><span>'+money(q.totalCents)+'</span></div><section class="document-section"><h3>CONDIÇÕES COMERCIAIS</h3><p>Pagamento: '+escapeHTML(q.payment||"A combinar")+'</p><p>Prazo de entrega: '+escapeHTML(q.delivery||"A combinar")+'</p><p>Validade: '+dateBR(q.validUntil)+'</p>'+(q.notes?'<p>Observações: '+escapeHTML(q.notes)+'</p>':"")+'</section><div class="document-footer">Este orçamento é uma proposta comercial e não substitui documento fiscal ou contrato assinado.</div></div>';
}
function viewQuote(id){
  const q=data.quotes.find(x=>x.id===id);if(!q)return;
  const root=$("modalRoot");
  root.innerHTML='<div class="modal-card" role="dialog" aria-modal="true" aria-label="Visualizar orçamento" style="width:min(100%,920px)"><div class="modal-heading no-print"><h2>Orçamento #'+String(q.number).padStart(6,"0")+'</h2><button class="modal-close" id="modalClose" aria-label="Fechar">×</button></div><div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:15px"><select id="viewStatus" class="filter-select"><option value="draft">Rascunho</option><option value="sent">Enviado</option><option value="approved">Aprovado</option><option value="rejected">Recusado</option></select><button class="button button-secondary" id="saveStatus">Atualizar situação</button><button class="button button-secondary" id="duplicateQuote">Duplicar</button><button class="button button-primary" id="printQuote">Imprimir / PDF</button></div>'+buildQuoteDocument(q)+'</div>';
  const close=()=>root.innerHTML="";$("modalClose").addEventListener("click",close);root.addEventListener("click",e=>{if(e.target===root)close();},{once:true});$("viewStatus").value=q.status;$("saveStatus").addEventListener("click",()=>{q.status=$("viewStatus").value;q.updatedAt=new Date().toISOString();persist();setRoute("quotes");toast("Situação atualizada.");close();});$("duplicateQuote").addEventListener("click",()=>{const copy=JSON.parse(JSON.stringify(q));copy.id=crypto.randomUUID();copy.number=data.counters.quoteNumber++;copy.status="draft";copy.createdAt=todayISO();copy.validUntil=new Date(Date.now()+Number(data.settings.defaultValidity||7)*86400000).toISOString().slice(0,10);copy.updatedAt=new Date().toISOString();data.quotes.push(copy);persist();close();setRoute("quotes");toast("Orçamento duplicado como rascunho.");});$("printQuote").addEventListener("click",()=>window.print());
}

function bindShell(){
  document.querySelectorAll("[data-route]").forEach(a=>a.addEventListener("click",()=>setRoute(a.dataset.route)));
  $("mobileMenu").addEventListener("click",()=>document.querySelector(".sidebar").classList.toggle("open"));
  ["topNewQuote","heroNewQuote","quickQuote"].forEach(id=>$(id)?.addEventListener("click",()=>openQuoteEditor()));
  window.addEventListener("hashchange",()=>setRoute(location.hash.slice(1)||"dashboard"));
  const initial=location.hash.slice(1)||"dashboard";setRoute(initial);
}
bindShell();