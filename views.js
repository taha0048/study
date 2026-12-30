import { FIRST, LAST, subjects, unconfirmed, exams, attendanceReminder } from './data.js';
import { dates, tunisParts, formatDate, duration, zonedInstant, nextExam, sessionsFor, studyFor, timeline, totals, remaining } from './model.js';

export function createViews(context) {
const {
  state, route, detail, selectedDate, calendarView, calendarMonth, calendarWeekStart,
  reflectionDate, mobileMenu, focusMode, searchOpen, searchQuery, exportStage,
  storageWarning, blockedSave, nav, icon, btn, link, subject, dot, hours,
  dateLong, shortDate, findSession, relevant, esc, timerText, timerPaused,
  searchResultsHtml
} = context;

const favorites = Array.isArray(state.favorites) ? state.favorites : [];
const isFav = id => favorites.includes(id);
const dailyTarget = state.preferences.dailyTargetMinutes ?? 360;
const breakMinutes = state.preferences.breakMinutes ?? 15;

function heartButton(id, labelName, cls = '') {
  const active = isFav(id);
  return `<button type="button" class="icon-button heart-button ${active ? 'is-favorited' : ''} ${cls}" data-action="toggle-favorite" data-id="${esc(id)}" aria-pressed="${active}" aria-label="${active ? 'Unpin' : 'Pin'} ${esc(labelName)}">
    <span class="liquid-heart" aria-hidden="true">
      <svg class="heart-outline" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
      </svg>
      <svg class="heart-fill" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
      </svg>
    </span>
  </button>`;
}

function brand() {
  return `<a class="brand" href="#overview" aria-label="Study OS overview">
    <span class="brand-mark"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M8 10.5 18 6l10 4.5v5L18 20 8 15.5z" fill="currentColor"/><path d="m8 19 10 4.5L28 19v4.5L18 28 8 23.5z" fill="currentColor"/><path d="m8 27 10 4.5L28 27" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
    <span class="brand-name">Study OS<small>EXAM WORKSPACE</small></span></a>`;
}

function navigation() {
  const item = ([id,label,ico]) => `<a href="#${id}" class="nav-item ${route === id ? 'active' : ''}" ${route === id ? 'aria-current="page"' : ''}>${icon(ico)}<span>${label}</span></a>`;
  return `<aside class="sidebar ${mobileMenu ? 'menu-open' : ''}" aria-label="Main navigation">
    ${brand()}<button type="button" class="icon-button menu-close" data-action="menu-close" aria-label="Close navigation">${icon('x')}</button>
    <div class="nav-group"><div class="nav-label">Workspace</div>${nav.slice(0,4).map(item).join('')}</div>
    <div class="nav-group"><div class="nav-label">Study tools</div>${nav.slice(4,6).map(item).join('')}</div>
    <div class="sidebar-bottom">${item(nav[6])}
      <div class="local-card"><span class="local-icon">${icon('layers')}</span><span><strong>Local workspace</strong><small>${blockedSave ? 'Recovery needed' : 'Saved on this device'}</small></span></div>
    </div></aside>`;
}

function searchControl() {
  return `<div class="search-expand ${searchOpen ? 'is-open' : ''}">
    <button type="button" class="search-trigger" data-action="search-toggle" aria-expanded="${searchOpen}" aria-controls="topbar-search-input" aria-label="${searchOpen ? 'Close search' : 'Search planner'}">
      ${icon('search')}<span>Search</span><kbd>/</kbd>
    </button>
    <div class="search-field-wrap" ${searchOpen ? '' : 'aria-hidden="true"'}>
      ${icon('search', 'search-field-icon')}
      <input id="topbar-search-input" type="search" data-search="topbar" placeholder="Search subjects, tasks or dates…" autocomplete="off" value="${esc(searchQuery || '')}" ${searchOpen ? '' : 'tabindex="-1"'}>
      <button type="button" class="search-clear" data-action="search-close" aria-label="Close search" ${searchOpen ? '' : 'tabindex="-1"'}>${icon('x')}</button>
      <div class="search-dropdown" role="listbox" aria-label="Search results" ${searchOpen && searchQuery?.trim() ? '' : 'hidden'}>
        ${searchResultsHtml ? searchResultsHtml(searchQuery) : ''}
      </div>
    </div>
  </div>`;
}

function shell(content) {
  const current = nav.find(n => n[0] === route)?.[1] || 'Overview';
  const p = tunisParts();
  return `<div class="shell">${navigation()}
    ${mobileMenu ? '<button type="button" class="menu-backdrop" data-action="menu-close" aria-label="Close navigation" tabindex="-1"></button>' : ''}
    <div class="workspace" ${mobileMenu ? 'inert' : ''}><header class="topbar">
      <button type="button" class="icon-button mobile-menu" data-action="menu" aria-label="Open navigation" aria-expanded="${mobileMenu}">${icon('menu')}</button>
      <div class="breadcrumbs"><span>Workspace</span>${icon('chevron-right')}<strong>${current}</strong></div>
      <div class="top-tools">${searchControl()}
        <span class="top-divider"></span><span class="local-time">${icon('globe')}<span>Tunis <b data-clock>${p.time}</b></span></span>
        <button type="button" class="icon-button theme-button" data-action="theme" aria-label="Switch to ${state.preferences.theme === 'dark' ? 'light' : 'dark'} theme">
          <span class="icon-swap" data-state="${state.preferences.theme}">${icon(state.preferences.theme === 'dark' ? 'sun' : 'moon')}</span>
        </button>
      </div></header>
      <main id="main" class="main-content" tabindex="-1">${storageWarning ? `<div class="warning" role="alert">${esc(storageWarning)} ${link('Open settings','settings')}</div>` : ''}${content}</main>
    </div>
    ${focusMode ? `<button type="button" class="focus-exit-pill" data-action="focus-mode-exit" aria-label="Exit focus mode">${icon('minimize-2')}<span>Exit focus mode</span><kbd>Esc</kbd></button>` : ''}
    </div>`;
}

function heading(title, subtitle, extra = '') {
  return `<div class="page-heading"><div><div class="eyebrow"><span class="eyebrow-line"></span>Revision workspace</div><h1>${title}</h1><p>${subtitle}</p></div>${extra}</div>`;
}

function dateStrip() {
  const index = dates.indexOf(selectedDate);
  const start = Math.min(Math.max(0, index - 2), dates.length - 7);
  return `<div class="date-strip" aria-label="Select agenda date">
    ${dates.slice(start, start + 7).map(d => `<button type="button" class="date-tile ${d === selectedDate ? 'selected' : ''}" data-action="select-date" data-date="${d}" aria-pressed="${d === selectedDate}" aria-label="${dateLong(d)}">
      <span>${formatDate(d,{weekday:'short'})}</span><strong>${formatDate(d,{day:'2-digit'})}</strong><i class="${exams.some(e=>e.date===d) ? 'exam-indicator' : ''}"></i></button>`).join('')}
    </div>`;
}

function sessionRow(e, compact = false) {
  const s = subject(e.subject), complete = !!state.completed[e.id];
  const actualMin = state.completed[e.id]?.minutes;
  return `<div class="agenda-row ${complete ? 'is-complete' : ''}" data-session-row="${esc(e.id)}">
    <div class="time-rail"><strong>${e.start}</strong><span>${e.end}</span></div>
    <div class="row-marker" style="--subject:${s.color}"></div>
    <div class="row-content"><div class="row-title">${esc(s.name)}</div><div class="row-subtitle">${esc(e.task)}</div>
      ${!compact ? `<div class="row-meta"><span>${complete && actualMin ? `${actualMin} min logged` : `${duration(e)} min`}</span><span aria-hidden="true">·</span><span>${complete ? 'Complete' : 'Planned'}</span></div>` : ''}
      ${!compact && state.notes[e.id] ? `<div class="row-note">${esc(state.notes[e.id])}</div>` : ''}</div>
    <div class="row-actions">
      <button type="button" class="icon-button row-play" data-action="focus-session" data-id="${e.id}" aria-label="Start focus for ${esc(s.name)}">${icon('play')}</button>
      <button type="button" class="check-button ${complete ? 'checked' : ''}" data-action="complete" data-id="${e.id}" aria-label="${complete ? 'Undo completion of' : 'Complete'} ${esc(s.name)}" aria-pressed="${complete}">
        <span class="icon-swap" data-state="${complete ? 'done' : 'todo'}">${icon('check')}</span>
      </button>
      <button type="button" class="icon-button row-more" data-action="session-menu" data-id="${e.id}" aria-haspopup="menu" aria-label="More actions for ${esc(s.name)}">${icon('ellipsis')}</button>
    </div></div>`;
}

function fixedRow(e) {
  const names = { break: 'Short break', lunch: e.start === '13:00' ? 'Meal / rest / transition' : 'Lunch / rest',
    morning: 'Wake up / breakfast / get ready', free: 'Free time / rest' };
  const label = e.type === 'exam' ? subject(e.subject).name : names[e.type];
  return `<div class="agenda-row fixed-row ${e.type}-row"><div class="time-rail"><strong>${e.start}</strong><span>${e.end}</span></div>
    <div class="row-marker"></div><div class="row-content"><div class="row-title">${e.type === 'exam' ? 'Exam · ' : ''}${esc(label)}</div>
    <div class="row-subtitle">${e.type === 'exam' ? (e.subject === 'pr' ? attendanceReminder : 'Official exam event') : e.type === 'break' ? 'Recovery break' : 'Non-study time'}</div></div>
    <span class="fixed-icon">${icon(e.type === 'exam' ? 'graduation-cap' : e.type === 'lunch' ? 'coffee' : 'clock')}</span></div>`;
}

function countdownCard(now = Date.now()) {
  const e = nextExam(now);
  if (!e) return `<section class="exam-card finished-card mask-reveal"><div class="card-kicker">${icon('graduation-cap')} Exam timetable</div><h2>Exams completed</h2><p>Rest and celebrate.</p>${link('View exam calendar','calendar','arrow-right')}</section>`;
  const delta = Math.max(0, zonedInstant(e.date,e.start) - now);
  const inProgress = delta === 0;
  const days = Math.floor(delta / 86400000), hrs = Math.floor((delta % 86400000) / 3600000);
  return `<section class="exam-card mask-reveal">
    <svg class="exam-orbit" viewBox="0 0 170 160" aria-hidden="true">
      ${[28,40,52,64,76,88,100].map(r=>`<circle cx="143" cy="65" r="${r}"/>`).join('')}
      <path d="M143 0v130M78 65h92"/>
    </svg>
    <div class="card-kicker">${icon('graduation-cap')} Next exam</div>
    <div class="countdown"><strong>${inProgress ? 'Now' : String(days).padStart(2,'0')}</strong><span>${inProgress ? 'in progress' : `days <b>·</b> ${hrs}h`}</span></div>
    <div class="exam-detail"><h2>${esc(subject(e.subject).name)}</h2>
      <div>${icon('calendar-days')}<span>${shortDate(e.date)} <b>·</b> ${e.start}–${e.end}</span></div></div>
  </section>`;
}

function focusCard() {
  const e = relevant();
  const isRunning = state.timer.end !== null;
  const ctaLabel = isRunning ? 'Resume focus session' : 'Start focus session';
  return `<section class="surface focus-card"><div class="section-kicker">${icon('timer')} Next focus block</div>
    ${e ? `<h3>${esc(subject(e.subject).name)}</h3><p>${esc(e.task)}</p>
      <div class="focus-meta">${icon('clock')} ${duration(e)} min <span aria-hidden="true">·</span> ${shortDate(e.date)}</div>
      ${btn(ctaLabel,'focus-session','play','button primary magnetic',`data-id="${e.id}"`)}` :
      `<p>No upcoming study sessions remain in this view.</p>${link('Open focus timer','focus','arrow-right')}`}
    </section>`;
}

function progressCard() {
  const t = totals(state, studyFor(state, selectedDate));
  const target = t.planned || dailyTarget;
  const percent = target ? Math.min(100, Math.round(t.actual / target * 100)) : 0;
  const remainingMin = Math.max(0, target - t.actual);
  return `<section class="surface progress-card"><div class="section-kicker">${icon('target')} Daily progress</div>
    <div class="progress-numbers"><strong>${hours(t.actual)}</strong><span> / ${hours(target)}</span></div>
    <div class="segmented-progress" role="progressbar" aria-label="Study minutes completed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}">
      ${Array.from({length:8},(_,i)=>`<i><b style="--fill:${Math.max(0,Math.min(100,percent*8-i*100))/100}"></b></i>`).join('')}</div>
    <div class="progress-caption"><span>${t.done} of ${t.count} sessions · ${remainingMin ? `${hours(remainingMin)} left` : 'Target met'}</span><strong>${percent}%</strong></div>
  </section>`;
}

function upcomingCard() {
  const now=Date.now(), upcoming=exams.filter(e=>zonedInstant(e.date,e.end)>now).slice(1,4);
  if(!upcoming.length) return '';
  return `<section class="surface upcoming-card"><div class="panel-heading"><div class="section-kicker">${icon('calendar-days')} Coming up</div>
    ${link('Calendar','calendar','arrow-up-right')}</div>
    ${upcoming.map(e=>`<a class="upcoming-item" href="#plan/${e.date}"><span class="upcoming-date">${formatDate(e.date,{month:'short'})}<strong>${formatDate(e.date,{day:'2-digit'})}</strong></span>
      <span><strong>${esc(subject(e.subject).name)}</strong><small>${e.start}–${e.end}</small></span></a>`).join('')}</section>`;
}

function pinnedAndPlanSummary() {
  const all = sessionsFor(state), totalAll = totals(state, all);
  const pinnedList = favorites.map(id => subjects.find(s => s.id === id) || (id === 'tc' ? unconfirmed : null)).filter(Boolean);
  const remainingDays = dates.filter(d => d >= tunisParts().date && exams.some(e => e.date >= d)).length;
  const pct = totalAll.planned ? Math.round(totalAll.actual / totalAll.planned * 100) : 0;

  return `<div class="overview-lower">
    <section class="surface pinned-panel">
      <div class="panel-heading">
        <div><div class="section-kicker">${icon('pin')} Pinned subjects</div><h2>Quick access</h2></div>
        ${link('All subjects','subjects','arrow-up-right')}
      </div>
      ${pinnedList.length ? `<div class="pinned-grid">${pinnedList.map(s => {
        const list = all.filter(e => e.subject === s.id);
        const st = totals(state, list);
        const ex = exams.find(e => e.subject === s.id);
        const sPct = st.count ? Math.round(st.done / st.count * 100) : 0;
        return `<a class="pinned-item" href="#subjects/${s.id}" data-shared-card="subject-${s.id}">
          <span class="pinned-swatch" style="--subject:${s.color || '#a7adb3'}"></span>
          <span class="pinned-info">
            <strong>${esc(s.name)}</strong>
            <small>${ex ? `${shortDate(ex.date)} · ${ex.start}` : 'Unconfirmed course'}${st.count ? ` · ${st.done}/${st.count} done` : ''}</small>
            ${st.count ? `<span class="thin-progress"><i style="width:${sPct}%;background:${s.color}"></i></span>` : ''}
          </span>
        </a>`;
      }).join('')}</div>` :
      `<div class="pinned-empty"><p>Pin priority subjects from the Subjects page to keep them one click away.</p>${link('Browse subjects','subjects','arrow-right')}</div>`}
    </section>
    <section class="surface plan-pulse-card">
      <div class="section-kicker">${icon('chart-no-axes-column')} Full revision plan</div>
      <div class="pulse-metrics">
        <div class="pulse-stat"><strong>${hours(totalAll.actual)}</strong><span>logged of ${hours(totalAll.planned)}</span></div>
        <div class="pulse-divider"></div>
        <div class="pulse-stat"><strong>${totalAll.done}<small>/${totalAll.count}</small></strong><span>sessions complete (${pct}%)</span></div>
        <div class="pulse-divider"></div>
        <div class="pulse-stat"><strong>${remainingDays}</strong><span>days to final exam</span></div>
      </div>
    </section>
  </div>`;
}

function overview() {
  const p = tunisParts(), t = totals(state,studyFor(state,selectedDate));
  const hour=Number(p.time.slice(0,2)), greeting=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
  const items = [...studyFor(state,selectedDate), ...exams.filter(e=>e.date===selectedDate)].sort((a,b)=>a.start.localeCompare(b.start));
  const preview = p.date < FIRST ? 'First study day' : p.date > LAST ? 'Planner period complete' : selectedDate === p.date ? 'Today' : 'Selected day';
  const agenda=`<section class="surface agenda-panel">
      <div class="panel-heading"><div><div class="section-kicker">${icon('list-todo')} ${preview}</div><h2>Daily agenda</h2></div>
        ${link('View full day','plan/' + selectedDate,'arrow-up-right')}</div>
      ${dateStrip()}
      <div class="agenda-caption"><strong>${dateLong(selectedDate)}</strong><span>${hours(t.planned)} planned · target ${hours(dailyTarget)}</span></div>
      <div class="agenda-list">${items.length ? items.slice(0,4).map(e=>e.type==='study'?sessionRow(e,true):fixedRow(e)).join('') :
        `<div class="empty-state">${icon('coffee')}<h3>Buffer / recovery day</h3><p>No mandatory study or exams are scheduled.</p>${btn('Add optional session','add-session','plus','button secondary')}</div>`}</div>
      ${items.length > 4 ? `<a class="agenda-footer" href="#plan/${selectedDate}">See all ${items.length} study and exam events ${icon('arrow-right')}</a>` : ''}
    </section>`;
  const exam=countdownCard(), focusNext=focusCard(), progress=progressCard(), upcoming=upcomingCard();
  const compact=matchMedia('(max-width: 900px)').matches;
  const lower = pinnedAndPlanSummary();
  return `${heading('Study overview', `${greeting} · ${formatDate(p.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · Africa/Tunis`)}
    <div class="overview-grid">${compact ? exam+focusNext+agenda+progress+upcoming+lower :
      `<div class="main-column">${agenda}${lower}</div><div class="right-rail">${exam}${focusNext}${progress}${upcoming}</div>`}</div>`;
}

function plan() {
  const t = totals(state,studyFor(state,selectedDate));
  const index = dates.indexOf(selectedDate);
  const pct = t.planned ? Math.min(100, Math.round(t.actual / t.planned * 100)) : 0;
  return `${heading('Daily plan','A time-blocked view of your revision and exams.',
    btn('Add session','add-session','plus','button primary'))}
    <section class="surface plan-panel">
      <div class="date-toolbar">
        <button type="button" class="icon-button" data-action="day-prev" aria-label="Previous day" ${index===0?'disabled':''}>${icon('chevron-left')}</button>
        <label class="date-select"><span class="sr-only">Plan date</span><select data-change="plan-date">
          ${dates.map(d=>`<option value="${d}" ${d===selectedDate?'selected':''}>${dateLong(d)} ${d.slice(0,4)}</option>`).join('')}</select></label>
        <button type="button" class="icon-button" data-action="day-next" aria-label="Next day" ${index===dates.length-1?'disabled':''}>${icon('chevron-right')}</button>
      </div>
      <div class="plan-summary"><div><div class="section-kicker">${icon('calendar-days')} ${selectedDate===tunisParts().date?'Today':'Scheduled day'}</div>
        <h2>${dateLong(selectedDate)}</h2></div><div class="summary-stat"><strong>${hours(t.planned)}</strong><span>planned study</span></div>
        <div class="summary-stat"><strong>${hours(t.actual)}</strong><span>completed (${pct}%)</span></div></div>
      ${t.planned ? `<div class="plan-meter"><i style="width:${pct}%"></i></div>` : ''}
      ${['2027-01-15','2027-01-16'].includes(selectedDate) ? '<p class="inline-message">Buffer / recovery day · Optional catch-up only.</p>' : ''}
      <div class="agenda-list full-list">${timeline(state,selectedDate).map(e=>e.type==='study'?sessionRow(e):fixedRow(e)).join('')}</div>
      <div class="bedtime-line">${icon('moon')} Bedtime · 22:00</div>
      ${selectedDate==='2027-01-14' && Date.now()>=zonedInstant('2027-01-14','15:30') ?
        '<div class="inline-message">Exams completed — rest and celebrate.</div>':''}
    </section>`;
}

function examStatus(e) {
  const now = Date.now();
  return now >= zonedInstant(e.date,e.end) ? 'Past' : now >= zonedInstant(e.date,e.start) ? 'In progress' : 'Upcoming';
}

function examItem(e) {
  const s = subject(e.subject);
  const status = examStatus(e);
  return `<div class="exam-item"><div class="exam-item-time"><strong>${e.start}</strong><span>${e.end}</span></div>
    <span class="exam-item-line" style="--subject:${s.color}"></span>
    <div class="exam-item-body"><strong>${esc(s.name)}</strong>
      ${s.alias ? `<small>Listed as ${esc(s.alias)} on the official timetable</small>` : ''}
      ${s.excluded ? `<small>${attendanceReminder}</small>` : ''}</div>
    <span class="meta-status ${status === 'In progress' ? 'is-live' : status === 'Past' ? 'is-past' : ''}">${status}</span></div>`;
}

function weekGrid() {
  const weekIdx = Math.max(0, Math.min(dates.length - 7, dates.indexOf(calendarWeekStart) >= 0 ? dates.indexOf(calendarWeekStart) : 0));
  const slice = dates.slice(weekIdx, weekIdx + 7);
  return `<div class="date-toolbar">
      <button type="button" class="icon-button" data-action="week-prev" aria-label="Previous week" ${weekIdx === 0 ? 'disabled' : ''}>${icon('chevron-left')}</button>
      <strong>${shortDate(slice[0])} — ${shortDate(slice[slice.length - 1])}</strong>
      <button type="button" class="icon-button" data-action="week-next" aria-label="Next week" ${weekIdx + 7 >= dates.length ? 'disabled' : ''}>${icon('chevron-right')}</button>
    </div>
    <div class="week-grid">
      ${slice.map(d => {
        const dayExams = exams.filter(e => e.date === d);
        const daySessions = studyFor(state, d);
        const t = totals(state, daySessions);
        const isToday = d === tunisParts().date;
        const isSelected = d === selectedDate;
        return `<div class="week-col ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}">
          <a class="week-col-head" href="#plan/${d}">
            <span>${formatDate(d,{weekday:'short'})}</span>
            <strong>${formatDate(d,{day:'2-digit'})}</strong>
            <small>${formatDate(d,{month:'short'})}</small>
          </a>
          <div class="week-col-body">
            ${dayExams.map(e => `<button type="button" class="week-event is-exam" style="--subject:${subject(e.subject).color}" data-action="exam-detail" data-id="${e.id}">
              <span>${e.start}</span><strong>${esc(subject(e.subject).name)}</strong>
            </button>`).join('')}
            ${daySessions.length ? `<a class="week-study-summary" href="#plan/${d}">
              <strong>${t.done}/${t.count} sessions</strong>
              <small>${hours(t.planned)} planned</small>
              <span class="thin-progress"><i style="width:${t.planned ? Math.round(t.actual / t.planned * 100) : 0}%"></i></span>
            </a>` : (!dayExams.length ? `<div class="week-empty">Buffer day</div>` : '')}
          </div>
        </div>`;
      }).join('')}
    </div>`;
}

function monthGrid() {
  const year = Number(calendarMonth.slice(0,4)), month = Number(calendarMonth.slice(5));
  const first = new Date(Date.UTC(year,month-1,1));
  const offset = (first.getUTCDay()+6)%7;
  const count = new Date(Date.UTC(year,month,0)).getUTCDate();
  return `<div class="month-grid">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div class="month-label">${d}</div>`).join('')}
    ${Array.from({length: Math.ceil((offset+count)/7)*7},(_,i)=>{
      const day = i-offset+1;
      if(day<1||day>count) return '<div class="month-cell blank"></div>';
      const d = calendarMonth+'-'+String(day).padStart(2,'0'), list = exams.filter(e=>e.date===d);
      const hasStudy = studyFor(state, d).length > 0;
      return `<div class="month-cell ${list.length ? 'has-exam' : ''} ${hasStudy ? 'has-study' : ''}"><strong>${day}</strong>${list.map(e=>`<button type="button" data-action="exam-detail" data-id="${e.id}" class="month-event" style="--subject:${subject(e.subject).color}" aria-label="${esc(subject(e.subject).name)}, ${shortDate(d)}, ${e.start}">
        <span class="month-event-time">${e.start}</span><span class="month-event-name">${esc(subject(e.subject).name)}</span></button>`).join('')}</div>`;
    }).join('')}</div>`;
}

function calendar() {
  const groups = [...new Set(exams.map(e=>e.date))];
  const viewTabs = [['day','Day'],['week','Week'],['month','Month']];
  const activeIdx = Math.max(0, viewTabs.findIndex(v => v[0] === calendarView));
  return `${heading('Exam calendar','Official timetable · All times in Africa/Tunis.')}
    <section class="surface content-panel">
      <div class="panel-heading"><h2>Exam timetable</h2>
        <div class="segmented-control segmented-3" role="group" aria-label="Calendar view" data-active-index="${activeIdx}">
          <span class="segment-indicator" aria-hidden="true"></span>
          ${viewTabs.map(([v,lbl])=>`<button type="button" data-action="calendar-view" data-value="${v}" aria-pressed="${calendarView===v}">${lbl}</button>`).join('')}
        </div>
      </div>
      ${calendarView==='day' ? groups.map(d=>`<div class="exam-group"><h3>${formatDate(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</h3>${exams.filter(e=>e.date===d).map(examItem).join('')}</div>`).join('') :
        calendarView==='week' ? weekGrid() :
        `<div class="date-toolbar"><button type="button" class="icon-button" data-action="month-prev" aria-label="Previous month" ${calendarMonth==='2026-12'?'disabled':''}>${icon('chevron-left')}</button>
          <strong>${formatDate(calendarMonth+'-01',{month:'long',year:'numeric'})}</strong>
          <button type="button" class="icon-button" data-action="month-next" aria-label="Next month" ${calendarMonth==='2027-01'?'disabled':''}>${icon('chevron-right')}</button></div>${monthGrid()}
          <div class="mobile-month-agenda"><h3>Exams this month</h3>
            ${exams.some(e=>e.date.startsWith(calendarMonth)) ? exams.filter(e=>e.date.startsWith(calendarMonth)).map(e=>
              `<div class="sub-date">${shortDate(e.date)}</div>${examItem(e)}`).join('') : '<p>No exams listed this month.</p>'}</div>`}
    </section>`;
}

function subjectPage() {
  const s = subjects.find(x=>x.id===detail);
  if(s) {
    const list = sessionsFor(state).filter(e=>e.subject===s.id), t = totals(state,list), exam = exams.find(e=>e.subject===s.id);
    const sPct = t.planned ? Math.round(t.actual / t.planned * 100) : 0;
    return `${heading(esc(s.name),s.excluded?'Exam visible · Excluded from revision sessions.':'Subject details, notes, and revision history.',
      `<div class="heading-actions">${heartButton(s.id, s.name)}${link('All subjects','subjects','arrow-right')}</div>`)}
      <div class="detail-grid" data-shared-detail="subject-${s.id}"><section class="surface content-panel"><div class="section-kicker">${icon('graduation-cap')} Official exam</div>
        ${examItem(exam)}
        ${s.priority ? '<p class="inline-meta-note">Priority subject for revision balance.</p>' : ''}
        <div class="section-kicker spaced">${icon('notebook-pen')} Subject notes</div>
        <form data-form="subject-note" data-id="${s.id}"><label class="field"><span>Notes & weak points</span><textarea name="note" rows="5" maxlength="5000" placeholder="Record formulas, questions, or weak topics to review…">${esc(state.notes[s.id]||'')}</textarea></label>
          <button class="button secondary" type="submit" data-save-btn="subject-note">${icon('save')}<span>Save notes</span></button></form></section>
      <section class="surface content-panel"><div class="section-kicker">${icon('target')} Revision progress</div>
        <div class="progress-numbers"><strong>${hours(t.actual)}</strong><span> / ${hours(t.planned)}</span></div>
        <div class="thin-progress spaced"><i style="width:${sPct}%;background:${s.color}"></i></div>
        <p class="spaced-sm">${t.done} of ${t.count} sessions complete · ${sPct}%</p></section></div>
      <section class="surface content-panel spaced"><h2>Study sessions</h2>
        ${list.length ? list.map((e,i)=>`${i===0 || list[i-1].date!==e.date ? `<div class="sub-date">${shortDate(e.date)}</div>` : ''}${sessionRow(e)}`).join('') :
          '<p>No revision sessions are scheduled for this subject.</p>'}</section>`;
  }
  if(detail==='tc') return `${heading(unconfirmed.name,'Unconfirmed course · No separate exam date supplied.',
    `<div class="heading-actions">${heartButton('tc', unconfirmed.name)}${link('All subjects','subjects','arrow-right')}</div>`)}
    <section class="surface content-panel" data-shared-detail="subject-tc"><h2>Course mapping note</h2><p>Record a clarification when you have one. This does not create an exam or revision sessions.</p>
      <form data-form="subject-note" data-id="tc"><label class="field"><span>Note or mapping</span><textarea name="note" rows="5" maxlength="5000">${esc(state.notes.tc||'')}</textarea></label>
        <button type="submit" class="button secondary" data-save-btn="subject-note">${icon('save')}<span>Save note</span></button></form></section>`;
  return `${heading('Subjects','Exam subjects, pinned shortcuts, and revision progress.')}
    <div class="subject-grid">${subjects.map(s=>{
      const exam=exams.find(e=>e.subject===s.id), t=totals(state,sessionsFor(state).filter(e=>e.subject===s.id));
      const percent=t.count?Math.round(t.done/t.count*100):0;
      const meta = [s.priority ? 'High priority' : '', s.excluded ? 'Excluded from revision' : ''].filter(Boolean).join(' · ');
      return `<article class="surface subject-card ${isFav(s.id) ? 'is-pinned' : ''}" data-shared-card="subject-${s.id}">
        <div class="subject-card-top">
          <span class="subject-symbol" style="--subject:${s.color}">${icon('book-open')}</span>
          <div class="subject-card-actions">
            ${heartButton(s.id, s.name, 'card-heart')}
            <a class="icon-button subject-open-link" href="#subjects/${s.id}" data-shared-open="subject-${s.id}" aria-label="Open ${esc(s.name)}">${icon('arrow-up-right')}</a>
          </div>
        </div>
        <a class="subject-card-link" href="#subjects/${s.id}" data-shared-open="subject-${s.id}">
          <h2>${esc(s.name)}</h2>
          <p>${shortDate(exam.date)} · ${exam.start}–${exam.end}</p>
          ${meta ? `<div class="subject-meta-text">${meta}</div>` : ''}
          <div class="thin-progress"><i style="width:${percent}%;background:${s.color}"></i></div>
          <small>${t.count ? `${t.done} / ${t.count} sessions complete` : 'Exam visible · no revision blocks'}</small>
        </a></article>`;
    }).join('')}
    <article class="surface subject-card ${isFav('tc') ? 'is-pinned' : ''}" data-shared-card="subject-tc">
      <div class="subject-card-top">
        <span class="subject-symbol">${icon('file-text')}</span>
        <div class="subject-card-actions">
          ${heartButton('tc', unconfirmed.name, 'card-heart')}
          <a class="icon-button subject-open-link" href="#subjects/tc" data-shared-open="subject-tc" aria-label="Open ${esc(unconfirmed.name)}">${icon('arrow-up-right')}</a>
        </div>
      </div>
      <a class="subject-card-link" href="#subjects/tc" data-shared-open="subject-tc">
        <h2>Tech de communication</h2><p>Unconfirmed course</p><small>No separate exam date supplied</small>
      </a></article></div>`;
}

function focus() {
  const t=state.timer, sec=remaining(t), length=t.total, e=findSession(t.sessionId);
  const ratio=Math.max(0,Math.min(1,sec/length));
  const status=t.finished?'complete':t.end!==null?'running':timerPaused||t.remaining<t.total?'paused':'idle';
  const statusLabel={complete:'Complete',running:'Running',paused:'Paused',idle:'Ready'}[status];
  const options=sessionsFor(state).filter(s=>!state.completed[s.id] || s.id===t.sessionId);
  const activeIdx = t.mode === 'break' ? 1 : 0;
  return `${heading('Focus timer', `Work in a ${state.preferences.focusMinutes}-minute focused block, then take a ${breakMinutes}-minute break.`,
    `<button type="button" class="button secondary focus-stage-btn" data-action="focus-mode-toggle" aria-pressed="${focusMode}">${icon(focusMode ? 'minimize-2' : 'maximize-2')}<span>${focusMode ? 'Exit focus mode' : 'Focus mode'}</span></button>`)}
    <div class="focus-layout"><section class="surface timer-panel mask-reveal" data-mode="${t.mode}" data-timer-state="${status}">
      <div class="segmented-control timer-tabs" role="group" aria-label="Timer mode" data-active-index="${activeIdx}">
        <span class="segment-indicator" aria-hidden="true"></span>
        <button type="button" data-action="timer-mode" data-value="focus" aria-pressed="${t.mode==='focus'}">Focus</button>
        <button type="button" data-action="timer-mode" data-value="break" aria-pressed="${t.mode==='break'}">Break</button>
      </div>
      <div class="timer-dial"><svg viewBox="0 0 240 240" aria-hidden="true">
        <g class="dial-ticks">${Array.from({length:60},(_,i)=>`<line class="${i%5===0?'major':''}" x1="235" y1="120" x2="239" y2="120" transform="rotate(${i*6} 120 120)"/>`).join('')}</g>
        <circle class="dial-track" cx="120" cy="120" r="108"/>
        <circle class="dial-inner" cx="120" cy="120" r="96"/>
        <circle class="dial-fill" cx="120" cy="120" r="108" stroke-dasharray="678.584" stroke-dashoffset="${678.584*(1-ratio)}"/></svg>
        <div><span class="timer-state">${statusLabel}</span><strong data-timer role="timer" aria-label="Time remaining" aria-live="off">${timerText(sec)}</strong><small>${t.mode==='focus' ? `${state.preferences.focusMinutes} min focus` : `${breakMinutes} min break`}</small></div></div>
      <div class="timer-controls">
        <button type="button" class="button primary magnetic" data-action="timer-toggle">
          <span class="icon-swap" data-state="${status}">${icon(status==='running'?'pause':status==='complete'?'rotate-ccw':'play')}</span>
          <span>${status==='running'?'Pause':status==='complete'?'Restart':status==='paused'?'Resume':'Start'}</span>
        </button>
        ${btn('Reset','timer-reset','rotate-ccw','button secondary')}
        ${t.mode==='break'?btn('Skip break','skip-break','skip-forward','button secondary'):''}</div>
      ${t.finished&&t.mode==='focus' ? `<div class="inline-message">Focus block finished. ${e?btn('Confirm study completion','complete','check','button secondary',`data-id="${e.id}"`):'Select a session to record completion.'}</div>` : ''}
    </section><section class="surface content-panel focus-side-panel"><div class="section-kicker">${icon('book-open')} Linked session</div>
      <label class="field"><span>Study session</span><select data-change="timer-session"><option value="">No linked session</option>
      ${options.map(s=>`<option value="${s.id}" ${s.id===t.sessionId?'selected':''}>${shortDate(s.date)} · ${esc(subject(s.subject).name)} · ${s.start}</option>`).join('')}</select></label>
      ${e? `<h3>${esc(subject(e.subject).name)}</h3><p>${esc(e.task)}</p>` : '<p>Select a scheduled task to associate it with the timer.</p>'}
      <p class="muted spaced-sm">Changing the linked session resets the timer. Completion is recorded only when you confirm your actual minutes.</p>
      <label class="switch-line"><span>Sound alert</span><input type="checkbox" role="switch" data-change="sound" ${state.preferences.sound?'checked':''}></label>
    </section></div>`;
}

function progress() {
  const all=sessionsFor(state), t=totals(state,all);
  const pct = t.planned ? Math.round(t.actual / t.planned * 100) : 0;
  return `${heading('Progress & review','Honest study metrics, mistakes and daily reflections.')}
    <div class="metric-grid"><section class="surface metric"><span>Completed study</span><strong>${hours(t.actual)}</strong><small>of ${hours(t.planned)} planned (${pct}%)</small></section>
      <section class="surface metric"><span>Sessions complete</span><strong>${t.done} <em>/ ${t.count}</em></strong><small>Across the 17-day planner period</small></section></div>
    <section class="surface content-panel spaced"><div class="panel-heading"><div><div class="section-kicker">${icon('chart-no-axes-column')} Study minutes</div><h2>Daily activity</h2></div></div>
      <div class="chart-wrap"><canvas id="activity-chart" role="img" aria-label="Daily planned and completed study minutes"></canvas></div>
      <details><summary>View daily data table</summary><div class="table-scroll"><table><thead><tr><th>Date</th><th>Planned</th><th>Completed</th></tr></thead>
      <tbody>${dates.map(d=>{const v=totals(state,studyFor(state,d));return `<tr><td>${shortDate(d)}</td><td>${v.planned} min</td><td>${v.actual} min</td></tr>`;}).join('')}</tbody></table></div></details></section>
    <section class="surface content-panel spaced"><h2>Subject progress</h2>
      ${subjects.filter(s=>!s.excluded).map(s=>{const v=totals(state,all.filter(e=>e.subject===s.id));const sp=v.count?Math.round(v.done/v.count*100):0;return `<div class="subject-progress">
        <span class="subject-progress-name">${dot(s.id)} ${esc(s.name)}</span>
        <span class="subject-progress-bar"><i style="width:${sp}%;background:${s.color}"></i></span>
        <strong>${v.done} / ${v.count}</strong></div>`;}).join('')}</section>
    <div class="detail-grid spaced"><section class="surface content-panel"><div class="panel-heading"><h2>Mistake log</h2>${btn('Add','add-mistake','plus','button secondary')}</div>
      ${state.mistakes.length?state.mistakes.map(m=>`<div class="log-item"><strong>${esc(subject(m.subject).name)}</strong><small>${shortDate(m.date)}</small><p>${esc(m.note)}</p>
        <div class="row-actions">${btn(m.reviewed?'Reviewed':'Mark reviewed','review-mistake',m.reviewed?'check':'','button secondary',`data-id="${m.id}"`)}
          ${btn('Delete','delete-mistake','trash-2','button subtle',`data-id="${m.id}"`)}</div></div>`).join(''):'<p class="spaced-sm">No mistakes logged yet. Record weak spots as you solve practice problems.</p>'}</section>
      <section class="surface content-panel"><h2>Daily reflection</h2><form data-form="reflection">
        <label class="field"><span>Date</span><select name="date" data-change="reflection-date">${dates.map(d=>`<option value="${d}" ${d===reflectionDate?'selected':''}>${shortDate(d)}</option>`).join('')}</select></label>
        ${[['understood','What did I understand?'],['difficult','What is still difficult?'],['tomorrow','What should I start with tomorrow?']].map(([k,label])=>
          `<label class="field"><span>${label}</span><textarea name="${k}" maxlength="5000" rows="2">${esc(state.reflections[reflectionDate]?.[k]||'')}</textarea></label>`).join('')}
        <button type="submit" class="button secondary" data-save-btn="reflection">${icon('save')}<span>Save reflection</span></button></form></section></div>`;
}

function settings() {
  const stage = exportStage || 'idle';
  const exportLabel = stage === 'preparing' ? 'Preparing backup…' : stage === 'ready' ? 'Ready' : stage === 'downloaded' ? 'Downloaded' : 'Download backup';
  const exportIcon = stage === 'preparing' ? 'loader-circle' : stage === 'downloaded' ? 'circle-check' : 'download';
  const focusVal = state.preferences.focusMinutes;
  const focusPct = Math.max(0, Math.min(100, ((focusVal - 25) / (60 - 25)) * 100));
  return `${heading('Settings & data','Appearance, study targets, motion preferences and local backups.')}
    <div class="settings-stack"><section class="surface content-panel"><h2>Preferences</h2>
      <div class="setting-row"><div><strong>Light theme</strong><p>Switch between dark olive and warm paper surfaces.</p></div>
        <input type="checkbox" role="switch" aria-label="Light theme" data-change="theme" ${state.preferences.theme==='light'?'checked':''}></div>
      <div class="setting-row"><div><strong>Sound alert</strong><p>Play a brief tone when a timer block ends.</p></div>
        <input type="checkbox" role="switch" aria-label="Sound alert" data-change="sound" ${state.preferences.sound?'checked':''}></div>
      <div class="setting-row"><div><strong>Reduce motion</strong><p>Minimize springs, magnetic effects and reveals alongside your system setting.</p></div>
        <input type="checkbox" role="switch" aria-label="Reduce motion" data-change="reduced-motion" ${state.preferences.reducedMotion?'checked':''}></div>
      <form data-form="timer-preference" class="setting-row setting-slider-row">
        <div><strong>Focus duration</strong><p>Default 45 min · Adjustable 25–60 min. Applies when timer resets.</p></div>
        <div class="slider-control">
          <div class="velocity-slider-wrap">
            <span class="velocity-tooltip" data-velocity-tooltip style="--pct:${focusPct}%">${focusVal}m</span>
            <input type="range" min="25" max="60" step="1" value="${focusVal}" data-velocity-slider aria-label="Focus duration minutes" style="--pct:${focusPct}%">
          </div>
          <label class="inline-num"><span class="sr-only">Focus minutes</span><input type="number" name="minutes" min="25" max="60" required value="${focusVal}" data-sync-slider></label>
          <button type="submit" class="button secondary" data-save-btn="timer-preference">Save</button>
        </div>
      </form>
      <form data-form="break-target-preference" class="setting-row">
        <div><strong>Break & daily target</strong><p>Default 15 min break · 6h (360 min) daily target.</p></div>
        <div class="inline-form">
          <label class="labeled-mini"><span>Break</span><input type="number" name="breakMinutes" min="5" max="30" required value="${breakMinutes}"></label>
          <label class="labeled-mini"><span>Target (m)</span><input type="number" name="dailyTargetMinutes" min="60" max="600" step="15" required value="${dailyTarget}"></label>
          <button type="submit" class="button secondary" data-save-btn="break-target-preference">Save</button>
        </div>
      </form>
      </section>
      <section class="surface content-panel"><h2>Planner backup</h2><p>Export your local planner state or restore a validated JSON backup. Backups never overwrite data without confirmation.</p>
        <div class="row-actions left">
          <button type="button" class="button secondary export-progress-btn" data-action="export" data-stage="${stage}" ${stage === 'preparing' ? 'disabled' : ''}>
            <span class="export-progress-fill" aria-hidden="true"></span>
            ${icon(exportIcon, stage === 'preparing' ? 'spin-icon' : '')}
            <span>${exportLabel}</span>
          </button>
          ${btn('Import backup','import','upload','button secondary')}
        </div>
        <input type="file" id="backup-file" accept=".json,application/json" hidden>
        ${blockedSave?`<div class="warning">Saved data needs recovery. ${btn('Download original data','export-original','download','button secondary')}
          ${btn('Use fresh workspace','recover','rotate-ccw','button secondary')}</div>`:''}</section>
      <section class="surface content-panel"><h2>Reset progress</h2><p>Clears completion records and resets the timer. Your timetable, edits, notes, pinned subjects and reflections remain.</p>
        <div class="row-actions left">
          <button type="button" class="button danger hold-button" data-action="hold-reset" aria-describedby="hold-hint">
            <span class="hold-fill" aria-hidden="true"></span>
            ${icon('rotate-ccw')}<span>Hold 2s to reset</span>
          </button>
          ${btn('Confirm via dialog','reset-confirm','','button subtle')}
        </div>
        <small id="hold-hint" class="muted">Press and hold to confirm, or release early to cancel safely.</small></section></div>`;
}

return { shell, overview, plan, calendar, subjectPage, focus, progress, settings, countdownCard, examItem };
}
