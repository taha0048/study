import { createViews } from './views.js';
import { icons } from './vendor/lucide.js';
import { ZONE, FIRST, LAST, subjects, unconfirmed, exams, subjectById, attendanceReminder } from './data.js';
import { dates, tunisParts, formatDate, minutes, duration, zonedInstant, nextExam, freshState,
  sessionsFor, studyFor, timeline, validateSession, totals, remaining, timerLength, settleTimer,
  validateBackup, loadState, STORAGE_KEY } from './model.js';

const app = document.querySelector('#app');
const announcer = document.querySelector('#announcer');
const loaded = loadState(localStorage);
let state = loaded.state, storageWarning = loaded.warning, blockedSave = !!loaded.warning;
let route = 'overview', detail = '', selectedDate = dates.includes(tunisParts().date) ? tunisParts().date :
  tunisParts().date < FIRST ? FIRST : LAST;
let calendarView = 'list', calendarMonth = '2027-01', reflectionDate = selectedDate;
let mobileMenu = false, chart = null, activeDialog = null, pendingImport = null, restoreAfterRender = null, currentViews = null;
let timerPaused = false;
const nav = [
  ['overview','Overview','layout-dashboard'],['plan','Daily plan','calendar-days'],
  ['calendar','Exam calendar','calendar'],['subjects','Subjects','book-open'],
  ['focus','Focus timer','timer'],['progress','Progress & review','chart-no-axes-column'],
  ['settings','Settings & data','settings']
];
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ''}</svg>`;
const btn = (label, action, ico = '', cls = 'button secondary', attrs = '') =>
  `<button type="button" class="${cls}" data-action="${action}" ${attrs}>${ico ? icon(ico) : ''}<span>${label}</span></button>`;
const link = (label, path, ico = '') => `<a class="text-link" href="#${path}">${label}${ico ? icon(ico) : ''}</a>`;
const subject = id => subjectById(id) || unconfirmed;
const dot = id => `<span class="subject-dot" style="--subject:${subject(id).color || '#aaa'}"></span>`;
const hours = n => n % 60 ? `${Math.floor(n / 60)}h ${String(n % 60).padStart(2,'0')}m` : `${n / 60}h`;
const dateLong = d => formatDate(d, { weekday: 'long', day: 'numeric', month: 'long' });
const shortDate = d => formatDate(d, { weekday: 'short', day: 'numeric', month: 'short' });
const findSession = id => sessionsFor(state).find(e => e.id === id);
const announce = msg => { announcer.textContent = ''; requestAnimationFrame(() => { announcer.textContent = msg; }); };
function save() {
  if (blockedSave) { announce('Saved data needs recovery in Settings.'); return false; }
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
  catch { storageWarning = 'Changes could not be saved on this device. Export a backup to keep them.'; announce(storageWarning); return false; }
}
function go(path) {
  if (location.hash === '#' + path) { readRoute(); render(); }
  else location.hash = path;
}
function readRoute() {
  const [p = 'overview', d = ''] = location.hash.slice(1).split('/');
  route = nav.some(n => n[0] === p) ? p : 'overview';
  detail = d;
  if ((route === 'plan' || route === 'overview') && dates.includes(d)) selectedDate = d;
  mobileMenu = false;
}
function relevant(date = selectedDate) {
  const now=tunisParts();
  if(now.date>LAST) return null;
  return sessionsFor(state).find(e => e.date >= date && !state.completed[e.id] &&
    (e.date!==now.date || e.end>now.time)) || null;
}
function timerText(sec) {
  return `${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
}
function render() {
  const previous=restoreAfterRender || (app.contains(document.activeElement)?document.activeElement:null);
  restoreAfterRender=null;
  const focusData=previous?.dataset ? {...previous.dataset} : null;
  const oldSegment=app.querySelector('.segmented-control button[aria-pressed="true"]')?.dataset.value;
  if (chart) { chart.destroy(); chart = null; }
  document.documentElement.dataset.theme = state.preferences.theme;
  currentViews=createViews({state,route,detail,selectedDate,calendarView,calendarMonth,reflectionDate,mobileMenu,storageWarning,blockedSave,nav,icon,btn,link,subject,dot,hours,dateLong,shortDate,findSession,relevant,esc,timerText,timerPaused});
  const page=route==='subjects'?'subjectPage':route;
  app.innerHTML=currentViews.shell(currentViews[page]());
  const selectedSegment=app.querySelector('.segmented-control button[aria-pressed="true"]')?.dataset.value;
  const segmentPairs=[['focus','break'],['list','month']];
  const pair=segmentPairs.find(values=>values.includes(oldSegment) && values.includes(selectedSegment));
  if(pair && oldSegment!==selectedSegment && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const indicator=app.querySelector('.segment-indicator');
    const position=value=>value===pair[0]?'translateX(0)':'translateX(calc(100% + 2px))';
    indicator?.animate([{transform:position(oldSegment)},{transform:position(selectedSegment)}],
      {duration:180,easing:'cubic-bezier(.16,1,.3,1)'});
  }
  document.title = `${nav.find(n=>n[0]===route)[1]} — Study OS`;
  if(focusData && Object.keys(focusData).length) {
    const match=[...app.querySelectorAll('[data-action], [data-change]')].find(el=>
      Object.entries(focusData).every(([k,v])=>el.dataset[k]===v));
    match?.focus({preventScroll:true});
  }
  if (route==='progress') drawChart();
}
let chartPromise;
function getChart() {
  if (window.Chart) return Promise.resolve(window.Chart);
  if (!chartPromise) chartPromise = new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='/vendor/chart.umd.js';
    script.onload=()=>resolve(window.Chart);
    script.onerror=()=>{ chartPromise=null; reject(new Error('Chart could not load')); };
    document.head.append(script);
  });
  return chartPromise;
}
async function drawChart() {
  const canvas=document.querySelector('#activity-chart');
  if (!canvas) return;
  try {
    const Chart=await getChart();
    if (!canvas.isConnected) return;
    const dark=state.preferences.theme==='dark';
    const values=dates.map(d=>totals(state,studyFor(state,d)));
    chart=new Chart(canvas,{type:'bar',data:{labels:dates.map(d=>formatDate(d,{day:'numeric',month:'short'})),
      datasets:[{label:'Planned',data:values.map(v=>v.planned),backgroundColor:dark?'#51564b':'#c5c9bb',borderRadius:4},
        {label:'Completed',data:values.map(v=>v.actual),backgroundColor:'#dba84e',borderRadius:4}]},
      options:{responsive:true,maintainAspectRatio:false,animation:false,
        plugins:{legend:{align:'start',labels:{color:dark?'#d4d6ce':'#383c32',usePointStyle:true,pointStyle:'rectRounded',boxWidth:10,padding:16}},
          tooltip:{callbacks:{label:c=>`${c.dataset.label}: ${c.raw} min`}}},
        scales:{x:{ticks:{color:dark?'#adb2a5':'#505748',maxRotation:0,autoSkip:true,maxTicksLimit:10},grid:{display:false}},
          y:{beginAtZero:true,ticks:{color:dark?'#adb2a5':'#505748',maxTicksLimit:5,callback:value=>value+'m'},grid:{color:dark?'#35392f':'#d9ddd1'}}}}});
  } catch {
    if (canvas.isConnected) canvas.parentElement.innerHTML='<p>Chart unavailable. The daily data table below remains available.</p>';
  }
}
let toastTimeout;
function toast(message, tone = 'success') {
  announce(message);
  let el=document.querySelector('.toast');
  if (!el) { el=document.createElement('div'); el.className='toast'; document.body.append(el); }
  el.dataset.tone=tone;
  el.innerHTML=icon(tone==='error'?'info':'circle-check')+'<span></span>';
  el.querySelector('span').textContent=message; el.classList.add('visible');
  clearTimeout(toastTimeout); toastTimeout=setTimeout(()=>el.classList.remove('visible'),2600);
}
function commit(message) {
  const previous=Number(app.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow') ?? NaN);
  save(); render();
  const progress=app.querySelector('[role="progressbar"]');
  const next=Number(progress?.getAttribute('aria-valuenow') ?? NaN);
  if(progress && Number.isFinite(previous) && previous!==next && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    progress.querySelectorAll('b').forEach((bar,i)=>{
      const fill=value=>Math.max(0,Math.min(1,value*8/100-i));
      if(fill(previous)!==fill(next)) bar.animate(
        [{transform:`scaleX(${fill(previous)})`},{transform:`scaleX(${fill(next)})`}],
        {duration:240,easing:'cubic-bezier(.16,1,.3,1)'});
    });
  }
  if(message) toast(message);
}
function highlightSession(id) {
  const row=[...app.querySelectorAll('[data-session-row]')].find(el=>el.dataset.sessionRow===id);
  if(!row) return;
  row.classList.add('session-updated');
  setTimeout(()=>row.classList.remove('session-updated'),500);
}
function highlightSwitch(change, checked) {
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const control=app.querySelector(`[data-change="${change}"]`);
  if(!control) return;
  control.classList.add(checked?'switch-on':'switch-off');
  setTimeout(()=>control.classList.remove('switch-on','switch-off'),200);
}
function dialog(title, body, form = '') {
  closeDialog();
  const returnFocus=document.activeElement;
  const el=document.createElement('dialog');
  el.className='modal';
  el.innerHTML=`<div class="modal-heading"><h2 id="dialog-title">${title}</h2>
    <button class="icon-button" data-action="close-dialog" aria-label="Close dialog">${icon('x')}</button></div>
    ${form?`<form data-form="${form}">${body}</form>`:body}`;
  el.setAttribute('aria-labelledby','dialog-title');
  el.returnTarget=returnFocus;
  document.body.append(el); activeDialog=el;
  el.addEventListener('close',()=>{el.remove(); if(activeDialog===el) activeDialog=null;
    if(!activeDialog && returnFocus?.isConnected) returnFocus.focus();},{once:true});
  el.addEventListener('click',e=>{if(e.target===el) {const r=el.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) el.close();}});
  el.showModal();
  if(returnFocus instanceof HTMLElement) {
    const trigger=returnFocus.getBoundingClientRect(), modal=el.getBoundingClientRect();
    const x=Math.max(0,Math.min(modal.width,trigger.left+trigger.width/2-modal.left));
    const y=Math.max(0,Math.min(modal.height,trigger.top+trigger.height/2-modal.top));
    el.style.setProperty('--dialog-origin',`${x}px ${y}px`);
  }
  return el;
}
function closeDialog() {
  if(activeDialog) {
    const el=activeDialog;
    if(app.contains(el.returnTarget)) {
      const target=el.returnTarget;
      restoreAfterRender=target;
      setTimeout(()=>{if(restoreAfterRender===target) restoreAfterRender=null;},0);
    }
    activeDialog=null; el.close();
  }
}
const formError = '<div class="form-error" role="alert" hidden></div>';
const formActions = (label, cls='primary') => `${formError}<div class="modal-actions">
  ${btn('Cancel','close-dialog','','button secondary')}<button type="submit" class="button ${cls}">${label}</button></div>`;
function confirmDialog(title, message, action, label='Confirm') {
  dialog(title,`<p>${message}</p><div class="modal-actions">${btn('Cancel','close-dialog','','button secondary')}
    ${btn(label,action,'','button danger')}</div>`);
}
function startDefault(date) {
  for(let m=9*60+15;m<=21*60+15;m+=15) {
    const time=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
    const e={date,start:time(m),end:time(m+45),subject:'ci',task:'Personal study'};
    if(!validateSession(state,e)) return [e.start,e.end];
  }
  return ['18:00','18:45'];
}
function sessionDialog(id = '') {
  const e=findSession(id), date=e?.date||selectedDate, times=e?[e.start,e.end]:startDefault(date);
  const el=dialog(e?'Edit study session':'Add study session',`
    <input type="hidden" name="id" value="${esc(id)}">
    <label class="field"><span>Date</span><select name="date">${dates.map(d=>`<option value="${d}" ${d===date?'selected':''}>${shortDate(d)}</option>`).join('')}</select></label>
    <label class="field"><span>Subject</span><select name="subject">${subjects.filter(s=>!s.excluded).map(s=>`<option value="${s.id}" ${s.id===e?.subject?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label>
    <label class="field"><span>Task</span><input name="task" required maxlength="160" value="${esc(e?.task||'')}"></label>
    <div class="field-pair"><label class="field"><span>Start</span><input name="start" type="time" required value="${times[0]}"></label>
      <label class="field"><span>End</span><input name="end" type="time" required value="${times[1]}"></label></div>
    <label class="field"><span>Session note (optional)</span><textarea name="note" maxlength="5000" rows="2">${esc(state.notes[id]||'')}</textarea></label>
    ${formActions(e?'Save session':'Add session')}
    ${e?btn('Delete session','delete-session','trash-2','button subtle',`data-id="${esc(id)}"`):''}`, 'session');
  el.querySelector('select').focus();
}
function completionDialog(id) {
  const e=findSession(id); if(!e) return;
  dialog('Complete study session',`<input type="hidden" name="id" value="${esc(id)}">
    <p><strong>${esc(subject(e.subject).name)}</strong> · ${esc(e.task)}</p>
    <label class="field"><span>Actual study minutes</span><input type="number" name="minutes" min="1" max="60" required value="${duration(e)}"></label>
    <p class="muted">Confirm the time you studied. You can undo completion at any time.</p>${formActions('Mark complete')}`, 'complete');
}
function resetTimer(mode='focus', sessionId=state.timer.sessionId) {
  timerPaused=false;
  const total=timerLength(state,mode);
  state.timer={mode,remaining:total,total,end:null,sessionId,finished:false};
}
let audioContext;
function prepareSound() {
  if(!state.preferences.sound) return;
  try { audioContext ||= new AudioContext(); if(audioContext.state==='suspended') audioContext.resume().catch(()=>{}); } catch {}
}
function beep() {
  if(!state.preferences.sound || !audioContext || audioContext.state!=='running') return;
  try {
    const osc=audioContext.createOscillator(), gain=audioContext.createGain(), now=audioContext.currentTime;
    osc.frequency.value=660; gain.gain.setValueAtTime(0.0001,now);
    gain.gain.exponentialRampToValueAtTime(0.06,now+0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001,now+0.35);
    osc.connect(gain); gain.connect(audioContext.destination); osc.start(now); osc.stop(now+0.36);
  } catch {}
}
function launchFocus(id, force=false) {
  if(!findSession(id)) return;
  if(state.timer.end && state.timer.sessionId!==id && !force) {
    confirmDialog('Switch focus session','The current timer is running. Switching will reset it.','confirm-focus','Switch session');
    activeDialog.dataset.session=id; return;
  }
  closeDialog();
  if(state.timer.sessionId!==id || state.timer.mode!=='focus' || state.timer.finished) resetTimer('focus',id);
  if(!state.timer.end) state.timer.end=Date.now()+state.timer.remaining*1000;
  timerPaused=false;
  prepareSound(); save(); go('focus'); toast('Focus timer started');
}
function download(name, content, type='application/json') {
  const url=URL.createObjectURL(new Blob([content],{type}));
  const a=document.createElement('a'); a.href=url; a.download=name; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function searchDialog() {
  const el=dialog('Search planner',`<label class="field"><span>Search subjects, tasks or dates</span>
    <input type="search" data-search placeholder="Enter a subject, task or date" autocomplete="off"></label>
    <div class="search-results" aria-live="polite">Type to search your planner.</div>`);
  el.querySelector('input').focus();
}
function updateSearch(input) {
  const q=input.value.trim().toLocaleLowerCase(), target=activeDialog?.querySelector('.search-results');
  if(!target) return;
  if(!q) {target.textContent='Type to search your planner.';return;}
  const found=[
    ...subjects.filter(s=>s.name.toLocaleLowerCase().includes(q)).map(s=>({label:s.name,sub:'Subject',path:'subjects/'+s.id})),
    ...(unconfirmed.name.toLocaleLowerCase().includes(q)?[{label:unconfirmed.name,sub:'Unconfirmed course',path:'subjects/tc'}]:[]),
    ...sessionsFor(state).filter(e=>[subject(e.subject).name,e.task,e.date,shortDate(e.date)].join(' ').toLocaleLowerCase().includes(q))
      .map(e=>({label:subject(e.subject).name,sub:`${shortDate(e.date)} · ${e.start} · ${e.task}`,path:'plan/'+e.date}))
  ].slice(0,25);
  target.innerHTML=found.length?found.map(r=>`<a href="#${r.path}"><strong>${esc(r.label)}</strong><small>${esc(r.sub)}</small></a>`).join(''):'No matching results.';
}
let holdTimer=null, holdElement=null;
function cancelHold() {
  clearTimeout(holdTimer); holdTimer=null;
  holdElement?.classList.remove('holding'); holdElement=null;
}
function resetProgress() {
  state.completed={};
  resetTimer('focus',null);
  closeDialog(); commit('Progress reset. Your plan and notes are preserved.');
}
document.addEventListener('pointerdown',e=>{
  const el=e.target.closest('[data-action="hold-reset"]');
  if(!el || e.button!==0) return;
  cancelHold(); holdElement=el; el.classList.add('holding'); el.setPointerCapture(e.pointerId);
  holdTimer=setTimeout(()=>{cancelHold();resetProgress();},2000);
});
for(const type of ['pointerup','pointercancel','lostpointercapture']) document.addEventListener(type,cancelHold);
document.addEventListener('click',e=>{
  const anchor=e.target.closest('a[href^="#"]');
  if(anchor?.getAttribute('href')==='#main') {
    e.preventDefault(); const main=document.querySelector('#main');
    main?.focus(); main?.scrollIntoView(); return;
  }
  if(anchor && activeDialog) closeDialog();
  if(anchor && mobileMenu && anchor.getAttribute('href')===location.hash) {
    mobileMenu=false; render(); document.querySelector('.mobile-menu')?.focus(); return;
  }
  const el=e.target.closest('[data-action]');
  if(!el || el.disabled) return;
  const action=el.dataset.action, id=el.dataset.id;
  switch(action) {
    case 'menu':
      mobileMenu=true; render(); document.querySelector('.sidebar .nav-item')?.focus(); break;
    case 'menu-close':
      mobileMenu=false; render(); document.querySelector('.mobile-menu')?.focus(); break;
    case 'theme':
      state.preferences.theme=state.preferences.theme==='dark'?'light':'dark'; commit('Theme updated'); break;
    case 'select-date':
      selectedDate=el.dataset.date; render(); document.querySelector(`[data-date="${selectedDate}"]`)?.focus(); break;
    case 'day-prev': case 'day-next': {
      const n=dates.indexOf(selectedDate)+(action==='day-prev'?-1:1);
      if(dates[n]) {selectedDate=dates[n]; go('plan/'+selectedDate);}
      break;
    }
    case 'calendar-view': calendarView=el.dataset.value; render();
      document.querySelector(`[data-action="calendar-view"][data-value="${calendarView}"]`)?.focus(); break;
    case 'month-prev': case 'month-next':
      calendarMonth=action==='month-prev'?'2026-12':'2027-01'; render();
      document.querySelector(`[data-action="${action==='month-prev'?'month-next':'month-prev'}"]`)?.focus(); break;
    case 'exam-detail': {
      const exam=exams.find(x=>x.id===id);
      if(exam) dialog('Exam details',`${examItem(exam)}<p>${dateLong(exam.date)}</p>
        <div class="modal-actions">${link('View day plan','plan/'+exam.date,'arrow-right')}</div>`);
      break;
    }
    case 'focus-session': launchFocus(id); break;
    case 'confirm-focus': { const sid=activeDialog?.dataset.session; closeDialog(); if(sid) launchFocus(sid,true); break; }
    case 'complete':
      if(state.completed[id]) {delete state.completed[id]; commit('Completion undone'); highlightSession(id);}
      else completionDialog(id);
      break;
    case 'add-session': sessionDialog(); break;
    case 'edit-session': sessionDialog(id); break;
    case 'delete-session':
      confirmDialog('Delete study session','This removes the session and its completion record. The official exam timetable stays unchanged.','confirm-delete-session','Delete session');
      activeDialog.dataset.id=id; break;
    case 'confirm-delete-session': {
      const sid=activeDialog?.dataset.id;
      if(!findSession(sid)) {closeDialog();break;}
      if(sid.startsWith('personal-')) state.personal=state.personal.filter(s=>s.id!==sid);
      else state.overrides[sid]=null;
      delete state.completed[sid]; delete state.notes[sid];
      if(state.timer.sessionId===sid) resetTimer('focus',null);
      closeDialog(); commit('Session deleted'); break;
    }
    case 'timer-mode':
      if(state.timer.mode!==el.dataset.value) {resetTimer(el.dataset.value); commit('Timer mode changed');}
      break;
    case 'timer-toggle':
      if(state.timer.end!==null) {
        state.timer.remaining=remaining(state.timer); state.timer.end=null;
        if(!state.timer.remaining) state.timer.finished=true;
        timerPaused=!state.timer.finished;
      } else {
        if(state.timer.finished || !state.timer.remaining) resetTimer(state.timer.mode);
        timerPaused=false;
        state.timer.end=Date.now()+state.timer.remaining*1000; prepareSound();
      }
      commit(); break;
    case 'timer-reset': resetTimer(state.timer.mode); commit('Timer reset'); break;
    case 'skip-break': resetTimer('focus'); commit('Break skipped'); break;
    case 'add-mistake':
      dialog('Add to mistake log',`<label class="field"><span>Subject</span><select name="subject">${subjects.filter(s=>!s.excluded).map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label>
        <label class="field"><span>What went wrong?</span><textarea name="note" required maxlength="5000" rows="4"></textarea></label>
        ${formActions('Save mistake')}`, 'mistake'); break;
    case 'review-mistake': {
      const m=state.mistakes.find(x=>x.id===id); if(m) {m.reviewed=!m.reviewed;commit('Review status updated');} break;
    }
    case 'delete-mistake':
      confirmDialog('Delete mistake','Remove this entry from the mistake log?','confirm-delete-mistake','Delete entry');
      activeDialog.dataset.id=id; break;
    case 'confirm-delete-mistake':
      state.mistakes=state.mistakes.filter(x=>x.id!==activeDialog?.dataset.id);
      closeDialog(); commit('Mistake deleted'); break;
    case 'export':
      download('study-os-backup-'+tunisParts().date+'.json',JSON.stringify(state,null,2)); toast('Backup prepared'); break;
    case 'export-original':
      try {download('study-os-original.json',localStorage.getItem(STORAGE_KEY)||'');toast('Original data prepared');}
      catch {toast('Original data could not be read');} break;
    case 'import': document.querySelector('#backup-file')?.click(); break;
    case 'confirm-import':
      if(pendingImport) {
        state=pendingImport; timerPaused=false; pendingImport=null; blockedSave=false; storageWarning=null;
        closeDialog(); commit('Backup restored');
      } break;
    case 'reset-confirm':
      confirmDialog('Reset progress','Clear all completion records and reset the timer? Your timetable, edits and notes will remain.','confirm-reset','Reset progress'); break;
    case 'confirm-reset': resetProgress(); break;
    case 'recover':
      confirmDialog('Replace unreadable workspace','This replaces the unreadable local data with a fresh workspace. Download the original data first if you want to keep it.','confirm-recover','Use fresh workspace'); break;
    case 'confirm-recover':
      state=freshState(); blockedSave=false; storageWarning=null; closeDialog(); commit('Fresh workspace ready'); break;
    case 'search': searchDialog(); break;
    case 'close-dialog': closeDialog(); break;
    case 'hold-reset': break;
  }
});
document.addEventListener('input',e=>{if(e.target.matches('[data-search]')) updateSearch(e.target);});
document.addEventListener('change',async e=>{
  const el=e.target, change=el.dataset.change;
  if(change==='plan-date' && dates.includes(el.value)) {selectedDate=el.value;go('plan/'+selectedDate);}
  if(change==='reflection-date' && dates.includes(el.value)) {reflectionDate=el.value;render();}
  if(change==='theme') {state.preferences.theme=el.checked?'light':'dark';commit('Theme updated');highlightSwitch(change,el.checked);}
  if(change==='sound') {state.preferences.sound=el.checked;prepareSound();commit('Sound preference saved');highlightSwitch(change,el.checked);}
  if(change==='timer-session') {
    if(state.timer.finished && state.timer.mode==='focus' && !state.timer.sessionId) state.timer.sessionId=el.value||null;
    else resetTimer('focus',el.value||null);
    commit('Linked session updated');
  }
  if(el.id==='backup-file' && el.files?.[0]) {
    const file=el.files[0]; el.value='';
    try {
      if(file.size>2_000_000) throw new Error('Backup is larger than 2 MB.');
      const candidate=JSON.parse(await file.text()), error=validateBackup(candidate);
      if(error) throw new Error(error);
      pendingImport=candidate;
      dialog('Restore backup',`<p>This replaces the current local workspace with the selected backup. It contains ${candidate.personal.length} personal sessions and ${Object.keys(candidate.completed).length} completed sessions.</p>
        <div class="modal-actions">${btn('Cancel','close-dialog','','button secondary')}${btn('Restore backup','confirm-import','','button primary')}</div>`);
    } catch(err) {pendingImport=null;toast('Import failed. '+(err instanceof SyntaxError?'Invalid JSON.':err.message),'error');}
  }
});
document.addEventListener('submit',e=>{
  const form=e.target.closest('[data-form]'); if(!form) return;
  e.preventDefault();
  const f=new FormData(form), kind=form.dataset.form;
  const error=msg=>{const out=form.querySelector('.form-error'); if(out){out.hidden=false;out.textContent=msg;}};
  if(kind==='session') {
    const id=String(f.get('id')||''), old=findSession(id);
    const entry={id:id||'personal-'+crypto.randomUUID(),type:'study',date:String(f.get('date')),
      subject:String(f.get('subject')),task:String(f.get('task')).trim(),start:String(f.get('start')),end:String(f.get('end'))};
    const problem=validateSession(state,entry,id||null); if(problem){error(problem);return;}
    if(!id) state.personal.push(entry);
    else if(id.startsWith('personal-')) state.personal=state.personal.map(s=>s.id===id?entry:s);
    else if(old) state.overrides[id]=entry;
    else {error('Session no longer exists.');return;}
    const note=String(f.get('note')||'').trim(); if(note) state.notes[entry.id]=note; else delete state.notes[entry.id];
    selectedDate=entry.date; closeDialog(); commit(id?'Session updated':'Session added');
    if(route==='plan' && detail && detail!==selectedDate) go('plan/'+selectedDate);
  } else if(kind==='complete') {
    const id=String(f.get('id')), n=Number(f.get('minutes'));
    if(!findSession(id)||!Number.isInteger(n)||n<1||n>60) {error('Enter 1–60 actual study minutes.');return;}
    state.completed[id]={minutes:n,at:Date.now()};
    if(state.timer.sessionId===id) resetTimer('break',null);
    closeDialog(); commit('Study session completed'); highlightSession(id);
  } else if(kind==='subject-note') {
    const note=String(f.get('note')||'').trim(); if(note) state.notes[form.dataset.id]=note; else delete state.notes[form.dataset.id];
    commit('Notes saved');
  } else if(kind==='mistake') {
    const note=String(f.get('note')||'').trim(); if(!note){error('Enter a note.');return;}
    state.mistakes.push({id:'mistake-'+crypto.randomUUID(),subject:String(f.get('subject')),note,date:tunisParts().date,reviewed:false});
    closeDialog();commit('Mistake saved');
  } else if(kind==='reflection') {
    const date=String(f.get('date'));
    if(dates.includes(date)) {state.reflections[date]={understood:String(f.get('understood')),difficult:String(f.get('difficult')),tomorrow:String(f.get('tomorrow'))};commit('Reflection saved');}
  } else if(kind==='timer-preference') {
    const n=Number(f.get('minutes')); if(!Number.isInteger(n)||n<1||n>60) return;
    const idle=state.timer.mode==='focus' && !state.timer.end && !state.timer.finished && state.timer.remaining===state.timer.total;
    state.preferences.focusMinutes=n; if(idle) resetTimer('focus'); commit('Timer preference saved');
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && mobileMenu && !activeDialog) {mobileMenu=false;render();document.querySelector('.mobile-menu')?.focus();}
  if(e.key==='/' && !activeDialog && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName) &&
      !document.activeElement?.isContentEditable) {e.preventDefault();searchDialog();}
});
window.addEventListener('hashchange',()=>{
  readRoute(); render(); window.scrollTo(0,0); document.querySelector('#main')?.focus({preventScroll:true});
  const main=document.querySelector('#main');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    main?.classList.add('route-enter');
    main?.addEventListener('animationend',()=>main.classList.remove('route-enter'),{once:true});
  }
});
matchMedia('(min-width: 901px)').addEventListener('change',e=>{
  if(e.matches && mobileMenu) {mobileMenu=false;render();}
});
matchMedia('(max-width: 900px)').addEventListener('change',()=>{
  if(route==='overview') render();
});
let lastDate=tunisParts().date, lastMinute=tunisParts().time;
function tick() {
  const p=tunisParts();
  document.querySelectorAll('[data-clock]').forEach(el=>el.textContent=p.time);
  if(settleTimer(state)) {
    save(); beep(); if(route==='focus') render();
    toast(state.timer.mode==='focus'?'Focus block finished. Confirm your study time.':'Break finished.');
  }
  if(route==='focus') {
    const sec=remaining(state.timer), label=document.querySelector('[data-timer]'), ring=document.querySelector('.dial-fill');
    if(label) label.textContent=timerText(sec);
    if(ring) ring.setAttribute('stroke-dashoffset',String(678.584*(1-sec/state.timer.total)));
  }
  if(p.date!==lastDate) {
    if(selectedDate===lastDate || (lastDate<FIRST && selectedDate===FIRST))
      selectedDate=dates.includes(p.date)?p.date:p.date<FIRST?FIRST:LAST;
    lastDate=p.date; if(route==='overview') render();
  } else if(p.time!==lastMinute && route==='overview') {
    const card=document.querySelector('.exam-card');
    if(card) card.outerHTML=currentViews.countdownCard();
  }
  lastMinute=p.time;
}
readRoute(); settleTimer(state); if(!blockedSave) save(); render();
setInterval(tick,500);
