'use strict';
// Save each attempt separately so studying in one does not overwrite any other.
const examPrefix = 'studybank.gs372.shuffle.v1.';
const examList = new Map();
const examIndex = new Map(bank.map(q => [q.id, q]));
let activeExam = null, examStorageError = false;
const examSetup = {mcq:24, tf:12, policy:'keep', source:'all', finalExam:false};

function loadExamList() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k?.startsWith(examPrefix)) continue;
      const record = JSON.parse(localStorage.getItem(k));
      if (!Number.isSafeInteger(record?.id) || k !== examPrefix + record.id) continue;
      if (Shuffle.formats.some(f => !record.sections?.[f]?.ids?.every(id => examIndex.has(id)))) continue;
      if (!examList.has(record.id) || !examStorageError) examList.set(record.id, record);
    }
  } catch { examStorageError = true; }
}
function saveExam(a) {
  examList.set(a.id, a);
  try { localStorage.setItem(examPrefix + a.id, JSON.stringify(a)); }
  catch { examStorageError = true; }
}
function sortedAttempts() { return [...examList.values()].sort((a,b) => b.id - a.id); }
function nextExamNumber() { return (sortedAttempts()[0]?.id || 0) + 1; }
function setExamStyle(finalExam) {
  examSetup.finalExam=finalExam;
  examSetup.policy=finalExam?'used':'keep';
  examSetup.source='all';
  examSetup.mcq=24;
  examSetup.tf=12;
}
function availableQuestions() {
  return Shuffle.eligible(bank, examList.values(), examSetup.policy, examSetup.source);
}
function attemptRow(a) {
  const c = Shuffle.stats(a, examIndex);
  const date = new Date(a.created).toLocaleDateString('en-GB', {day:'numeric',month:'short'});
  const n = a.sections.mcq.ids.length, t = a.sections.tf.ids.length;
  return `<article class="attempt">
    <div class="attempt-line"><h3>Shuffle ${a.id}</h3><small>${esc(date)}</small>
      <span class="tag ${a.submitted?'graded':''}">${a.submitted?'Submitted':'In progress'}</span></div>
    <div class="attempt-details"><div><div class="muted">${a.finalExam?'Final exam · ':''}${n} MCQ · ${t} True / False</div>
      <strong>${a.submitted?c.percentage+'% · '+c.correct+' / '+c.total+' correct':c.answered+' / '+c.total+' answered'}</strong></div>
      <a class="btn light" href="#exams/${a.id}" aria-label="${a.submitted?'Review':'Resume'} Shuffle ${a.id}">${a.submitted?'Review':'Resume'}</a>
    </div>
    <div class="meter"><i style="width:${100*(a.submitted?c.correct:c.answered)/c.total}%"></i></div>
  </article>`;
}
function examDashboard() {
  const attempts = sortedAttempts();
  const setup = examSetup;
  const choices = [
    ['keep', 'Allow repeats', 'Choose from the full question bank.'],
    ['answered', 'Skip answered questions', 'Exclude both correct and incorrect answers, even in unfinished exams.'],
    ['used', 'Skip all previous questions', 'Exclude every question in the selected shuffles, including unanswered ones.']
  ];
  const fields = Shuffle.formats.map(f => `<label>${types[f]}
    <input id="size-${f}" type="number" inputmode="numeric" min="0" required step="1" value="${setup[f]}">
    <small id="left-${f}"></small></label>`).join('');
  return `<div class="pagehead"><h2>Shuffled exams</h2>
    ${attempts.length?'<button class="link history-jump" data-do="exam-history">My shuffles '+icon('down')+'</button>':''}</div>
  <div class="exam-columns">
    <form class="panel builder" id="new-exam" novalidate>
      <div class="exam-heading"><span class="exam-icon">${icon('shuffle')}</span><h3>New shuffle</h3></div>
      <div class="exam-style">${segment('Exam style','exam-style',[['random','Random'],['final','Final exam']],setup.finalExam?'final':'random')}</div>
      <p class="muted exam-intro">${setup.finalExam?'Prioritize likely exam topics across all 12 chapters. If a question is excluded, the next best available questions take its place. These are study estimates.':'Draw from all 12 topics in two separately shuffled sections. Set either count to 0 to skip it.'}</p>
      <div class="exam-sizes">${fields}</div>
      <div class="size-shortcuts"><button type="button" class="link" data-do="exam-default">24 MCQ + 12 T/F</button>
        <button type="button" class="link" data-do="exam-full">Use all available</button></div>
      ${attempts.length?`<fieldset><legend>Questions from earlier shuffles</legend>
        ${attempts.length>1?select('Which earlier shuffles','exam-source',[['all','All earlier shuffles'],...attempts.map(a=>[a.id,'Shuffle '+a.id])],setup.source):''}
        ${choices.map(([id,title,help])=>`<label class="repeat-choice"><input type="radio" name="repeat" value="${id}" ${setup.policy===id?'checked':''}><span>${title}<small>${help}</small></span></label>`).join('')}
      </fieldset>`:''}
      <div id="pool-message" role="status"></div>
      <button id="start-exam" class="btn primary full" type="submit">${icon('shuffle')}Start Shuffle ${nextExamNumber()}</button>
    </form>
    <section class="panel history" id="attempts" tabindex="-1">
      <div class="exam-heading"><span class="exam-icon">${icon('cards')}</span><h3>My shuffles</h3><span class="total-attempts">${attempts.length}</span></div>
      <p class="muted">Your answers and place in each shuffle are saved automatically in this browser on this device.</p>
      ${attempts.map(attemptRow).join('') || `<div class="no-attempts"><div class="stack">${icon('quiz')}</div><h3>No shuffles yet</h3><p class="muted">Start your first exam, then return here to resume it or review your results.</p></div>`}
    </section>
  </div>`;
}
function updateBuilder() {
  const pools = availableQuestions();
  const remaining = pools.mcq.length + pools.tf.length;
  let valid = true, size = 0;
  for (const f of Shuffle.formats) {
    const input = $('#size-'+f), max = pools[f].length;
    const n = input.valueAsNumber;
    input.max = max;
    const ok = Number.isInteger(n) && n >= 0 && n <= max;
    input.setAttribute('aria-invalid', String(!ok));
    $('#left-'+f).textContent = max+' available';
    if (!ok) valid = false;
    else size += n;
  }
  const message = $('#pool-message');
  const high = pools.mcq.concat(pools.tf).filter(q=>q.tier==='High').length;
  const extra = examSetup.finalExam ? ' · '+high+' high-priority items available. Each topic uses its best remaining questions first.' : '';
  message.classList.toggle('invalid', !valid || !size);
  message.textContent = !remaining ? 'No questions left. Allow repeats or change the exclusion rule.' :
    !valid ? 'Enter whole numbers within the available counts, or use all available.' :
    !size ? 'Choose at least one question.' :
    size+' question'+(size===1?'':'s')+' · '+(bank.length-remaining)+' excluded'+extra;
  $('#start-exam').disabled = !valid || !size;
  return valid && size ? pools : null;
}
function setExamSizes(full) {
  const pools = availableQuestions();
  for (const f of Shuffle.formats) {
    const max = pools[f].length;
    examSetup[f] = full ? max : Math.min(max, f==='mcq'?24:12);
    $('#size-'+f).value = examSetup[f];
  }
  updateBuilder();
}
function startExam() {
  loadExamList();
  const pools = updateBuilder();
  if (!pools) return;
  const sizes = {mcq:$('#size-mcq').valueAsNumber, tf:$('#size-tf').valueAsNumber};
  const eligible = new Set([...pools.mcq,...pools.tf].map(q=>q.id));
  const previous = bank.filter(q=>!eligible.has(q.id)).map(q=>q.concept);
  const a = Shuffle.create(nextExamNumber(), pools, sizes, examSetup.finalExam, previous);
  Object.assign(examSetup, sizes);
  saveExam(a);
  history.pushState(null,'','#exams/'+a.id);
  route();
  window.scrollTo(0,0);
}
function examToolbar(a) {
  const c = Shuffle.stats(a, examIndex);
  const groups = Shuffle.formats.filter(f=>a.sections[f].ids.length).map(f=>{
    const result = Shuffle.stats(a, examIndex, f);
    return [f,types[f]+' <span class="exam-count">'+(a.submitted?result.correct:result.answered)+'/'+result.total+'</span>'];
  });
  return `<div class="exam-toolbar">
    <div><h2>${a.finalExam?'Final · ':''}Shuffle ${a.id}</h2><small>${a.submitted?c.percentage+'% · '+c.correct+' / '+c.total+' correct':c.answered+' / '+c.total+' answered'}</small></div>
    ${segment('Exam section','exam-type',groups,a.type)}
    <a href="#exams" class="btn light">${a.submitted?'All shuffles':examStorageError?'Back to shuffles':'Save & exit'}</a>
  </div>
  <div class="info">${icon('quiz')}<span>${a.submitted?'Exam submitted. Select a question to review its explanation.':'Answers and explanations appear after you submit the exam.'}</span>
  <button class="link" data-do="${a.submitted?'exam-results':'exam-finish'}">${a.submitted?'View results':'Finish exam'}</button></div>`;
}

function examSummary(a) {
  const c = Shuffle.stats(a, examIndex);
  const details = Shuffle.formats.map(f => {
    const r = Shuffle.stats(a, examIndex, f);
    return r.total ? `<p>${types[f]} · <b>${r.correct} / ${r.total}</b> correct</p>` : '';
  }).join('');
  ask('Shuffle '+a.id+' results',`<strong class="score">${c.percentage}%</strong>
    <p>${c.correct} correct · ${c.answered-c.correct} incorrect · ${c.total-c.answered} unanswered</p>${details}`,
    [['exam-list','All shuffles'],['cancel','Review answers','primary']]);
}

function examAction(cmd, v) {
  if (cmd==='exam-style') {
    if(examSetup.finalExam!==(v==='final')) { setExamStyle(v==='final');render(); }
    return;
  }
  if (cmd==='exam-history') {
    $('#attempts').scrollIntoView({block:'start'});
    $('#attempts').focus({preventScroll:true});
    return;
  }
  if (cmd==='exam-full' || cmd==='exam-default') { setExamSizes(cmd==='exam-full'); return; }
  const a = activeExam;
  if (!a) return;
  const section = a.sections[a.type];
  const go = (f,n) => {
    if (!a.sections[f]?.ids[n-1]) return;
    a.type = f;
    const target = a.sections[f];
    target.at = n;
    if (!Object.hasOwn(a.answers, target.ids[n-1])) target.hidden = false;
  };
  switch (cmd) {
    case 'exam-type': go(v,a.sections[v].at); break;
    case 'jump': go(a.type,+v); break;
    case 'choose':
      if (!a.submitted && $('.answer')) Shuffle.choose(a,+v);
      break;
    case 'clear': section.hidden = false; break;
    case 'exam-hide': section.hidden = v; break;
    case 'exam-next':
      for (const f of [a.type, a.type==='mcq'?'tf':'mcq']) {
        const ids = a.sections[f].ids;
        const start = f===a.type ? section.at : 0;
        const next = ids.slice(start).concat(ids.slice(0,start)).find(id=>!Object.hasOwn(a.answers,id));
        if (next) { go(f,ids.indexOf(next)+1); break; }
      }
      break;
    case 'exam-finish': {
      const c = Shuffle.stats(a,examIndex);
      const left = c.total - c.answered;
      ask('Submit Shuffle '+a.id+'?',`<p>You’ve answered ${c.answered} of ${c.total} questions. ${left?left+' unanswered '+(left===1?'question counts':'questions count')+' toward your score. ':''}Submitting locks your answers and opens the explanations.</p>`,
        [['cancel','Keep working'],['exam-submit','Submit exam','primary']]);
      return;
    }
    case 'exam-submit':
      a.submitted = Date.now();
      for (const f of Shuffle.formats) a.sections[f].hidden = false;
      saveExam(a);
      render();
      examSummary(a);
      return;
    case 'exam-results': if (a.submitted) examSummary(a); return;
    case 'exam-list':
      $('#prompt').close();
      history.replaceState(null,'','#exams');
      route();
      window.scrollTo(0,0);
      return;
    default: return;
  }
  saveExam(a);
  render();
  if (cmd==='choose') $('.answer.chosen')?.focus({preventScroll:true});
  else if (cmd!=='exam-hide') focusQuestion();
}

document.addEventListener('input', e => {
  if (e.target.form?.id !== 'new-exam' || e.target.type!=='number') return;
  if (Number.isInteger(e.target.valueAsNumber)) examSetup[e.target.id.slice(5)] = e.target.valueAsNumber;
  updateBuilder();
});
document.addEventListener('change', e => {
  if (e.target.form?.id !== 'new-exam') return;
  if (e.target.id==='exam-source') examSetup.source = e.target.value;
  if (e.target.name==='repeat') examSetup.policy = e.target.value;
  updateBuilder();
});
window.addEventListener('storage', e => {
  if (!e.key?.startsWith(examPrefix) || !e.newValue || examStorageError) return;
  loadExamList();
  if (tab !== 'exams' || $('#reader').open) return;
  if (activeExam && e.key!==examPrefix+activeExam.id) return;
  if (activeExam) {
    activeExam = examList.get(activeExam.id);
    if ($('#prompt').open) $('#prompt').close();
  }
  render();
});
