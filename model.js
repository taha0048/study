import { ZONE, FIRST, LAST, subjects, exams, baseSessions, subjectById } from './data.js';

const partsFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});
export function tunisParts(now = Date.now()) {
  const p = Object.fromEntries(partsFormatter.formatToParts(now).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}`, second: p.second };
}
export function dateAdd(date, days) {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export const dates = Array.from({ length: 17 }, (_, i) => dateAdd(FIRST, i));
export function formatDate(date, options = { weekday: 'long', day: 'numeric', month: 'long' }) {
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z'));
}
export function minutes(time) {
  const [h,m] = time.split(':').map(Number);
  return h * 60 + m;
}
export const duration = e => minutes(e.end) - minutes(e.start);
export function zonedInstant(date, time) {
  const target = Date.parse(date + 'T' + time + ':00Z');
  let guess = target;
  for (let i = 0; i < 3; i++) {
    const p = tunisParts(guess);
    const represented = Date.parse(p.date + 'T' + p.time + ':' + p.second + 'Z');
    guess += target - represented;
  }
  return guess;
}
export function nextExam(now = Date.now()) {
  return exams.find(e => zonedInstant(e.date, e.end) > now) || null;
}
export function freshState() {
  return { version: 1, personal: [], overrides: {}, completed: {}, notes: {}, mistakes: [],
    reflections: {}, favorites: [],
    preferences: { theme: 'dark', sound: false, focusMinutes: 45, breakMinutes: 15, dailyTargetMinutes: 360, reducedMotion: false },
    timer: { mode: 'focus', remaining: 2700, total: 2700, end: null, sessionId: null, finished: false, paused: false } };
}
export function sessionsFor(state) {
  const base = baseSessions.map(e => Object.hasOwn(state.overrides, e.id) ?
    (state.overrides[e.id] ? { ...e, ...state.overrides[e.id], id: e.id, type: 'study' } : null) : e).filter(Boolean);
  return [...base, ...state.personal].sort((a,b) => (a.date + a.start).localeCompare(b.date + b.start));
}
export function studyFor(state, date) { return sessionsFor(state).filter(e => e.date === date); }
export function fixedFor(date) {
  const result = exams.filter(e => e.date === date).map(e => ({ ...e }));
  // Lunch remains separate from exams that extend across noon.
  if (!result.some(e => e.start < '13:00' && e.end > '12:00')) {
    result.push({ id: 'lunch-' + date, type: 'lunch', date, start: '12:00', end: '13:00' });
  }
  if (result.some(e => e.end === '13:00' && e.type === 'exam') &&
      result.some(e => e.start === '14:00' && e.type === 'exam')) {
    result.push({ id: 'meal-' + date, type: 'lunch', date, start: '13:00', end: '14:00' });
  }
  const canonical=[...baseSessions.filter(e=>e.date===date), ...exams.filter(e=>e.date===date)]
    .sort((a,b)=>a.start.localeCompare(b.start));
  for(let i=1;i<canonical.length;i++) {
    const start=canonical[i-1].end, end=canonical[i].start;
    if(minutes(end)-minutes(start)===15)
      result.push({id:'break-'+date+'-'+start,type:'break',date,start,end});
  }
  return result;
}
export function timeline(state, date) {
  const entries = [...studyFor(state, date), ...fixedFor(date)].sort((a,b) => a.start.localeCompare(b.start));
  const result = [];
  let cursor = '09:00';
  if (!entries.some(e=>e.start<'09:15')) {
    result.push({id:'morning-'+date,date,start:'09:00',end:'09:15',type:'morning'});
    cursor='09:15';
  }
  for (const e of entries) {
    if (cursor < e.start) {
      const gap = minutes(e.start) - minutes(cursor);
      result.push({ id: 'gap-' + date + cursor, date, start: cursor, end: e.start,
        type: cursor === '09:00' ? 'morning' : gap <= 15 ? 'break' : 'free' });
    }
    result.push(e);
    if (e.end > cursor) cursor = e.end;
  }
  if (cursor < '22:00') result.push({ id: 'rest-' + date, date, start: cursor, end: '22:00', type: 'free' });
  return result;
}
export function validateSession(state, e, editingId = null) {
  if (!dates.includes(e.date)) return 'Choose a date within the planner period.';
  if (!subjectById(e.subject) || subjectById(e.subject).excluded) return 'Choose a revision subject.';
  if (!e.task?.trim() || e.task.trim().length > 160) return 'Enter a task of up to 160 characters.';
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(e.start) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(e.end))
    return 'Enter valid start and end times.';
  const length = duration(e);
  if (e.start < '09:15' || e.end > '22:00' || length < 1 || length > 60)
    return 'Sessions must be 1–60 minutes, between 09:15 and 22:00.';
  const conflict = [...studyFor(state, e.date), ...fixedFor(e.date)]
    .find(other => other.id !== editingId && e.start < other.end && e.end > other.start);
  if (conflict) return `This overlaps ${conflict.type === 'study' ? subjectById(conflict.subject)?.name : conflict.type} (${conflict.start}–${conflict.end}).`;
  return null;
}
export function totals(state, entries) {
  const list = entries.filter(e => e.type === 'study');
  const completed = list.filter(e => state.completed[e.id]);
  return { count: list.length, done: completed.length,
    planned: list.reduce((n,e) => n + duration(e),0),
    actual: completed.reduce((n,e) => n + state.completed[e.id].minutes,0) };
}
export function remaining(timer, now = Date.now()) {
  // Timestamp recovery adapted from mjibulu/pomodoro-focus-timer, MIT.
  return timer.end === null ? timer.remaining : Math.max(0, Math.ceil((timer.end - now) / 1000));
}
export function timerLength(state, mode = state.timer.mode) {
  return (mode === 'break' ? (state.preferences.breakMinutes ?? 15) : state.preferences.focusMinutes) * 60;
}
export function settleTimer(state, now = Date.now()) {
  const t = state.timer;
  if (t.end !== null && remaining(t, now) === 0) {
    state.timer = { ...t, end: null, remaining: 0, finished: true, paused: false };
    return true;
  }
  return false;
}
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const text = (x, max = 5000) => typeof x === 'string' && x.length <= max;
const validDate = x => dates.includes(x);
const validCalendarDate = x => {
  if(typeof x!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return false;
  const stamp=Date.parse(x+'T12:00:00Z');
  return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0,10)===x;
};
const validSubject = x => subjects.some(s => s.id === x);
const validTime = x => typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x);
const validSession = x => record(x) && text(x.id,100) && x.type === 'study' && validDate(x.date) &&
  validSubject(x.subject) && !subjectById(x.subject).excluded && text(x.task,160) && !!x.task.trim() &&
  validTime(x.start) && validTime(x.end) && x.start >= '09:15' && x.end <= '22:00' && duration(x) >= 1 && duration(x) <= 60;
export function validateBackup(s) {
  if (!record(s) || s.version !== 1 || !Array.isArray(s.personal) || !record(s.overrides) ||
      !record(s.completed) || !record(s.notes) || !Array.isArray(s.mistakes) ||
      !record(s.reflections) || !record(s.preferences) || !record(s.timer)) return 'Unsupported or incomplete backup format.';
  if (s.personal.length > 500 || s.mistakes.length > 2000) return 'Backup exceeds the supported size.';
  if (!s.personal.every(e => validSession(e) && e.id.startsWith('personal-')) ||
      new Set(s.personal.map(e => e.id)).size !== s.personal.length) return 'Invalid personal sessions.';
  for (const [id, override] of Object.entries(s.overrides)) {
    const base = baseSessions.find(e => e.id === id);
    if (!base || (override !== null && (!record(override) || !validSession({ ...base, ...override, id, type: 'study' }))))
      return 'Invalid schedule edits.';
  }
  const all = sessionsFor(s);
  for (const e of all) {
    if (!validSession(e) || validateSession(s,e,e.id)) return 'A session conflicts with the timetable.';
  }
  for (const [id, c] of Object.entries(s.completed)) {
    if (!all.some(e => e.id === id) || !record(c) || !Number.isInteger(c.minutes) || c.minutes < 1 || c.minutes > 60 ||
        typeof c.at !== 'number' || !Number.isFinite(c.at)) return 'Invalid completion records.';
  }
  if (!Object.entries(s.notes).every(([k,v]) => [...subjects.map(x => x.id),'tc',...all.map(x => x.id)].includes(k) && text(v)))
    return 'Invalid notes.';
  if (!s.mistakes.every(m => record(m) && text(m.id,100) && validSubject(m.subject) && text(m.note) &&
      validCalendarDate(m.date) && typeof m.reviewed === 'boolean')) return 'Invalid mistake log.';
  if (!Object.entries(s.reflections).every(([d,r]) => validDate(d) && record(r) && ['understood','difficult','tomorrow'].every(k => text(r[k]))))
    return 'Invalid reflections.';
  if (s.favorites !== undefined && (!Array.isArray(s.favorites) || !s.favorites.every(id => validSubject(id) || id === 'tc')))
    return 'Invalid pinned subjects.';
  const p = s.preferences, t = s.timer;
  if (!['dark','light'].includes(p.theme) || typeof p.sound !== 'boolean' || !Number.isInteger(p.focusMinutes) ||
      p.focusMinutes < 1 || p.focusMinutes > 60) return 'Invalid preferences.';
  if (p.breakMinutes !== undefined && (!Number.isInteger(p.breakMinutes) || p.breakMinutes < 5 || p.breakMinutes > 30))
    return 'Invalid break duration preference.';
  if (p.dailyTargetMinutes !== undefined && (!Number.isInteger(p.dailyTargetMinutes) || p.dailyTargetMinutes < 60 || p.dailyTargetMinutes > 600))
    return 'Invalid daily study target preference.';
  if (p.reducedMotion !== undefined && typeof p.reducedMotion !== 'boolean')
    return 'Invalid motion preference.';
  if (!['focus','break'].includes(t.mode) || !Number.isInteger(t.total) || t.total < 60 || t.total > 3600 ||
      !Number.isInteger(t.remaining) || t.remaining < 0 || t.remaining > t.total ||
      !(t.end === null || (typeof t.end === 'number' && Number.isFinite(t.end))) ||
      !(t.sessionId === null || all.some(e => e.id === t.sessionId)) || typeof t.finished !== 'boolean' ||
      !(t.paused === undefined || typeof t.paused === 'boolean') ||
      (t.paused === true && (t.end !== null || t.finished || t.remaining === 0))) return 'Invalid timer state.';
  return null;
}
export function normalizeState(s) {
  return {
    ...s,
    favorites: Array.isArray(s.favorites) ? [...new Set(s.favorites)] : [],
    preferences: {
      breakMinutes: 15,
      dailyTargetMinutes: 360,
      reducedMotion: false,
      ...s.preferences
    }
  };
}
export const STORAGE_KEY = 'study-os-v4';
export function loadState(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { state: freshState(), warning: null };
    const parsed = JSON.parse(raw);
    const error = validateBackup(parsed);
    if (error) return { state: freshState(), warning: error, raw };
    return { state: normalizeState(parsed), warning: null };
  } catch {
    return { state: freshState(), warning: 'Saved data could not be read. Your original data has been retained.' };
  }
}
