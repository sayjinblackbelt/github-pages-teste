const $=s=>document.querySelector(s),KEY="sorteiolab.v1",NKEY="sorteiolab.names.v1";
let history=load(),last=[];
function load(){try{const x=JSON.parse(localStorage.getItem(KEY));return Array.isArray(x)?x:[]}catch{return[]}}
function save(){localStorage.setItem(KEY,JSON.stringify(history))}
function saveNames(){localStorage.setItem(NKEY,$("#names").value)}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function names(){return $("#names").value.split(/\r\n|\r|\n/).map(x=>x.trim()).filter(Boolean)}
function toast(s){const t=$("#toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1900)}
function render(){const n=names();$("#count").textContent=n.length;$("#draw").disabled=n.length===0;$("#drawInfo").textContent=n.length?("Há "+n.length+" entrada(s) disponíveis."):"Adicione pelo menos um participante para começar.";$("#historyList").innerHTML=history.slice().reverse().map(h=>'<div class="history-item"><div><strong>'+esc(h.winners.join(", "))+'</strong><small>'+new Date(h.at).toLocaleString("pt-BR")+' · '+h.pool+' participantes · '+h.winners.length+' ganhador(es)</small></div><button data-del="'+h.id+'">Excluir</button></div>').join("");$("#emptyHistory").style.display=history.length?"none":"block";$("#export").disabled=!history.length}
$("#names").value=localStorage.getItem(NKEY)||"";
$("#names").addEventListener("input",()=>{saveNames();render()});
$("#clean").onclick=()=>{$("#names").value=names().join("\n");saveNames();render()};
$("#unique").onclick=()=>{$("#names").value=[...new Set(names())].join("\n");saveNames();render();toast("Duplicados removidos.")};
$("#shuffle").onclick=()=>{const a=names();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}$("#names").value=a.join("\n");saveNames();render()};
$("#clear").onclick=()=>{if(confirm("Limpar toda a lista de participantes?")){$("#names").value="";saveNames();render()}};
$("#draw").onclick=()=>{const a=names(),n=Number($("#winners").value);if(!Number.isInteger(n)||n<1||n>a.length){toast("Número de ganhadores inválido.");return}const pool=a.slice(),w=[];for(let i=0;i<n;i++){const j=Math.floor(Math.random()*pool.length);w.push(pool.splice(j,1)[0])}last=w;$("#winnersList").innerHTML=w.map((x,i)=>'<div class="winner"><b>'+(i+1)+'</b><strong>'+esc(x)+'</strong></div>').join("");$("#copy").disabled=false;history.push({id:crypto.randomUUID?.()||String(Date.now()),at:Date.now(),pool:a.length,winners:w});save();if($("#removeWinner").checked){const remaining=a.slice();w.forEach(x=>{const i=remaining.indexOf(x);if(i>=0)remaining.splice(i,1)});$("#names").value=remaining.join("\n");saveNames()}render();toast("Sorteio concluído.")};
$("#copy").onclick=async()=>{try{await navigator.clipboard.writeText(last.map((x,i)=>(i+1)+". "+x).join("\n"));toast("Resultado copiado.")}catch{toast("Não foi possível copiar automaticamente.")}};
$("#historyList").onclick=e=>{const b=e.target.closest("[data-del]");if(b&&confirm("Excluir este resultado do histórico?")){history=history.filter(h=>h.id!==b.dataset.del);save();render()}};
$("#backup").onclick=()=>download(JSON.stringify({schema:"sorteiolab-v1",names:$("#names").value,history},null,2),"sorteiolab-backup.json","application/json");
$("#restore").onchange=async e=>{try{const x=JSON.parse(await e.target.files[0].text());if(!Array.isArray(x.history)||typeof x.names!=="string")throw new Error("invalid");if(confirm("Substituir a lista e o histórico atuais?")){$("#names").value=x.names;saveNames();history=x.history;save();render();toast("Backup restaurado.")}}catch{toast("Arquivo de backup inválido.")}e.target.value=""};
$("#export").onclick=()=>{const rows=[["Data","Participantes no sorteio","Ganhadores"],...history.map(h=>[new Date(h.at).toLocaleString("pt-BR"),h.pool,h.winners.join(" | ")])];download("\ufeff"+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(";")).join("\r\n"),"sorteiolab-historico.csv","text/csv;charset=utf-8")};
function download(s,n,t){const a=document.createElement("a"),u=URL.createObjectURL(new Blob([s],{type:t}));a.href=u;a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
render();
