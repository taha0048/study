import { FIRST, LAST, subjects, unconfirmed, exams, attendanceReminder } from './data.js';
import { dates, tunisParts, formatDate, duration, zonedInstant, nextExam, sessionsFor, studyFor, timeline, totals, remaining } from './model.js';

export function createViews(context) {
const { state, route, detail, selectedDate, calendarView, calendarMonth, reflectionDate, mobileMenu, storageWarning, blockedSave, nav, icon, btn, link, subject, dot, hours, dateLong, shortDate, findSession, relevant, esc, timerText, timerPaused } = context;
function brand() {
  return `<a class="brand" href="#overview" aria-label="Study OS overview">
    <span class="brand-mark"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M8 10.5 18 6l10 4.5v5L18 20 8 15.5z" fill="currentColor"/><path d="m8 19 10 4.5L28 19v4.5L18 28 8 23.5z" fill="currentColor"/><path d="m8 27 10 4.5L28 27" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
    <span class="brand-name">Study OS<small>EXAM WORKSPACE</small></span></a>`;
}
function navigation() {
  const item = ([id,label,ico]) => `<a href="#${id}" class="nav-item ${route === id ? 'active' : ''}" ${route === id ? 'aria-current="page"' : ''}>${icon(ico)}<span>${label}</span></a>`;
  return `<aside class="sidebar ${mobileMenu ? 'menu-open' : ''}" aria-label="Main navigation">
    ${brand()}<button class="icon-button menu-close" data-action="menu-close" aria-label="Close navigation">${icon('x')}</button>
    <div class="nav-group"><div class="nav-label">Workspace</div>${nav.slice(0,4).map(item).join('')}</div>
    <div class="nav-group"><div class="nav-label">Study tools</div>${nav.slice(4,6).map(item).join('')}</div>
    <div class="sidebar-bottom">${item(nav[6])}
      <div class="local-card"><span class="local-icon">${icon('layers')}</span><span><strong>Local workspace</strong><small>${blockedSave ? 'Recovery needed' : 'Saved on this device'}</small></span><i class="local-dot"></i></div>
    </div></aside>`;
}
function shell(content) {
  const current = nav.find(n => n[0] === route)?.[1] || 'Overview';
  const p = tunisParts();
  return `<div class="shell">${navigation()}
    ${mobileMenu ? '<button class="menu-backdrop" data-action="menu-close" aria-label="Close navigation" tabindex="-1"></button>' : ''}
    <div class="workspace" ${mobileMenu?'inert':''}><header class="topbar">
      <button class="icon-button mobile-menu" data-action="menu" aria-label="Open navigation" aria-expanded="${mobileMenu}">${icon('menu')}</button>
      <div class="breadcrumbs"><span>Workspace</span>${icon('chevron-right')}<strong>${current}</strong></div>
      <div class="top-tools"><button class="search-trigger" data-action="search" aria-label="Search planner">${icon('search')}<span>Search</span><kbd>/</kbd></button>
        <span class="top-divider"></span><span class="local-time">${icon('globe')}<span>Tunis <b data-clock>${p.time}</b></span></span>
        <button class="icon-button theme-button" data-action="theme" aria-label="Switch to ${state.preferences.theme === 'dark' ? 'light' : 'dark'} theme">${icon(state.preferences.theme === 'dark' ? 'sun' : 'moon')}</button>
      </div></header>
      <main id="main" class="main-content" tabindex="-1">${storageWarning ? `<div class="warning" role="alert">${esc(storageWarning)} ${link('Open settings','settings')}</div>` : ''}${content}</main>
    </div></div>`;
}
function heading(title, subtitle, extra = '') {
  return `<div class="page-heading"><div><div class="eyebrow"><span class="eyebrow-line"></span>Revision workspace</div><h1>${title}</h1><p>${subtitle}</p></div>${extra}</div>`;
}
function dateStrip() {
  const index = dates.indexOf(selectedDate);
  const start = Math.min(Math.max(0, index - 2), dates.length - 7);
  return `<div class="date-strip" aria-label="Select agenda date">
    ${dates.slice(start,start+7).map(d => `<button class="date-tile ${d === selectedDate ? 'selected' : ''}" data-action="select-date" data-date="${d}" aria-pressed="${d === selectedDate}" aria-label="${dateLong(d)}">
      <span>${formatDate(d,{weekday:'short'})}</span><strong>${formatDate(d,{day:'2-digit'})}</strong><i class="${exams.some(e=>e.date===d) ? 'exam-indicator' : ''}"></i></button>`).join('')}
    </div>`;
}
function sessionRow(e, compact = false) {
  const s = subject(e.subject), complete = !!state.completed[e.id];
  return `<div class="agenda-row ${complete ? 'is-complete' : ''}" data-session-row="${esc(e.id)}">
    <div class="time-rail"><strong>${e.start}</strong><span>${e.end}</span></div>
    <div class="row-marker" style="--subject:${s.color}"></div>
    <div class="row-content"><div class="row-title">${esc(s.name)}</div><div class="row-subtitle">${esc(e.task)}</div>
      ${!compact ? `<div class="row-meta"><span>${duration(e)} min</span><span>·</span><span>${complete?'Complete':'Planned'}</span></div>` : ''}
      ${!compact && state.notes[e.id] ? `<div class="row-note">${esc(state.notes[e.id])}</div>` : ''}</div>
    <div class="row-actions">
      <button class="icon-button row-play" data-action="focus-session" data-id="${e.id}" aria-label="Start focus for ${esc(s.name)}">${icon('play')}</button>
      <button class="check-button ${complete ? 'checked' : ''}" data-action="complete" data-id="${e.id}" aria-label="${complete ? 'Undo completion of' : 'Complete'} ${esc(s.name)}" aria-pressed="${complete}">${icon('check')}</button>
      ${!compact ? `<button class="icon-button" data-action="edit-session" data-id="${e.id}" aria-label="Edit ${esc(s.name)} session">${icon('pencil')}</button>` : ''}
    </div></div>`;
}
function fixedRow(e) {
  const names = { break: 'Short break', lunch: e.start === '13:00' ? 'Meal / rest / transition' : 'Lunch / rest',
    morning: 'Wake up / breakfast / get ready', free: 'Free time / rest' };
  const label = e.type === 'exam' ? subject(e.subject).name : names[e.type];
  return `<div class="agenda-row fixed-row ${e.type}-row"><div class="time-rail"><strong>${e.start}</strong><span>${e.end}</span></div>
    <div class="row-marker"></div><div class="row-content"><div class="row-title">${e.type === 'exam' ? 'Exam · ' : ''}${esc(label)}</div>
    <div class="row-subtitle">${e.type === 'exam' ? (e.subject === 'pr' ? attendanceReminder : 'Exam event') : e.type === 'break' ? 'Recovery time' : 'Non-study time'}</div></div>
    <span class="fixed-icon">${icon(e.type === 'exam' ? 'graduation-cap' : e.type === 'lunch' ? 'coffee' : 'clock')}</span></div>`;
}
function countdownCard(now = Date.now()) {
  const e = nextExam(now);
  if (!e) return `<section class="exam-card finished-card"><div class="card-kicker">${icon('graduation-cap')} Exam timetable</div><h2>Exams completed</h2><p>Rest and celebrate.</p>${link('View exam calendar','calendar','arrow-right')}</section>`;
  const delta = Math.max(0, zonedInstant(e.date,e.start) - now);
  const inProgress = delta === 0;
  const days = Math.floor(delta / 86400000), hrs = Math.floor((delta % 86400000) / 3600000);
  return `<section class="exam-card">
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
  return `<section class="surface focus-card"><div class="section-kicker">${icon('timer')} Focus session</div>
    ${e ? `<h3>${esc(subject(e.subject).name)}</h3><p>${esc(e.task)}</p>
      <div class="focus-meta">${icon('clock')} ${duration(e)} min <span>·</span> ${shortDate(e.date)}</div>
      ${btn('Start focus session','focus-session','play','button primary',`data-id="${e.id}"`)}` :
      `<p>No upcoming study sessions remain in this view.</p>${link('Open focus timer','focus','arrow-right')}`}
    </section>`;
}
function progressCard() {
  const t = totals(state,studyFor(state,selectedDate));
  const percent = t.planned ? Math.min(100,Math.round(t.actual / t.planned * 100)) : 0;
  return `<section class="surface progress-card"><div class="section-kicker">${icon('target')} Daily progress</div>
    <div class="progress-numbers"><strong>${hours(t.actual)}</strong><span> / ${hours(t.planned)}</span></div>
    <div class="segmented-progress" role="progressbar" aria-label="Study minutes completed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}">
      ${Array.from({length:8},(_,i)=>`<i><b style="--fill:${Math.max(0,Math.min(100,percent*8-i*100))/100}"></b></i>`).join('')}</div>
    <div class="progress-caption"><span>${t.done} of ${t.count} sessions complete</span><strong>${percent}%</strong></div>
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
function overview() {
  const p = tunisParts(), t = totals(state,studyFor(state,selectedDate));
  const hour=Number(p.time.slice(0,2)), greeting=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
  const items = [...studyFor(state,selectedDate), ...exams.filter(e=>e.date===selectedDate)].sort((a,b)=>a.start.localeCompare(b.start));
  const preview = p.date < FIRST ? 'First study day' : p.date > LAST ? 'Planner period complete' : selectedDate === p.date ? 'Today' : 'Selected day';
  const agenda=`<section class="surface agenda-panel">
      <div class="panel-heading"><div><div class="section-kicker">${icon('list-todo')} ${preview}</div><h2>Daily agenda</h2></div>
        ${link('View full day','plan/' + selectedDate,'arrow-up-right')}</div>
      ${dateStrip()}
      <div class="agenda-caption"><strong>${dateLong(selectedDate)}</strong><span>${hours(t.planned)} planned</span></div>
      <div class="agenda-list">${items.length ? items.slice(0,4).map(e=>e.type==='study'?sessionRow(e,true):fixedRow(e)).join('') :
        `<div class="empty-state">${icon('coffee')}<h3>Buffer / recovery day</h3><p>No mandatory study or exams are scheduled.</p>${btn('Add optional session','add-session','plus','button secondary')}</div>`}</div>
      ${items.length > 4 ? `<a class="agenda-footer" href="#plan/${selectedDate}">See all ${items.length} study and exam events ${icon('arrow-right')}</a>` : ''}
    </section>`;
  const exam=countdownCard(), focusNext=focusCard(), progress=progressCard(), upcoming=upcomingCard();
  const compact=matchMedia('(max-width: 900px)').matches;
  return `${heading('Study overview', `${greeting} · ${formatDate(p.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · Africa/Tunis`)}
    <div class="overview-grid">${compact ? exam+focusNext+agenda+progress+upcoming :
      agenda+`<div class="right-rail">${exam}${focusNext}${progress}${upcoming}</div>`}</div>`;
}
function plan() {
  const t = totals(state,studyFor(state,selectedDate));
  const index = dates.indexOf(selectedDate);
  return `${heading('Daily plan','A time-blocked view of your revision and exams.',
    btn('Add session','add-session','plus','button primary'))}
    <section class="surface plan-panel">
      <div class="date-toolbar">
        <button class="icon-button" data-action="day-prev" aria-label="Previous day" ${index===0?'disabled':''}>${icon('chevron-left')}</button>
        <label class="date-select"><span class="sr-only">Plan date</span><select data-change="plan-date">
          ${dates.map(d=>`<option value="${d}" ${d===selectedDate?'selected':''}>${dateLong(d)} ${d.slice(0,4)}</option>`).join('')}</select></label>
        <button class="icon-button" data-action="day-next" aria-label="Next day" ${index===dates.length-1?'disabled':''}>${icon('chevron-right')}</button>
      </div>
      <div class="plan-summary"><div><div class="section-kicker">${icon('calendar-days')} ${selectedDate===tunisParts().date?'Today':'Scheduled day'}</div>
        <h2>${dateLong(selectedDate)}</h2></div><div class="summary-stat"><strong>${hours(t.planned)}</strong><span>planned study</span></div>
        <div class="summary-stat"><strong>${hours(t.actual)}</strong><span>completed study</span></div></div>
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
  return `<div class="exam-item"><div class="exam-item-time"><strong>${e.start}</strong><span>${e.end}</span></div>
    <span class="exam-item-line" style="--subject:${s.color}"></span>
    <div class="exam-item-body"><strong>${esc(s.name)}</strong>
      ${s.alias? `<small>Listed as ${esc(s.alias)} on the supplied timetable</small>` : ''}
      ${s.excluded? `<small>${attendanceReminder}</small>` : ''}</div>
    <span class="status-pill">${examStatus(e)}</span></div>`;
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
      return `<div class="month-cell"><strong>${day}</strong>${list.map(e=>`<button data-action="exam-detail" data-id="${e.id}" class="month-event" aria-label="${esc(subject(e.subject).name)}, ${shortDate(d)}, ${e.start}">
        <span class="month-event-time">${e.start}</span><span class="month-event-name"> · ${esc(subject(e.subject).name)}</span></button>`).join('')}</div>`;
    }).join('')}</div>`;
}
function calendar() {
  const groups = [...new Set(exams.map(e=>e.date))];
  return `${heading('Exam calendar','Official timetable · All times in Africa/Tunis.')}
    <section class="surface content-panel">
      <div class="panel-heading"><h2>Exam timetable</h2><div class="segmented-control" aria-label="Calendar view"><span class="segment-indicator" aria-hidden="true"></span>
        ${['list','month'].map(v=>`<button data-action="calendar-view" data-value="${v}" aria-pressed="${calendarView===v}">${v==='list'?'Agenda':'Month'}</button>`).join('')}</div></div>
      ${calendarView==='list' ? groups.map(d=>`<div class="exam-group"><h3>${formatDate(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</h3>${exams.filter(e=>e.date===d).map(examItem).join('')}</div>`).join('') :
        `<div class="date-toolbar"><button class="icon-button" data-action="month-prev" aria-label="Previous month" ${calendarMonth==='2026-12'?'disabled':''}>${icon('chevron-left')}</button>
          <strong>${formatDate(calendarMonth+'-01',{month:'long',year:'numeric'})}</strong>
          <button class="icon-button" data-action="month-next" aria-label="Next month" ${calendarMonth==='2027-01'?'disabled':''}>${icon('chevron-right')}</button></div>${monthGrid()}
          <div class="mobile-month-agenda"><h3>Exams this month</h3>
            ${exams.some(e=>e.date.startsWith(calendarMonth)) ? exams.filter(e=>e.date.startsWith(calendarMonth)).map(e=>
              `<div class="sub-date">${shortDate(e.date)}</div>${examItem(e)}`).join('') : '<p>No exams listed this month.</p>'}</div>`}
    </section>`;
}
function subjectPage() {
  const s = subjects.find(x=>x.id===detail);
  if(s) {
    const list = sessionsFor(state).filter(e=>e.subject===s.id), t = totals(state,list), exam = exams.find(e=>e.subject===s.id);
    return `${heading(esc(s.name),s.excluded?'Excluded from revision sessions.':'Subject details and revision history.',link('All subjects','subjects','arrow-right'))}
      <div class="detail-grid"><section class="surface content-panel"><div class="section-kicker">${icon('graduation-cap')} Exam</div>
        ${examItem(exam)}${s.priority?'<span class="priority-tag">High priority</span>':''}
        <div class="section-kicker spaced">${icon('notebook-pen')} Subject notes</div>
        <form data-form="subject-note" data-id="${s.id}"><label class="field"><span>Notes</span><textarea name="note" rows="5" maxlength="5000">${esc(state.notes[s.id]||'')}</textarea></label>
          <button class="button secondary" type="submit">${icon('save')} Save notes</button></form></section>
      <section class="surface content-panel"><div class="section-kicker">${icon('target')} Revision</div>
        <div class="progress-numbers"><strong>${hours(t.actual)}</strong><span> / ${hours(t.planned)}</span></div>
        <p>${t.done} of ${t.count} sessions complete</p></section></div>
      <section class="surface content-panel spaced"><h2>Study sessions</h2>
        ${list.length ? list.map((e,i)=>`${i===0 || list[i-1].date!==e.date ? `<div class="sub-date">${shortDate(e.date)}</div>` : ''}${sessionRow(e)}`).join('') :
          '<p>No revision sessions are scheduled for this subject.</p>'}</section>`;
  }
  if(detail==='tc') return `${heading(unconfirmed.name,'Unconfirmed course · No separate exam date supplied.',link('All subjects','subjects','arrow-right'))}
    <section class="surface content-panel"><h2>Course mapping note</h2><p>Record a clarification when you have one. This does not create an exam or revision sessions.</p>
      <form data-form="subject-note" data-id="tc"><label class="field"><span>Note or mapping</span><textarea name="note" rows="5" maxlength="5000">${esc(state.notes.tc||'')}</textarea></label>
        <button type="submit" class="button secondary">${icon('save')} Save note</button></form></section>`;
  return `${heading('Subjects','Exam subjects and their revision progress.')}
    <div class="subject-grid">${subjects.map(s=>{
      const exam=exams.find(e=>e.subject===s.id), t=totals(state,sessionsFor(state).filter(e=>e.subject===s.id));
      const percent=t.count?Math.round(t.done/t.count*100):0;
      return `<a class="surface subject-card" href="#subjects/${s.id}">
        <div class="subject-card-top"><span class="subject-symbol" style="--subject:${s.color}">${icon('book-open')}</span>${icon('arrow-up-right')}</div>
        <h2>${esc(s.name)}</h2><p>${shortDate(exam.date)} · ${exam.start}–${exam.end}</p>
        <div class="subject-tags">${s.priority?'<span class="priority-tag">High priority</span>':''}${s.excluded?'<span class="status-pill">Excluded from revision</span>':''}</div>
        <div class="thin-progress"><i style="width:${percent}%;background:${s.color}"></i></div>
        <small>${t.done} / ${t.count} sessions complete</small></a>`;
    }).join('')}
    <a class="surface subject-card" href="#subjects/tc"><div class="subject-card-top"><span class="subject-symbol">${icon('file-text')}</span>${icon('arrow-up-right')}</div>
      <h2>Tech de communication</h2><p>Unconfirmed course</p><small>No separate exam date supplied</small></a></div>`;
}
function focus() {
  const t=state.timer, sec=remaining(t), length=t.total, e=findSession(t.sessionId);
  const ratio=Math.max(0,Math.min(1,sec/length));
  const status=t.finished?'complete':t.end!==null?'running':timerPaused||t.remaining<t.total?'paused':'idle';
  const statusLabel={complete:'Complete',running:'Running',paused:'Paused',idle:'Ready'}[status];
  const options=sessionsFor(state).filter(s=>!state.completed[s.id] || s.id===t.sessionId);
  return `${heading('Focus timer','Work in a focused block, then take a 15-minute break.')}
    <div class="focus-layout"><section class="surface timer-panel" data-mode="${t.mode}" data-timer-state="${status}">
      <div class="segmented-control timer-tabs" aria-label="Timer mode"><span class="segment-indicator" aria-hidden="true"></span><button data-action="timer-mode" data-value="focus" aria-pressed="${t.mode==='focus'}">Focus</button>
        <button data-action="timer-mode" data-value="break" aria-pressed="${t.mode==='break'}">Break</button></div>
      <div class="timer-dial"><svg viewBox="0 0 240 240" aria-hidden="true">
        <g class="dial-ticks">${Array.from({length:60},(_,i)=>`<line class="${i%5===0?'major':''}" x1="235" y1="120" x2="239" y2="120" transform="rotate(${i*6} 120 120)"/>`).join('')}</g>
        <circle class="dial-track" cx="120" cy="120" r="108"/>
        <circle class="dial-inner" cx="120" cy="120" r="96"/>
        <circle class="dial-fill" cx="120" cy="120" r="108" stroke-dasharray="678.584" stroke-dashoffset="${678.584*(1-ratio)}"/></svg>
        <div><span class="timer-state">${statusLabel}</span><strong data-timer role="timer" aria-label="Time remaining" aria-live="off">${timerText(sec)}</strong><small>${t.mode==='focus'?'Focus block':'Break'}</small></div></div>
      <div class="timer-controls">${btn(status==='running'?'Pause':status==='complete'?'Restart':status==='paused'?'Resume':'Start','timer-toggle',status==='running'?'pause':status==='complete'?'rotate-ccw':'play','button primary')}
        ${btn('Reset','timer-reset','rotate-ccw','button secondary')}
        ${t.mode==='break'?btn('Skip break','skip-break','skip-forward','button secondary'):''}</div>
      ${t.finished&&t.mode==='focus' ? `<div class="inline-message">Focus block finished. ${e?btn('Confirm study completion','complete','check','button secondary',`data-id="${e.id}"`):'Select a session to record completion.'}</div>` : ''}
    </section><section class="surface content-panel"><div class="section-kicker">${icon('book-open')} Linked session</div>
      <label class="field"><span>Study session</span><select data-change="timer-session"><option value="">No linked session</option>
      ${options.map(s=>`<option value="${s.id}" ${s.id===t.sessionId?'selected':''}>${shortDate(s.date)} · ${esc(subject(s.subject).name)} · ${s.start}</option>`).join('')}</select></label>
      ${e? `<h3>${esc(subject(e.subject).name)}</h3><p>${esc(e.task)}</p>` : '<p>Select a scheduled task to associate it with the timer.</p>'}
      <p class="muted">Changing the linked session resets the timer. A finished, unlinked block can be linked without resetting. Completion is recorded only when you confirm it.</p>
      <label class="switch-line"><span>Sound alert</span><input type="checkbox" role="switch" data-change="sound" ${state.preferences.sound?'checked':''}></label>
    </section></div>`;
}
function progress() {
  const all=sessionsFor(state), t=totals(state,all);
  return `${heading('Progress & review','Study time, mistakes and daily reflections.')}
    <div class="metric-grid"><section class="surface metric"><span>Completed study</span><strong>${hours(t.actual)}</strong><small>of ${hours(t.planned)} planned</small></section>
      <section class="surface metric"><span>Sessions complete</span><strong>${t.done} <em>/ ${t.count}</em></strong><small>Across the planner period</small></section></div>
    <section class="surface content-panel spaced"><div class="panel-heading"><div><div class="section-kicker">${icon('chart-no-axes-column')} Study minutes</div><h2>Daily activity</h2></div></div>
      <div class="chart-wrap"><canvas id="activity-chart" role="img" aria-label="Daily planned and completed study minutes"></canvas></div>
      <details><summary>View daily data</summary><div class="table-scroll"><table><thead><tr><th>Date</th><th>Planned</th><th>Completed</th></tr></thead>
      <tbody>${dates.map(d=>{const v=totals(state,studyFor(state,d));return `<tr><td>${shortDate(d)}</td><td>${v.planned} min</td><td>${v.actual} min</td></tr>`;}).join('')}</tbody></table></div></details></section>
    <section class="surface content-panel spaced"><h2>Subject progress</h2>
      ${subjects.filter(s=>!s.excluded).map(s=>{const v=totals(state,all.filter(e=>e.subject===s.id));return `<div class="subject-progress"><span>${dot(s.id)} ${esc(s.name)}</span><strong>${v.done} / ${v.count}</strong></div>`;}).join('')}</section>
    <div class="detail-grid spaced"><section class="surface content-panel"><div class="panel-heading"><h2>Mistake log</h2>${btn('Add','add-mistake','plus','button secondary')}</div>
      ${state.mistakes.length?state.mistakes.map(m=>`<div class="log-item"><strong>${esc(subject(m.subject).name)}</strong><small>${shortDate(m.date)}</small><p>${esc(m.note)}</p>
        <div class="row-actions">${btn(m.reviewed?'Reviewed':'Mark reviewed','review-mistake',m.reviewed?'check':'','button secondary',`data-id="${m.id}"`)}
          ${btn('Delete','delete-mistake','trash-2','button subtle',`data-id="${m.id}"`)}</div></div>`).join(''):'<p>No mistakes logged yet.</p>'}</section>
      <section class="surface content-panel"><h2>Daily reflection</h2><form data-form="reflection">
        <label class="field"><span>Date</span><select name="date" data-change="reflection-date">${dates.map(d=>`<option value="${d}" ${d===reflectionDate?'selected':''}>${shortDate(d)}</option>`).join('')}</select></label>
        ${[['understood','What did I understand?'],['difficult','What is still difficult?'],['tomorrow','What should I start with tomorrow?']].map(([k,label])=>
          `<label class="field"><span>${label}</span><textarea name="${k}" maxlength="5000" rows="2">${esc(state.reflections[reflectionDate]?.[k]||'')}</textarea></label>`).join('')}
        <button type="submit" class="button secondary">${icon('save')} Save reflection</button></form></section></div>`;
}
function settings() {
  return `${heading('Settings & data','Appearance, timer preferences and local backups.')}
    <div class="settings-stack"><section class="surface content-panel"><h2>Preferences</h2>
      <div class="setting-row"><div><strong>Light theme</strong><p>Switch the workspace appearance.</p></div>
        <input type="checkbox" role="switch" aria-label="Light theme" data-change="theme" ${state.preferences.theme==='light'?'checked':''}></div>
      <div class="setting-row"><div><strong>Sound alert</strong><p>Play a brief tone when a timer ends.</p></div>
        <input type="checkbox" role="switch" aria-label="Sound alert" data-change="sound" ${state.preferences.sound?'checked':''}></div>
      <form data-form="timer-preference" class="setting-row"><div><strong>Focus duration</strong><p>Applies when the timer is reset. Maximum 60 minutes.</p></div>
        <div class="inline-form"><label><span class="sr-only">Focus minutes</span><input type="number" name="minutes" min="1" max="60" required value="${state.preferences.focusMinutes}"></label>
          <button type="submit" class="button secondary">Save</button></div></form></section>
      <section class="surface content-panel"><h2>Planner backup</h2><p>Export your local planner state or restore a validated JSON backup.</p>
        <div class="row-actions left">${btn('Download backup','export','download','button secondary')}
          ${btn('Import backup','import','upload','button secondary')}</div>
        <input type="file" id="backup-file" accept=".json,application/json" hidden>
        ${blockedSave?`<div class="warning">Saved data needs recovery. ${btn('Download original data','export-original','download','button secondary')}
          ${btn('Use fresh workspace','recover','rotate-ccw','button secondary')}</div>`:''}</section>
      <section class="surface content-panel"><h2>Reset progress</h2><p>Clears completion records and the timer. Your timetable, edits, notes and reflections remain.</p>
        <button class="button danger hold-button" data-action="hold-reset">${icon('rotate-ccw')} Hold for 2 seconds to reset</button>
        ${btn('Confirm reset with keyboard','reset-confirm','','button subtle')}</section></div>`;
}

return { shell, overview, plan, calendar, subjectPage, focus, progress, settings, countdownCard };
}
