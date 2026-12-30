export const ZONE = 'Africa/Tunis';
export const FIRST = '2026-12-31';
export const LAST = '2027-01-16';
export const subjects = [
  { id: 'fr', name: 'Français professionnel 1', color: '#e7b775' },
  { id: 'ci', name: 'Circuits électriques', color: '#e5ad61', priority: true },
  { id: 'en', name: 'Électronique numérique', color: '#8cb9a9' },
  { id: 'op', name: 'Optique', color: '#d3a6c9', priority: true, alias: 'Électricité générale I' },
  { id: 'al', name: 'Algèbre 1', color: '#9faee0', priority: true },
  { id: 'an', name: 'Analyse 1', color: '#a3bcdf', priority: true },
  { id: 'sy', name: "Système d'exploitation 1", color: '#a6b99a' },
  { id: 'el', name: 'Électrostatique', color: '#dca39a', priority: true, alias: 'Électricité générale II' },
  { id: 'pr', name: 'Algorithmique & programmation', color: '#a7adb3', excluded: true }
];
export const unconfirmed = { id: 'tc', name: 'Tech de communication' };
export const subjectById = id => subjects.find(s => s.id === id);
export const exams = [
  ['2027-01-07','11:30','13:00','fr'], ['2027-01-07','14:00','15:30','ci'],
  ['2027-01-08','14:00','15:30','en'], ['2027-01-11','14:00','15:30','op'],
  ['2027-01-12','11:30','13:00','al'], ['2027-01-12','14:00','15:30','pr'],
  ['2027-01-13','14:00','15:30','an'], ['2027-01-14','11:30','13:00','sy'],
  ['2027-01-14','14:00','15:30','el']
].map(([date,start,end,subject]) => ({ id: 'exam-' + subject, type: 'exam', date,start,end,subject }));
export const slots = [
  ['09:15','10:00'],['10:15','11:00'],['11:15','12:00'],['13:00','13:45'],
  ['14:00','14:45'],['15:00','15:45'],['16:00','16:45'],['17:00','17:45']
];
const full = {
  '2026-12-31': [
    ['ci','Review core concepts and class notes'],['ci','Solve basic circuit exercises'],
    ['fr','Course notes and key vocabulary'],['fr','Written expression / course exercises'],
    ['en','Fundamental concepts'],['en','Introductory exercises'],
    ['op','First part of course and key laws'],['al','First chapter / core definitions']],
  '2027-01-01': [
    ['ci','Next course section'],['ci','Application exercises'],['en','Theory'],['en','Practice exercises'],
    ['fr','Vocabulary and written practice'],['op','Laws, diagrams, definitions'],
    ['al','Definitions and methods'],['an','Key concepts and definitions']],
  '2027-01-02': [
    ['ci','Exam-style problem solving'],['ci','Corrections and weak-point log'],
    ['en','Next course section'],['en','Practice problems'],['fr','Summary and active recall'],
    ['op','Exercises'],['el','Introductory theory and definitions'],['sy','First part of course']],
  '2027-01-03': [
    ['ci','Timed exercises'],['ci','Correct timed exercises'],['en','Difficult concepts'],
    ['en','Exercises without notes'],['fr','Active recall and practice'],['al','Exercises'],
    ['an','Theory and definitions'],['op','Exercises and diagrams']],
  '2027-01-04': [
    ['ci','Mock exam / longer exercise set'],['ci','Corrections and error log'],
    ['en','Exam-style questions'],['fr','Written practice'],['op','Formulas and laws'],
    ['al','Exercises and corrections'],['an','Theorems / key methods from class'],
    ['sy','Course review and definitions']],
  '2027-01-05': [
    ['ci','Weakest topics'],['ci','Timed problem solving'],['en','Theory and logic methods'],
    ['en','Exercises'],['fr','Review and self-test'],['op','Exam-style exercises'],
    ['al','Practice problems'],['el','Theory and formulas']],
  '2027-01-06': [
    ['fr','Final revision and active recall'],['fr','Short mock / written practice and corrections'],
    ['ci','Formula and method review'],['ci','Exam-style exercises'],['ci','Correct mistakes / weak points'],
    ['en','Short consolidation'],['op','Quick review for continuity'],['al','Quick review for continuity']],
  '2027-01-09': [
    ['op','Theory and laws'],['op','Exercises'],['op','Exam-style problems'],
    ['al','Definitions and methods'],['al','Exercises'],['an','Theory and key methods'],
    ['el','Concepts and formulas'],['sy','Definitions and course notes']],
  '2027-01-10': [
    ['op','Timed mock / exam-style exercises'],['op','Corrections and error log'],
    ['op','Final laws, formulas, diagrams'],['al','Practice exercises'],['al','Corrections / weak points'],
    ['an','Problem solving'],['el','Practice exercises'],['sy','Active recall']]
};
const examDay = {
  '2027-01-07': [
    ['09:15','10:00','fr','Final recall'],['10:15','11:00','ci','Final formulas / methods'],
    ['16:00','16:45','en','Key concepts'],['17:00','17:45','en','Practice questions']],
  '2027-01-08': [
    ['09:15','10:00','en','Final theory recall'],['10:15','11:00','en','Practice exercises'],
    ['11:15','12:00','en','Error log / weak points'],['13:00','13:45','en','Final formulas and methods'],
    ['16:00','16:45','op','Key laws'],['17:00','17:45','al','Practice exercises']],
  '2027-01-11': [
    ['09:15','10:00','op','Laws and formulas'],['10:15','11:00','op','Timed exercise'],
    ['11:15','12:00','op','Corrections / weak points'],['13:00','13:45','op','Final recall'],
    ['16:00','16:45','al','Definitions and methods'],['17:00','17:45','an','Exercises']],
  '2027-01-12': [
    ['09:15','10:00','al','Final definitions and formulas'],['10:15','11:00','al','Timed exercises'],
    ['16:00','16:45','an','Practice exercises'],['17:00','17:45','an','Corrections and error review']],
  '2027-01-13': [
    ['09:15','10:00','an','Theorems and formulas'],['10:15','11:00','an','Exercises'],
    ['11:15','12:00','an','Timed problem solving'],['13:00','13:45','an','Final recall / methods'],
    ['16:00','16:45','sy','Important definitions'],['17:00','17:45','el','Main concepts and formulas']],
  '2027-01-14': [
    ['09:15','10:00','sy','Final definitions / active recall'],['10:15','11:00','el','Final formulas and exercise methods']]
};
function makeSession(date, index, start, end, subject, task) {
  return { id: 'study-' + date + '-' + (index + 1), type: 'study', date,start,end,subject,task };
}
export const baseSessions = [
  ...Object.entries(full).flatMap(([date, entries]) => entries.map(([subject,task],i) =>
    makeSession(date,i,...slots[i],subject,task))),
  ...Object.entries(examDay).flatMap(([date, entries]) => entries.map(([start,end,subject,task],i) =>
    makeSession(date,i,start,end,subject,task)))
];
export const attendanceReminder = 'This exam appears on the supplied timetable. Confirm whether attendance is required.';
