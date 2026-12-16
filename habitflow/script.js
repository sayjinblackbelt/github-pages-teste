(() => {
  "use strict";
  const STORAGE_KEY = "habitflow.data.v1";
  const $ = id => document.getElementById(id);
  const todayKey = date => {
    const d = date || new Date();
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  };
  const parseDate = key => {
    const [y,m,d]=key.split("-").map(Number);
    return new Date(y,m-1,d,12);
  };
  const shiftDate = (key,days) => {
    const d=parseDate(key);d.setDate(d.getDate()+days);return todayKey(d);
  };
  const dateLabel = new Intl.DateTimeFormat("pt-BR",{weekday:"long",day:"numeric",month:"long"});
  const state = {habits:[],editingId:null};
  const uid = () => (window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2);
  function load(){
    try{
      const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}");
      if(Array.isArray(saved.habits))state.habits=saved.habits.filter(h=>h&&typeof h.id==="string"&&typeof h.name==="string"&&Array.isArray(h.completed));
    }catch{state.habits=[];}
  }
  function save(){
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify({habits:state.habits}));}
    catch{$("formError").textContent="Não foi possível salvar os dados neste navegador.";}
  }
  function isDone(habit,key){return habit.completed.includes(key);}
  function streak(habit){
    let cursor=todayKey(),count=0;
    if(!isDone(habit,cursor))cursor=shiftDate(cursor,-1);
    while(isDone(habit,cursor)&&count<3650){count++;cursor=shiftDate(cursor,-1);}
    return count;
  }
  function bestStreak(){
    return state.habits.reduce((best,h)=>Math.max(best,streak(h)),0);
  }
  function render(){
    const today=todayKey(),habits=state.habits,total=habits.length;
    const done=habits.filter(h=>isDone(h,today)).length;
    const percent=total?Math.round(done/total*100):0;
    $("totalHabits").textContent=total;
    $("doneToday").textContent=done+"/"+total;
    $("todayPercent").textContent=percent+"% da rotina";
    $("weekRate").textContent=weekRate()+"%";
    $("progressLabel").textContent=percent+"%";
    $("progressBar").style.width=percent+"%";
    $("todayDate").textContent=dateLabel.format(new Date());
    $("todayHeading").textContent="Hábitos de hoje";
    $("habitList").innerHTML="";
    $("emptyState").classList.toggle("visible",total===0);
    habits.forEach(h=>{
      const completed=isDone(h,today);
      const item=document.createElement("article");
      item.className="habit-item"+(completed?" completed":"");
      const check=document.createElement("button");
      check.type="button";check.className="habit-check";check.textContent=completed?"✓":"";
      check.setAttribute("aria-label",completed?"Desmarcar "+h.name:"Concluir "+h.name);
      check.addEventListener("click",()=>toggle(h.id,today));
      const emoji=document.createElement("span");emoji.className="habit-emoji";emoji.textContent=h.icon||"✳";
      const info=document.createElement("div");info.className="habit-info";
      const name=document.createElement("strong");name.textContent=h.name;
      const detail=document.createElement("small");const current=streak(h);detail.textContent=current?current+" dia(s) de sequência":"Comece sua sequência hoje";
      info.append(name,detail);
      const actions=document.createElement("div");actions.className="habit-actions";
      const edit=document.createElement("button");edit.type="button";edit.className="icon-button";edit.textContent="✎";edit.title="Editar hábito";edit.setAttribute("aria-label","Editar "+h.name);edit.addEventListener("click",()=>beginEdit(h.id));
      const remove=document.createElement("button");remove.type="button";remove.className="icon-button";remove.textContent="×";remove.title="Excluir hábito";remove.setAttribute("aria-label","Excluir "+h.name);remove.addEventListener("click",()=>removeHabit(h.id));
      actions.append(edit,remove);item.append(check,emoji,info,actions);$("habitList").append(item);
    });
    renderWeek();
    $("bestStreak").textContent=bestStreak()+" "+(bestStreak()===1?"dia":"dias");
  }
  function weekRate(){
    if(!state.habits.length)return 0;
    let done=0,possible=0;
    for(let i=0;i<7;i++){
      const key=shiftDate(todayKey(),-i);
      state.habits.forEach(h=>{if(!h.createdAt||h.createdAt<=key){possible++;if(isDone(h,key))done++;}});
    }
    return possible?Math.round(done/possible*100):0;
  }
  function renderWeek(){
    const container=$("weekHistory");container.innerHTML="";
    const today=todayKey();
    for(let i=6;i>=0;i--){
      const key=shiftDate(today,-i);
      const eligible=state.habits.filter(h=>!h.createdAt||h.createdAt<=key);
      const done=eligible.filter(h=>isDone(h,key)).length;
      const total=eligible.length;
      const day=document.createElement("div");day.className="day-cell";
      const label=document.createElement("small");label.textContent=new Intl.DateTimeFormat("pt-BR",{weekday:"short"}).format(parseDate(key)).replace(".","");
      const dot=document.createElement("span");dot.className="day-dot"+(done?" active":"")+(key===today?" today":"");dot.textContent=total?done+"/"+total:"—";
      dot.title=done+" de "+total+" hábitos concluídos";
      day.append(label,dot);container.append(day);
    }
  }
  function toggle(id,key){
    const h=state.habits.find(item=>item.id===id);if(!h)return;
    h.completed=isDone(h,key)?h.completed.filter(d=>d!==key):[...h.completed,key];
    save();render();
  }
  function beginEdit(id){
    const h=state.habits.find(item=>item.id===id);if(!h)return;
    state.editingId=id;$("habitName").value=h.name;$("habitIcon").value=h.icon||"";
    $("formHeading").textContent="Editar hábito";$("saveHabit").innerHTML="Salvar alterações <span>→</span>";$("cancelEdit").hidden=false;$("habitName").focus();
  }
  function resetForm(){
    state.editingId=null;$("habitForm").reset();$("formHeading").textContent="Adicionar à rotina";$("saveHabit").innerHTML="Adicionar hábito <span>→</span>";$("cancelEdit").hidden=true;$("formError").textContent="";
  }
  function removeHabit(id){
    const h=state.habits.find(item=>item.id===id);if(!h)return;
    if(!window.confirm('Excluir o hábito "'+h.name+'" e seu histórico?'))return;
    state.habits=state.habits.filter(item=>item.id!==id);
    if(state.editingId===id)resetForm();
    save();render();
  }
  $("habitForm").addEventListener("submit",event=>{
    event.preventDefault();$("formError").textContent="";
    const name=$("habitName").value.trim(),icon=$("habitIcon").value.trim();
    if(!name){$("formError").textContent="Informe um nome para o hábito.";return;}
    if(state.editingId){
      const h=state.habits.find(item=>item.id===state.editingId);
      if(h){h.name=name;h.icon=icon;}
    }else{
      state.habits.push({id:uid(),name,icon,createdAt:todayKey(),completed:[]});
    }
    save();resetForm();render();
  });
  $("cancelEdit").addEventListener("click",resetForm);
  load();render();
})();