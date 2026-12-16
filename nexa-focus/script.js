(() => {
  'use strict';

  const STORAGE_KEY = 'nexa-focus-v1';
  const DEFAULTS = { focus: 25, short: 5, long: 15, goal: 4 };
  const MODES = {
    focus: { label: 'HORA DE CONCENTRAR', subtitle: 'Uma coisa de cada vez.', action: 'Começar foco' },
    short: { label: 'PAUSA CONSCIENTE', subtitle: 'Respire. Você está no caminho.', action: 'Começar pausa' },
    long: { label: 'PAUSA PARA RENOVAR', subtitle: 'Desacelere antes do próximo ciclo.', action: 'Começar pausa longa' }
  };
  const RING_LENGTH = 2 * Math.PI * 124;
  const $ = (id) => document.getElementById(id);

  const els = {
    todayLabel: $('todayLabel'), timerValue: $('timerValue'), timerCaption: $('timerCaption'),
    timerSubtitle: $('timerSubtitle'), progressRing: $('progressRing'), startButton: $('startButton'),
    resetButton: $('resetButton'), cycleCount: $('cycleCount'), cycleTrack: $('cycleTrack'),
    todaySessions: $('todaySessions'), todayMinutes: $('todayMinutes'), goalLabel: $('goalLabel'),
    goalBar: $('goalBar'), settingsDialog: $('settingsDialog'), settingsOpen: $('settingsOpen'),
    settingsForm: $('settingsForm'), focusMinutes: $('focusMinutes'), shortMinutes: $('shortMinutes'),
    longMinutes: $('longMinutes'), dailyGoal: $('dailyGoal'), toast: $('toast'),\n    weeklyChart: $('weeklyChart'), weeklySummary: $('weeklySummary'), exportCsv: $('exportCsv'), exportJson: $('exportJson')
  };

  function localDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function loadState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        settings: { ...DEFAULTS, ...(parsed.settings || {}) },
        stats: parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {},
        timer: parsed.timer && typeof parsed.timer === 'object' ? parsed.timer : null
      };
    } catch {
      return { settings: { ...DEFAULTS }, stats: {}, timer: null };
    }
  }

  const stored = loadState();
  let settings = stored.settings;
  let stats = stored.stats;
  let timer = stored.timer;
  let mode = timer && MODES[timer.mode] ? timer.mode : 'focus';
  let remainingMs = timer && Number.isFinite(timer.remainingMs) ? Math.max(0, timer.remainingMs) : settings[mode] * 60000;
  let deadline = timer && Number.isFinite(timer.deadline) ? timer.deadline : null;
  let running = Boolean(timer && timer.running && deadline);
  let ticker = null;
  let toastTimer = null;

  function todayStats() {
    const key = localDateKey();
    if (!stats[key]) stats[key] = { sessions: 0, focusMinutes: 0 };
    return stats[key];
  }

  function saveState() {
    const timerState = { mode, remainingMs, deadline, running };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ settings, stats, timer: timerState }));
    } catch (error) {
      console.warn('Não foi possível salvar o estado local.', error);
    }
  }

  function formatTime(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
  }

  function durationFor(currentMode) {
    return settings[currentMode] * 60 * 1000;
  }

  function setMode(nextMode, shouldSave = true) {
    if (!MODES[nextMode]) return;
    mode = nextMode;
    running = false;
    deadline = null;
    remainingMs = durationFor(mode);
    stopTicker();
    render();
    if (shouldSave) saveState();
  }

  function dateFromKey(key) {
    const [year, month, day] = key.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  function lastSevenDays() {
    const today = new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + index);
      const key = localDateKey(date);
      return { key, date, ...(stats[key] || { sessions: 0, focusMinutes: 0 }) };
    });
  }

  function renderHistory() {
    const days = lastSevenDays();
    const maxMinutes = Math.max(25, ...days.map(day => Number(day.focusMinutes) || 0));
    const totalSessions = days.reduce((sum, day) => sum + (Number(day.sessions) || 0), 0);
    const totalMinutes = days.reduce((sum, day) => sum + (Number(day.focusMinutes) || 0), 0);
    els.weeklySummary.textContent = totalSessions + ' sessões · ' + totalMinutes + ' min de foco nos últimos 7 dias';
    els.weeklyChart.innerHTML = days.map(day => {
      const minutes = Math.max(0, Number(day.focusMinutes) || 0);
      const height = minutes ? Math.max(5, Math.round((minutes / maxMinutes) * 100)) : 0;
      const label = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(day.date).replace('.', '');
      return '<div class="week-day" title="' + day.key + ': ' + minutes + ' min de foco">' +
        '<span class="week-value">' + (minutes || '') + '</span>' +
        '<div class="week-bar-track"><span class="week-bar" style="height:' + height + '%"></span></div>' +
        '<span class="week-label">' + label + '</span></div>';
    }).join('');
  }

  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function exportHistory(format) {
    const rows = Object.keys(stats).sort().map(key => ({
      date: key,
      sessions: Math.max(0, Number(stats[key]?.sessions) || 0),
      focusMinutes: Math.max(0, Number(stats[key]?.focusMinutes) || 0)
    }));
    if (!rows.length) {
      showToast('Ainda não há registros para exportar.');
      return;
    }
    const stamp = localDateKey();
    if (format === 'json') {
      downloadFile('nexa-focus-' + stamp + '.json', JSON.stringify({
        exportedAt: new Date().toISOString(),
        settings,
        dailyStats: rows
      }, null, 2), 'application/json;charset=utf-8');
    } else {
      const csv = ['Data,Sessoes,Minutos de foco', ...rows.map(row =>
        [row.date, row.sessions, row.focusMinutes].join(',')
      )].join('\\r\\n');
      downloadFile('nexa-focus-' + stamp + '.csv', '\\uFEFF' + csv, 'text/csv;charset=utf-8');
    }
    showToast('Histórico exportado.');
  }

  function render() {
    const duration = durationFor(mode);
    const progress = duration ? 1 - (remainingMs / duration) : 0;
    const today = todayStats();
    const count = today.sessions % 4;

    els.timerValue.textContent = formatTime(remainingMs);
    els.timerValue.dateTime = 'PT' + Math.floor(remainingMs / 60000) + 'M' + Math.floor((remainingMs % 60000) / 1000) + 'S';
    els.timerCaption.textContent = MODES[mode].label;
    els.timerSubtitle.textContent = MODES[mode].subtitle;
    els.progressRing.style.strokeDasharray = String(RING_LENGTH);
    els.progressRing.style.strokeDashoffset = String(RING_LENGTH * Math.min(1, Math.max(0, progress)));
    els.progressRing.style.stroke = mode === 'focus' ? 'var(--blue)' : 'var(--violet)';
    document.title = formatTime(remainingMs) + ' · NEXA Focus';
    els.startButton.querySelector('span').textContent = running ? 'Pausar sessão' : MODES[mode].action;
    els.startButton.querySelector('svg').innerHTML = running ? '<path d="M7 5h3v14H7zM14 5h3v14h-3z"/>' : '<path d="m8 5 11 7-11 7z"/>';
    els.startButton.querySelector('svg').style.fill = 'currentColor';

    els.cycleCount.textContent = String(count);
    Array.from(els.cycleTrack.children).forEach((node, index) => node.classList.toggle('done', index < count));
    els.cycleTrack.setAttribute('aria-label', count + ' de 4 sessões concluídas');
    els.todaySessions.textContent = String(today.sessions);
    els.todayMinutes.textContent = today.focusMinutes + ' min';
    const goalProgress = Math.min(100, Math.round((today.sessions / settings.goal) * 100));
    els.goalLabel.textContent = goalProgress + '%';
    els.goalBar.style.width = goalProgress + '%';
    document.body.dataset.mode = mode;
  }

  function persistTimer() {
    if (running && deadline) remainingMs = Math.max(0, deadline - Date.now());
    saveState();
  }

  function startTimer() {
    if (running) {
      remainingMs = Math.max(0, deadline - Date.now());
      running = false;
      deadline = null;
      stopTicker();
      saveState();
      render();
      return;
    }
    if (remainingMs <= 0) remainingMs = durationFor(mode);
    deadline = Date.now() + remainingMs;
    running = true;
    startTicker();
    saveState();
    render();
  }

  function startTicker() {
    stopTicker();
    ticker = window.setInterval(tick, 250);
  }

  function stopTicker() {
    if (ticker !== null) window.clearInterval(ticker);
    ticker = null;
  }

  function tick() {
    if (!running || !deadline) return;
    remainingMs = Math.max(0, deadline - Date.now());
    render();
    if (remainingMs <= 0) completeMode();
  }

  function completeMode() {
    const completedMode = mode;
    running = false;
    deadline = null;
    remainingMs = 0;
    stopTicker();

    if (completedMode === 'focus') {
      const today = todayStats();
      today.sessions += 1;
      today.focusMinutes += settings.focus;
      const nextMode = today.sessions % 4 === 0 ? 'long' : 'short';
      saveState();
      render();
      showToast(nextMode === 'long' ? 'Sessão concluída. Hora de uma pausa longa!' : 'Sessão concluída. Faça uma pausa curta.');
      setMode(nextMode);
    } else {
      showToast('Pausa concluída. Quando estiver pronto, retome o foco.');
      setMode('focus');
    }

    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification('NEXA Focus', { body: completedMode === 'focus' ? 'Sua sessão de foco terminou. Faça uma pausa.' : 'Sua pausa terminou. Pronto para voltar?' }); } catch { /* Notificações são opcionais. */ }
    }
  }

  function resetTimer() {
    running = false;
    deadline = null;
    remainingMs = durationFor(mode);
    stopTicker();
    saveState();
    render();
    showToast('Temporizador reiniciado.');
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('show');
    if (toastTimer !== null) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => els.toast.classList.remove('show'), 2600);
  }

  function openSettings() {
    els.focusMinutes.value = settings.focus;
    els.shortMinutes.value = settings.short;
    els.longMinutes.value = settings.long;
    els.dailyGoal.value = settings.goal;
    els.settingsDialog.showModal();
  }

  function saveSettings(event) {
    event.preventDefault();
    const next = {
      focus: Number(els.focusMinutes.value),
      short: Number(els.shortMinutes.value),
      long: Number(els.longMinutes.value),
      goal: Number(els.dailyGoal.value)
    };
    const valid = next.focus >= 1 && next.focus <= 120 &&
      next.short >= 1 && next.short <= 30 &&
      next.long >= 1 && next.long <= 60 &&
      next.goal >= 1 && next.goal <= 20 &&
      Object.values(next).every(Number.isInteger);
    if (!valid) {
      showToast('Confira os valores permitidos antes de salvar.');
      return;
    }
    settings = next;
    if (!running) remainingMs = durationFor(mode);
    saveState();
    render();
    els.settingsDialog.close();
    showToast('Configurações atualizadas.');
  }

  function requestNotifications() {
    if (!('Notification' in window) || Notification.permission !== 'default') return;
    // A permissão só é solicitada após uma ação explícita do usuário.
    Notification.requestPermission().catch(() => {});
  }

  document.querySelectorAll('[data-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-mode]').forEach((item) => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      setMode(button.dataset.mode);
    });
  });

  els.startButton.addEventListener('click', () => {
    requestNotifications();
    startTimer();
  });
  els.resetButton.addEventListener('click', resetTimer);
  els.settingsOpen.addEventListener('click', openSettings);
  els.settingsForm.addEventListener('submit', saveSettings);\n  els.exportCsv.addEventListener('click', () => exportHistory('csv'));\n  els.exportJson.addEventListener('click', () => exportHistory('json'));

  document.addEventListener('keydown', (event) => {
    if (event.code !== 'Space' || event.repeat || event.target.matches('input, textarea, button, select')) return;
    if (els.settingsDialog.open) return;
    event.preventDefault();
    startTimer();
  });

  window.addEventListener('pagehide', persistTimer);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && running) tick();
  });

  const now = new Date();
  els.todayLabel.textContent = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  if (running && deadline) {
    remainingMs = Math.max(0, deadline - Date.now());
    if (remainingMs <= 0) completeMode();
    else startTicker();
  } else if (remainingMs <= 0) {
    remainingMs = durationFor(mode);
  }
  render();
  saveState();
})();