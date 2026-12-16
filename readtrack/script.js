(() => {
  "use strict";
  const STORAGE_KEY = "readtrack.books.v1";
  const $ = (id) => document.getElementById(id);
  const elements = {
    grid:$("bookGrid"), dialog:$("bookDialog"), form:$("bookForm"), search:$("searchInput"),
    title:$("titleInput"), author:$("authorInput"), total:$("totalInput"), current:$("currentInput"),
    notes:$("notesInput"), id:$("bookId"), error:$("formError"), toast:$("toast")
  };
  let books = loadBooks();
  let activeFilter = "all";
  let toastTimer;

  function loadBooks() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(data) ? data.filter(book => book && typeof book.id === "string" && typeof book.title === "string") : [];
    } catch { return []; }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(books)); }
    catch { notify("Não foi possível salvar. Verifique o espaço do navegador."); }
  }
  function isComplete(book) { return Number(book.current) >= Number(book.total); }
  function progress(book) { return Math.min(100, Math.round((Number(book.current) / Number(book.total)) * 100)); }
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  }
  function notify(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elements.toast.classList.remove("show"), 2600);
  }
  function render() {
    const query = elements.search.value.trim().toLocaleLowerCase("pt-BR");
    const reading = books.filter(book => !isComplete(book));
    const completed = books.filter(isComplete);
    $("totalBooks").textContent = books.length;
    $("readingBooks").textContent = reading.length;
    $("completedBooks").textContent = completed.length;
    $("pagesRead").textContent = books.reduce((sum, book) => sum + Math.min(Number(book.current), Number(book.total)), 0).toLocaleString("pt-BR");
    $("countAll").textContent = books.length;
    $("countReading").textContent = reading.length;
    $("countCompleted").textContent = completed.length;

    const filtered = books.filter(book => {
      const matchesFilter = activeFilter === "all" || (activeFilter === "completed" ? isComplete(book) : !isComplete(book));
      const matchesSearch = (book.title + " " + (book.author || "")).toLocaleLowerCase("pt-BR").includes(query);
      return matchesFilter && matchesSearch;
    });
    filtered.sort((a,b) => (isComplete(a) - isComplete(b)) || (b.updatedAt || "").localeCompare(a.updatedAt || ""));
    if (!filtered.length) {
      const hasBooks = books.length > 0;
      elements.grid.innerHTML = `<div class="empty-state"><div class="empty-icon">▤</div><h3>${hasBooks ? "Nenhum livro encontrado" : "Sua biblioteca começa aqui"}</h3><p>${hasBooks ? "Tente outro termo ou filtro." : "Adicione seu primeiro livro e acompanhe cada página lida."}</p></div>`;
      return;
    }
    elements.grid.innerHTML = filtered.map(book => {
      const done = isComplete(book), pct = progress(book);
      const initial = escapeHTML((book.title.trim()[0] || "L").toLocaleUpperCase("pt-BR"));
      return `<article class="book-card" data-id="${escapeHTML(book.id)}">
        <div class="book-top"><div class="book-cover" aria-hidden="true">${initial}</div>
          <div class="book-info"><h3 class="book-title">${escapeHTML(book.title)}</h3><p class="book-author">${escapeHTML(book.author || "Autor não informado")}</p></div>
          <div class="book-actions"><button class="small-action" data-action="edit" title="Editar livro" aria-label="Editar ${escapeHTML(book.title)}">✎</button><button class="small-action" data-action="delete" title="Excluir livro" aria-label="Excluir ${escapeHTML(book.title)}">×</button></div>
        </div>
        <div class="progress-line" role="progressbar" aria-label="Progresso de ${escapeHTML(book.title)}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="progress-meta"><span>${Number(book.current).toLocaleString("pt-BR")} de ${Number(book.total).toLocaleString("pt-BR")} páginas</span><strong>${pct}%</strong></div>
        <div class="book-bottom"><span class="status-pill ${done ? "done" : ""}">${done ? "✓ Concluído" : "Em andamento"}</span>
          ${done ? '<span class="page-update">Leitura finalizada</span>' : `<label class="page-update">Página <input class="page-input" type="number" min="0" max="${Number(book.total)}" value="${Number(book.current)}" aria-label="Página atual de ${escapeHTML(book.title)}"><button class="small-action" data-action="update" title="Atualizar página" aria-label="Salvar página atual">↗</button></label>`}
        </div>
        ${book.notes ? `<p class="book-author" style="margin-top:13px;line-height:1.5">${escapeHTML(book.notes)}</p>` : ""}
      </article>`;
    }).join("");
  }
  function openForm(book = null) {
    elements.form.reset();
    elements.error.textContent = "";
    elements.id.value = book?.id || "";
    elements.title.value = book?.title || "";
    elements.author.value = book?.author || "";
    elements.total.value = book?.total ?? "";
    elements.current.value = book?.current ?? 0;
    elements.notes.value = book?.notes || "";
    $("dialogTitle").textContent = book ? "Editar livro" : "Adicionar livro";
    elements.dialog.showModal();
    elements.title.focus();
  }
  function closeForm() { elements.dialog.close(); }
  function findBook(id) { return books.find(book => book.id === id); }

  $("addBookBtn").addEventListener("click", () => openForm());
  $("closeDialog").addEventListener("click", closeForm);
  $("cancelDialog").addEventListener("click", closeForm);
  elements.dialog.addEventListener("click", event => { if (event.target === elements.dialog) closeForm(); });
  elements.search.addEventListener("input", render);
  document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => {
    activeFilter = tab.dataset.filter;
    document.querySelectorAll(".tab").forEach(item => {
      const selected = item === tab;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-selected", String(selected));
    });
    render();
  }));

  elements.form.addEventListener("submit", event => {
    event.preventDefault();
    const title = elements.title.value.trim();
    const author = elements.author.value.trim();
    const total = Number(elements.total.value);
    const current = Number(elements.current.value);
    if (!title) { elements.error.textContent = "Informe o título do livro."; elements.title.focus(); return; }
    if (!Number.isInteger(total) || total < 1 || total > 100000) { elements.error.textContent = "O total deve ser um número inteiro entre 1 e 100.000."; elements.total.focus(); return; }
    if (!Number.isInteger(current) || current < 0 || current > total) { elements.error.textContent = "A página atual deve estar entre 0 e o total de páginas."; elements.current.focus(); return; }
    const existing = findBook(elements.id.value);
    const record = { id:existing?.id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()), title, author, total, current, notes:elements.notes.value.trim(), createdAt:existing?.createdAt || new Date().toISOString(), updatedAt:new Date().toISOString() };
    if (existing) books = books.map(book => book.id === existing.id ? record : book);
    else books.push(record);
    save(); render(); closeForm(); notify(existing ? "Livro atualizado." : "Livro adicionado à biblioteca.");
  });

  elements.grid.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const card = button.closest(".book-card");
    const book = findBook(card?.dataset.id);
    if (!book) return;
    const action = button.dataset.action;
    if (action === "edit") openForm(book);
    if (action === "delete") {
      if (!confirm(`Excluir "${book.title}" da biblioteca? Esta ação não pode ser desfeita.`)) return;
      books = books.filter(item => item.id !== book.id);
      save(); render(); notify("Livro removido.");
    }
    if (action === "update") {
      const input = card.querySelector(".page-input");
      const page = Number(input.value);
      if (!Number.isInteger(page) || page < 0 || page > Number(book.total)) { notify("Informe uma página válida."); input.value = book.current; return; }
      book.current = page; book.updatedAt = new Date().toISOString();
      save(); render();
      notify(isComplete(book) ? "Livro concluído! Parabéns pela leitura." : "Progresso atualizado.");
    }
  });

  $("exportBtn").addEventListener("click", () => {
    if (!books.length) { notify("Sua biblioteca ainda está vazia."); return; }
    const blob = new Blob([JSON.stringify({app:"ReadTrack",version:1,exportedAt:new Date().toISOString(),books},null,2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = "readtrack-biblioteca.json"; link.click();
    URL.revokeObjectURL(url);
    notify("Biblioteca exportada em JSON.");
  });

  render();
})();