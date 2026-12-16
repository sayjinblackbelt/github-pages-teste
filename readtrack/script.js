(() => {
  "use strict";
  const STORAGE_KEY = "readtrack.books.v1";
  const $ = id => document.getElementById(id);
  const el = {
    grid:$("bookGrid"),dialog:$("bookDialog"),form:$("bookForm"),search:$("searchInput"),
    title:$("titleInput"),author:$("authorInput"),total:$("totalInput"),current:$("currentInput"),
    notes:$("notesInput"),id:$("bookId"),error:$("formError"),toast:$("toast"),
    lookup:$("lookupInput"),lookupBtn:$("lookupBtn"),lookupStatus:$("lookupStatus"),
    lookupResults:$("lookupResults"),isbn:$("isbnInput"),publisher:$("publisherInput"),
    selected:$("selectedBook"),selectedCover:$("selectedCover"),selectedSource:$("selectedSource"),synopsis:$("synopsisInput")
  };
  let books = loadBooks(), activeFilter = "all", toastTimer, searchResults = [], selectedMetadata = null;

  function loadBooks() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(data) ? data.filter(b => b && typeof b.id === "string" && typeof b.title === "string") : [];
    } catch { return []; }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(books)); }
    catch { notify("Não foi possível salvar. Verifique o espaço do navegador."); }
  }
  function isComplete(book) { return Number(book.current) >= Number(book.total); }
  function progress(book) { return Math.min(100, Math.round(Number(book.current) / Number(book.total) * 100)); }
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function safeImage(value) {
    if (!value) return "";
    try {
      const url = new URL(value);
      if (url.protocol !== "https:") return "";
      if (!["books.google.com","books.googleusercontent.com","covers.openlibrary.org","openlibrary.org"].some(host => url.hostname === host || url.hostname.endsWith("." + host))) return "";
      return url.href;
    } catch { return ""; }
  }
  function notify(message) {
    el.toast.textContent = message;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("show"), 2600);
  }
  function render() {
    const query = el.search.value.trim().toLocaleLowerCase("pt-BR");
    const reading = books.filter(b => !isComplete(b)), completed = books.filter(isComplete);
    $("totalBooks").textContent = books.length;
    $("readingBooks").textContent = reading.length;
    $("completedBooks").textContent = completed.length;
    $("pagesRead").textContent = books.reduce((sum,b) => sum + Math.min(Number(b.current),Number(b.total)),0).toLocaleString("pt-BR");
    $("countAll").textContent = books.length;$("countReading").textContent = reading.length;$("countCompleted").textContent = completed.length;
    const filtered = books.filter(b => {
      const status = activeFilter === "all" || (activeFilter === "completed" ? isComplete(b) : !isComplete(b));
      return status && (b.title + " " + (b.author || "")).toLocaleLowerCase("pt-BR").includes(query);
    });
    filtered.sort((a,b) => (isComplete(a)-isComplete(b)) || (b.updatedAt||"").localeCompare(a.updatedAt||""));
    if (!filtered.length) {
      const hasBooks = books.length > 0;
      el.grid.innerHTML = `<div class="empty-state"><div class="empty-icon">▤</div><h3>${hasBooks ? "Nenhum livro encontrado" : "Sua biblioteca começa aqui"}</h3><p>${hasBooks ? "Tente outro termo ou filtro." : "Adicione seu primeiro livro e acompanhe cada página lida."}</p></div>`;
      return;
    }
    el.grid.innerHTML = filtered.map(book => {
      const done = isComplete(book), pct = progress(book), initial = escapeHTML((book.title.trim()[0]||"L").toLocaleUpperCase("pt-BR"));
      const cover = safeImage(book.coverUrl);
      const coverMarkup = cover ? `<img class="book-cover" src="${escapeHTML(cover)}" alt="Capa de ${escapeHTML(book.title)}" loading="lazy">` : `<div class="book-cover" aria-hidden="true">${initial}</div>`;
      return `<article class="book-card" data-id="${escapeHTML(book.id)}">
        <div class="book-top">${coverMarkup}<div class="book-info"><h3 class="book-title">${escapeHTML(book.title)}</h3><p class="book-author">${escapeHTML(book.author||"Autor não informado")}</p></div>
        <div class="book-actions"><button class="small-action" data-action="edit" title="Editar livro" aria-label="Editar ${escapeHTML(book.title)}">✎</button><button class="small-action" data-action="delete" title="Excluir livro" aria-label="Excluir ${escapeHTML(book.title)}">×</button></div></div>
        <div class="progress-line" role="progressbar" aria-label="Progresso de ${escapeHTML(book.title)}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="progress-meta"><span>${Number(book.current).toLocaleString("pt-BR")} de ${Number(book.total).toLocaleString("pt-BR")} páginas</span><strong>${pct}%</strong></div>
        <div class="book-bottom"><span class="status-pill ${done?"done":""}">${done?"✓ Concluído":"Em andamento"}</span>
        ${done?'<span class="page-update">Leitura finalizada</span>':`<label class="page-update">Página <input class="page-input" type="number" min="0" max="${Number(book.total)}" value="${Number(book.current)}" aria-label="Página atual de ${escapeHTML(book.title)}"><button class="small-action" data-action="update" title="Atualizar página" aria-label="Salvar página atual">↗</button></label>`}</div>
        ${book.notes?`<p class="book-author" style="margin-top:13px;line-height:1.5">${escapeHTML(book.notes)}</p>`:""}
        ${book.isbn?`<p class="book-author" style="margin-top:8px">ISBN: ${escapeHTML(book.isbn)}</p>`:""}
      </article>`;
    }).join("");
  }
  function resetLookup() {
    searchResults=[];selectedMetadata=null;el.lookup.value="";el.lookupStatus.textContent="";el.lookupStatus.className="lookup-status";el.lookupResults.innerHTML="";
    el.selected.hidden=true;el.selectedCover.removeAttribute("src");el.selectedSource.textContent="";
  }
  function showSelected(meta) {
    selectedMetadata=meta;
    if (meta.coverUrl) { el.selectedCover.src=meta.coverUrl;el.selectedCover.hidden=false; }
    else { el.selectedCover.removeAttribute("src");el.selectedCover.hidden=true; }
    el.selectedSource.textContent=meta.source ? "Dados selecionados: "+meta.source : "Dados preenchidos manualmente";
    el.selected.hidden=false;
  }
  function openForm(book=null) {
    el.form.reset();el.error.textContent="";resetLookup();
    el.id.value=book?.id||"";el.title.value=book?.title||"";el.author.value=book?.author||"";
    el.total.value=book?.total??"";el.current.value=book?.current??0;el.notes.value=book?.notes||"";
    el.isbn.value=book?.isbn||"";el.publisher.value=book?.publisher||"";el.synopsis.value=book?.synopsis||"";
    if (book?.coverUrl || book?.source) showSelected({coverUrl:safeImage(book.coverUrl),source:book.source||"Cadastro anterior"});
    $("dialogTitle").textContent=book?"Editar livro":"Adicionar livro";
    el.dialog.showModal();el.title.focus();
  }
  function closeForm(){el.dialog.close();}
  function findBook(id){return books.find(b=>b.id===id);}
  function normalizeGoogle(item) {
    const v=item.volumeInfo||{}, ids=v.industryIdentifiers||[];
    const isbn=(ids.find(x=>x.type==="ISBN_13")||ids.find(x=>x.type==="ISBN_10")||{}).identifier||"";
    const image=v.imageLinks?.thumbnail||v.imageLinks?.smallThumbnail||"";
    return {title:v.title||"",author:(v.authors||[]).join(", "),total:Number.isInteger(v.pageCount)?v.pageCount:"",isbn,publisher:v.publisher||"",publishedDate:v.publishedDate||"",synopsis:v.description||"",coverUrl:safeImage(image.replace(/^http:/i,"https:")),source:"Google Books",sourceUrl:v.infoLink||""};
  }
  function normalizeOpenLibrary(item) {
    const isbn=item.isbn?.[0]||"";
    const firstSentence=Array.isArray(item.first_sentence)?item.first_sentence.join(" "):String(item.first_sentence||"");
    const cover=item.cover_i
      ? "https://covers.openlibrary.org/b/id/"+encodeURIComponent(item.cover_i)+"-M.jpg?default=false"
      : (isbn ? "https://covers.openlibrary.org/b/isbn/"+encodeURIComponent(isbn)+"-M.jpg?default=false" : "");
    return {title:item.title||"",author:(item.author_name||[]).join(", "),total:Number.isInteger(item.number_of_pages_median)?item.number_of_pages_median:"",isbn,publisher:(item.publisher||[])[0]||"",publishedDate:item.first_publish_year?String(item.first_publish_year):"",synopsis:firstSentence,coverUrl:safeImage(cover),source:"Open Library",sourceUrl:item.key?"https://openlibrary.org"+item.key:""};
  }
  function renderLookupResults() {
    if (!searchResults.length) {el.lookupResults.innerHTML="";return;}
    el.lookupResults.innerHTML=searchResults.map((b,i)=>{
      const cover=safeImage(b.coverUrl);
      const image=cover?`<img src="${escapeHTML(cover)}" alt="" loading="lazy">`:'<div class="lookup-placeholder" aria-hidden="true">▤</div>';
      const details=[b.author,b.publisher,b.publishedDate,b.total?b.total+" páginas":"",b.isbn?"ISBN "+b.isbn:"",b.source].filter(Boolean).join(" · ");
      const synopsis=b.synopsis?`<span class="result-synopsis">${escapeHTML(b.synopsis)}</span>`:"<span class=\"result-synopsis\">Sinopse não disponível nesta fonte.</span>";
      return `<article class="lookup-result">${image}<div class="lookup-result-info"><strong>${escapeHTML(b.title)}</strong><span class="result-meta">${escapeHTML(details)}</span>${synopsis}</div><button type="button" class="secondary-button" data-use-result="${i}">Selecionar</button></article>`;
    }).join("");
  }
  async function searchBooks() {
    const query=el.lookup.value.trim();
    if(query.length<2){el.lookupStatus.textContent="Digite pelo menos 2 caracteres.";return;}
    el.lookupBtn.disabled=true;el.lookupBtn.textContent="Buscando…";
    el.lookupStatus.className="lookup-status";el.lookupStatus.textContent="Consultando Google Books…";el.lookupResults.innerHTML="";searchResults=[];
    let googleError=false, openLibraryError=false;
    try {
      const googleUrl="https://www.googleapis.com/books/v1/volumes?q="+encodeURIComponent(query)+"&maxResults=10&printType=books";
      const response=await fetch(googleUrl);
      if(!response.ok) throw new Error("Google Books HTTP "+response.status);
      const data=await response.json();
      if(data.error) throw new Error(data.error.message||"Google Books retornou erro");
      searchResults=(data.items||[]).map(normalizeGoogle).filter(b=>b.title);
    } catch(error) {
      googleError=true;
    }

    // A Open Library também é consultada quando o Google falha ou não fornece capas.
    const needsFallback=googleError || !searchResults.length || !searchResults.some(book=>book.coverUrl);
    if(needsFallback) {
      el.lookupStatus.textContent=googleError
        ? "Google Books indisponível ou com limite de consultas. Tentando Open Library…"
        : (searchResults.length ? "Buscando capas e edições complementares na Open Library…" : "Sem resultados no Google Books. Tentando Open Library…");
      try {
        const fallback=await fetch("https://openlibrary.org/search.json?q="+encodeURIComponent(query)+"&limit=10&fields=title,author_name,number_of_pages_median,isbn,publisher,first_publish_year,first_sentence,cover_i,key");
        if(!fallback.ok) throw new Error("Open Library HTTP "+fallback.status);
        const data2=await fallback.json();
        const openResults=(data2.docs||[]).map(normalizeOpenLibrary).filter(b=>b.title);
        if(googleError || !searchResults.length) searchResults=openResults;
        else {
          const known=new Set(searchResults.map(b=>(b.title+"|"+b.author).toLocaleLowerCase("pt-BR")));
          for(const item of openResults) {
            const key=(item.title+"|"+item.author).toLocaleLowerCase("pt-BR");
            if(!known.has(key) && (item.coverUrl || searchResults.length<10)) searchResults.push(item);
          }
          searchResults=searchResults.slice(0,15);
        }
      } catch(error) {
        openLibraryError=true;
      }
    }

    if(searchResults.length) {
      const sources=[...new Set(searchResults.map(b=>b.source))].join(" + ");
      el.lookupStatus.textContent="Resultados: "+sources+". Confira a edição antes de selecionar.";
    } else if(googleError && openLibraryError) {
      el.lookupStatus.className="lookup-status error";
      el.lookupStatus.textContent="As duas fontes estão indisponíveis no momento. Tente novamente mais tarde ou cadastre o livro manualmente.";
    } else {
      el.lookupStatus.textContent="Nenhum resultado encontrado. Você pode cadastrar o livro manualmente.";
    }
    renderLookupResults();
    el.lookupBtn.disabled=false;el.lookupBtn.textContent="Pesquisar";
  }

  $("addBookBtn").addEventListener("click",()=>openForm());
  $("closeDialog").addEventListener("click",closeForm);$("cancelDialog").addEventListener("click",closeForm);
  el.dialog.addEventListener("click",event=>{if(event.target===el.dialog)closeForm();});
  el.search.addEventListener("input",render);
  el.lookupBtn.addEventListener("click",searchBooks);
  el.lookup.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();searchBooks();}});
  el.lookupResults.addEventListener("click",event=>{
    const button=event.target.closest("[data-use-result]");if(!button)return;
    const book=searchResults[Number(button.dataset.useResult)];if(!book)return;
    el.title.value=book.title;el.author.value=book.author;el.total.value=book.total||"";
    el.isbn.value=book.isbn;el.publisher.value=book.publisher;el.synopsis.value=book.synopsis||"";showSelected(book);
    el.lookupStatus.textContent="Dados preenchidos. Revise as informações antes de salvar.";
  });
  $("clearSelected").addEventListener("click",()=>{selectedMetadata={coverUrl:"",source:"",sourceUrl:""};el.selected.hidden=true;el.selectedCover.removeAttribute("src");});
  document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>{
    activeFilter=tab.dataset.filter;
    document.querySelectorAll(".tab").forEach(item=>{const selected=item===tab;item.classList.toggle("active",selected);item.setAttribute("aria-selected",String(selected));});
    render();
  }));
  el.form.addEventListener("submit",event=>{
    event.preventDefault();
    const title=el.title.value.trim(),author=el.author.value.trim(),total=Number(el.total.value),current=Number(el.current.value);
    if(!title){el.error.textContent="Informe o título do livro.";el.title.focus();return;}
    if(!Number.isInteger(total)||total<1||total>100000){el.error.textContent="O total deve ser um número inteiro entre 1 e 100.000.";el.total.focus();return;}
    if(!Number.isInteger(current)||current<0||current>total){el.error.textContent="A página atual deve estar entre 0 e o total de páginas.";el.current.focus();return;}
    const existing=findBook(el.id.value),meta=selectedMetadata||{};
    const record={id:existing?.id||(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random()),title,author,total,current,notes:el.notes.value.trim(),
      isbn:el.isbn.value.trim(),publisher:el.publisher.value.trim(),synopsis:el.synopsis.value.trim(),publishedDate:meta.publishedDate??existing?.publishedDate??"",coverUrl:meta.coverUrl??existing?.coverUrl??"",source:meta.source??existing?.source??"",sourceUrl:meta.sourceUrl??existing?.sourceUrl??"",
      createdAt:existing?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};
    if(existing)books=books.map(b=>b.id===existing.id?record:b);else books.push(record);
    save();render();closeForm();notify(existing?"Livro atualizado.":"Livro adicionado à biblioteca.");
  });
  el.grid.addEventListener("click",event=>{
    const button=event.target.closest("button[data-action]");if(!button)return;
    const card=button.closest(".book-card"),book=findBook(card?.dataset.id);if(!book)return;
    const action=button.dataset.action;
    if(action==="edit")openForm(book);
    if(action==="delete"){
      if(!confirm('Excluir "'+book.title+'" da biblioteca? Esta ação não pode ser desfeita.'))return;
      books=books.filter(item=>item.id!==book.id);save();render();notify("Livro removido.");
    }
    if(action==="update"){
      const input=card.querySelector(".page-input"),page=Number(input.value);
      if(!Number.isInteger(page)||page<0||page>Number(book.total)){notify("Informe uma página válida.");input.value=book.current;return;}
      book.current=page;book.updatedAt=new Date().toISOString();save();render();notify(isComplete(book)?"Livro concluído! Parabéns pela leitura.":"Progresso atualizado.");
    }
  });
  $("exportBtn").addEventListener("click",()=>{
    if(!books.length){notify("Sua biblioteca ainda está vazia.");return;}
    const blob=new Blob([JSON.stringify({app:"ReadTrack",version:1.1,exportedAt:new Date().toISOString(),books},null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="readtrack-biblioteca.json";link.click();URL.revokeObjectURL(url);notify("Biblioteca exportada em JSON.");
  });
  render();
})();