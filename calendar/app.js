(function () {
  'use strict';

  const D = window.DateUtils;
  const WEEK_STARTS_ON = 0; // 0 = Sunday
  const DEFAULT_VIEW = 'month';
  const STORAGE_KEYS = { view: 'calendar.view', theme: 'calendar.theme' };

  // -------------------------------------------------------------------
  // Storage (wrapped: may be unavailable in private windows etc.)
  // -------------------------------------------------------------------
  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* ignore: preference just won't persist */
    }
  }

  // -------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------
  const savedView = readStorage(STORAGE_KEYS.view);
  const state = {
    view: D.VIEWS.includes(savedView) ? savedView : DEFAULT_VIEW,
    date: D.startOfDay(new Date()), // the date the current view is centered on
    today: D.startOfDay(new Date()),
  };

  const els = {
    view: document.getElementById('view'),
    label: document.getElementById('period-label'),
    todayBtn: document.getElementById('today-btn'),
    prevBtn: document.getElementById('prev-btn'),
    nextBtn: document.getElementById('next-btn'),
    themeBtn: document.getElementById('theme-btn'),
    viewButtons: Array.from(document.querySelectorAll('[data-view]')),
  };

  // -------------------------------------------------------------------
  // Actions
  // -------------------------------------------------------------------
  function setView(view, date) {
    if (!D.VIEWS.includes(view)) return;
    state.view = view;
    if (date) state.date = D.startOfDay(date);
    writeStorage(STORAGE_KEYS.view, view);
    render();
  }

  function go(dir) {
    state.date = D.shift(state.date, state.view, dir);
    render();
  }

  function goToday() {
    state.date = state.today;
    render();
  }

  // -------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------
  function render() {
    const label = D.formatPeriod(state.date, state.view, WEEK_STARTS_ON);
    els.label.textContent = label;
    document.title = `${label} · Calendar`;

    for (const btn of els.viewButtons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.view === state.view));
    }
    els.prevBtn.setAttribute('aria-label', `Previous ${state.view}`);
    els.nextBtn.setAttribute('aria-label', `Next ${state.view}`);

    els.view.className = `view is-${state.view}`;
    switch (state.view) {
      case 'day':
        renderTimeGrid([state.date]);
        break;
      case 'week':
        renderTimeGrid(D.getWeekDays(state.date, WEEK_STARTS_ON));
        break;
      case 'month':
        renderMonth();
        break;
      case 'year':
        renderYear();
        break;
    }
  }

  function todayAttrs(date) {
    return D.isSameDay(date, state.today) ? ' aria-current="date"' : '';
  }

  function renderMonth() {
    const year = state.date.getFullYear();
    const month = state.date.getMonth();
    const days = D.getMonthGrid(year, month, WEEK_STARTS_ON);
    const weekdays = D.getWeekdayNames(WEEK_STARTS_ON, 'short');

    const cells = days
      .map((d) => {
        const classes = ['month-cell'];
        if (d.getMonth() !== month) classes.push('is-outside');
        if (D.isSameDay(d, state.today)) classes.push('is-today');
        return `<button type="button" class="${classes.join(' ')}" data-goto="day" data-date="${D.toKey(d)}"
          aria-label="${D.formatFullDate(d)}"${todayAttrs(d)}><span class="day-num">${d.getDate()}</span></button>`;
      })
      .join('');

    els.view.innerHTML = `
      <div class="panel">
        <div class="month-weekdays" aria-hidden="true">${weekdays.map((n) => `<div>${n}</div>`).join('')}</div>
        <div class="month-grid">${cells}</div>
      </div>`;
  }

  function renderTimeGrid(days) {
    const isWeek = days.length > 1;
    const dow = D.getWeekdayNames(0, 'short'); // indexed by getDay()

    const heads = days
      .map((d) => {
        const today = D.isSameDay(d, state.today) ? ' is-today' : '';
        const inner = `<span class="tg-dow">${dow[d.getDay()]}</span><span class="day-num">${d.getDate()}</span>`;
        return isWeek
          ? `<button type="button" class="tg-day-head${today}" data-goto="day" data-date="${D.toKey(d)}"
              aria-label="${D.formatFullDate(d)}"${todayAttrs(d)}>${inner}</button>`
          : `<div class="tg-day-head${today}"${todayAttrs(d)}>${inner}</div>`;
      })
      .join('');

    let hourLabels = '';
    for (let h = 1; h < 24; h++) {
      hourLabels += `<div class="tg-hour-label" style="top: calc(var(--hour-height) * ${h})">${D.formatHour(h)}</div>`;
    }

    const cols = days
      .map((d) => {
        const isToday = D.isSameDay(d, state.today);
        return `<div class="tg-col${isToday ? ' is-today' : ''}">${isToday ? '<div class="now-line"></div>' : ''}</div>`;
      })
      .join('');

    els.view.innerHTML = `
      <div class="panel">
        <div class="tg-scroll" style="--cols: ${days.length}; --col-min: ${isWeek ? '80px' : '0px'}">
          <div class="tg-row tg-head"><div aria-hidden="true"></div>${heads}</div>
          <div class="tg-row tg-body"><div class="tg-hours" aria-hidden="true">${hourLabels}</div>${cols}</div>
        </div>
      </div>`;

    positionNowLine();

    // Scroll so the current time (or 7 AM if today isn't shown) is near the top.
    const scroller = els.view.querySelector('.tg-scroll');
    const hourHeight = parseFloat(getComputedStyle(scroller).getPropertyValue('--hour-height')) || 48;
    const showsToday = days.some((d) => D.isSameDay(d, state.today));
    const startHour = showsToday ? Math.max(new Date().getHours() - 1, 0) : 7;
    scroller.scrollTop = startHour * hourHeight;
  }

  function positionNowLine() {
    const line = els.view.querySelector('.now-line');
    if (!line) return;
    const now = new Date();
    const hours = now.getHours() + now.getMinutes() / 60;
    line.style.top = `calc(var(--hour-height) * ${hours})`;
  }

  function renderYear() {
    const year = state.date.getFullYear();
    const narrow = D.getWeekdayNames(WEEK_STARTS_ON, 'narrow');
    const dowRow = narrow.map((n) => `<div class="mini-dow" aria-hidden="true">${n}</div>`).join('');

    let months = '';
    for (let m = 0; m < 12; m++) {
      const isCurrent = year === state.today.getFullYear() && m === state.today.getMonth();
      const days = D.getMonthGrid(year, m, WEEK_STARTS_ON)
        .map((d) => {
          if (d.getMonth() !== m) return '<span aria-hidden="true"></span>';
          const today = D.isSameDay(d, state.today) ? ' is-today' : '';
          return `<button type="button" class="mini-day${today}" data-goto="day" data-date="${D.toKey(d)}"
            aria-label="${D.formatFullDate(d)}"${todayAttrs(d)}>${d.getDate()}</button>`;
        })
        .join('');

      months += `
        <section class="mini-month${isCurrent ? ' is-current' : ''}">
          <button type="button" class="mini-title" data-goto="month" data-date="${D.toKey(new Date(year, m, 1))}">
            ${D.getMonthName(m)}
          </button>
          <div class="mini-grid">${dowRow}${days}</div>
        </section>`;
    }

    els.view.innerHTML = `<div class="year-grid">${months}</div>`;
  }

  // -------------------------------------------------------------------
  // Theme
  // -------------------------------------------------------------------
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function effectiveTheme() {
    const chosen = document.documentElement.dataset.theme;
    if (chosen === 'light' || chosen === 'dark') return chosen;
    return darkQuery.matches ? 'dark' : 'light';
  }

  function updateThemeButton() {
    const isDark = effectiveTheme() === 'dark';
    const label = `Switch to ${isDark ? 'light' : 'dark'} mode`;
    els.themeBtn.dataset.icon = isDark ? 'sun' : 'moon';
    els.themeBtn.setAttribute('aria-label', label);
    els.themeBtn.title = label;
  }

  function toggleTheme() {
    const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    writeStorage(STORAGE_KEYS.theme, next);
    updateThemeButton();
  }

  // -------------------------------------------------------------------
  // Events
  // -------------------------------------------------------------------
  els.prevBtn.addEventListener('click', () => go(-1));
  els.nextBtn.addEventListener('click', () => go(1));
  els.todayBtn.addEventListener('click', goToday);
  els.themeBtn.addEventListener('click', toggleTheme);
  for (const btn of els.viewButtons) {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  }

  // Clicking a day or month inside a view drills into it.
  els.view.addEventListener('click', (event) => {
    const target = event.target.closest('[data-goto]');
    if (!target) return;
    setView(target.dataset.goto, D.fromKey(target.dataset.date));
  });

  // Keyboard shortcuts: ← / → move, T = today, D / W / M / Y switch views.
  const keyViews = { d: 'day', w: 'week', m: 'month', y: 'year' };
  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const tag = event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target.isContentEditable) return;

    const key = event.key.toLowerCase();
    if (event.key === 'ArrowLeft') go(-1);
    else if (event.key === 'ArrowRight') go(1);
    else if (key === 't') goToday();
    else if (keyViews[key]) setView(keyViews[key]);
    else return;
    event.preventDefault();
  });

  darkQuery.addEventListener('change', updateThemeButton);

  // Keep "today" and the current-time line fresh while the page stays open.
  setInterval(() => {
    const now = D.startOfDay(new Date());
    if (!D.isSameDay(now, state.today)) {
      state.today = now;
      render();
    } else {
      positionNowLine();
    }
  }, 30 * 1000);

  // -------------------------------------------------------------------
  // Start
  // -------------------------------------------------------------------
  updateThemeButton();
  render();
})();
