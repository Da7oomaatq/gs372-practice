'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 shuffle:'M3 6h2c6 0 8 12 14 12h2m-4-4 4 4-4 4M3 18h2c2 0 3-1 5-4M14 9c2-3 3-3 5-3h2m-4-4 4 4-4 4',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 layers:'M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 cards:'M4 6h14v15H4zM8 3h13v14M8 11h6M8 15h4',
 down:'m6 9 6 6 6-6',check:'m4 13 5 5L20 6',cross:'m6 6 12 12M18 6 6 18',
 saved:'M6 3h12v18l-6-4-6 4z',quiz:'M7 5H4v16h16V5h-3M9 3h6v4H9zM8 14l3 3 5-6',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 eye:'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8', search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',progress:'M5 20v-6M12 20V4M19 20V9',
 study:'m2 9 10-5 10 5-10 5zM6 11v6q6 4 12 0v-6M22 9v7',list:'m3 6 1 1 3-3M10 6h11M3 12l1 1 3-3M10 12h11M3 18l1 1 3-3M10 18h11'
};
function icon(i){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[i]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
$('#total').textContent=bank.length.toLocaleString('en-US')+' questions';
const storageKey='studybank.gs372.1';
let data={order:'original',includeNumbers:true,topic:1,type:'mcq',mode:'study',sessions:{},saved:{},page:1}, temporary=false;
try{Object.assign(data,JSON.parse(localStorage.getItem(storageKey)||'{}'))}catch{temporary=true}
function persist(){
 try{localStorage.setItem(storageKey,JSON.stringify(data))}catch{temporary=true}
 $('#storage').textContent=temporary?'Progress is temporary in this browser':'Progress saved on this device';
}
Priority.apply(bank);
const decks={};
bank.forEach(q=>{q.type=q.o.length===2?'tf':'mcq';let list=decks[q.t+q.type]??=[];q.n=list.push(q)});
const types={mcq:'Multiple choice',tf:'True / False',num:'Numbers'};
const orders=[['original','Original order'],['ranked','Most likely first'],['top','High priority only']];
const fullKey=(t,f,m)=>[t,f,m].join('-');
function key(t=data.topic,f=data.type,m=data.mode){
 return fullKey(t,f,m)+(f!=='num'&&!data.includeNumbers?'-nonnum':'')+(data.order==='top'?'-top':'');
}
const cachedDecks=new Map();
function deck(t=data.topic,f=data.type){
 const k=key(t,f,'items')+data.order;
 if(cachedDecks.has(k))return cachedDecks.get(k);
 const numeric=f==='num';
 let list=numeric?[...decks[t+'mcq'],...decks[t+'tf']].filter(q=>NumberItems.has(q.id)):
   decks[t+f].filter(q=>data.includeNumbers||!NumberItems.has(q.id));
 if(data.order!=='original'){
  list.sort((a,b)=>numeric?a.numericRank-b.numericRank:a.rank-b.rank);
  if(data.order==='top')list=list.filter(q=>(numeric?q.numericTier:q.tier)==='High');
 }
 list=list.map((q,i)=>({...q,n:i+1}));
 cachedDecks.set(k,list);
 return list;
}
function record(k){return data.sessions[k]??={at:1,answers:{},hidden:false,done:false,filter:'all'}}
function studyAnswers(q){return record(fullKey(q.t,q.type,'study')).answers}
function session(k){
 if(k!==undefined)return record(k);
 const s=record(key());
 if((s.order||'original')!==data.order){
  s.positions??={};
  s.positions[s.order||'original']=s.at;
  s.at=s.positions[data.order]||1;
  s.order=data.order;
 }
 // Filtered study views read the same answer IDs as their parent chapters.
 if(data.mode==='study'&&(key()!==fullKey(data.topic,data.type,'study')||data.type==='num')){
  s.answers={};
  for(const q of deck()){
   const a=studyAnswers(q);
   if(Object.hasOwn(a,q.id))s.answers[q.id]=a[q.id];
  }
 }
 return s;
}
function priorityControls(isBank=false){
 const control=select('Exam priority',isBank?'bankOrder':'order',orders,isBank?bankOrder:data.order);
 const numbers=isBank?'':data.type==='num'?'<small>MCQs and true/false questions about figures, dates and calculations</small>':
   '<label class="include-num"><input id="includeNumbers" type="checkbox" '+(data.includeNumbers?'checked':'')+'>Include number questions</label>';
 return '<div class="priority-controls">'+control+numbers+'<button class="link" data-do="ranking">How ranks work</button></div>';
}
function rankHelp(){
 const links=Priority.reviews[data.topic].map(p=>'<a class="cite" href="#page/'+p+'">Review p. '+p+'</a>').join('');
 ask('Exam priority','<p>These are study estimates based on the guide’s exam traps, practice quizzes and learning objectives. They are not instructor predictions.</p><p>Each topic ranks MCQs and true/false separately. High priority covers the first 12 MCQs and 8 true/false items. Medium and lower ranks cover supporting concepts and narrower details.</p><p>Numbers has its own ranking, with calculations first and the top third marked high. Ranked views use the displayed order for question numbers.</p>'+(tab==='practice'?'<div class="refs">'+links+'</div>':''),[['cancel','Close','primary']]);
}
function rankTag(q,numeric=false){
 const rank=numeric?q.numericRank:q.rank, tier=numeric?q.numericTier:q.tier;
 return '<span class="rank-tag '+tier+'">#'+rank+' · '+tier+'</span>';
}
const answered=(s,q)=>Object.hasOwn(s.answers,q.id);
const outcome=(s,q,m=s.mode||data.mode)=>!answered(s,q)?'blank':m==='quiz'&&!s.done?'chosen':s.answers[q.id]===-1?'shown':s.answers[q.id]===q.a?'correct':'wrong';
let bankOrder='original';
let tab='practice',query='',category='all',bankTopic='all',bankType='all',limit=36,lastView='',noticeTimer;
function toast(text){clearTimeout(noticeTimer);$('#toast').textContent=text;$('#toast').classList.add('visible');noticeTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2400)}
function select(label,id,entries,val,cls=''){
 return '<div class="select '+cls+'"><select id="'+id+'" aria-label="'+label+'">'+entries.map(([k,v])=>'<option value="'+esc(k)+'" '+(String(val)===String(k)?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>'+icon('down')+'</div>'
}
function topicsMenu(all=false){return (all?[['all','All topics']]:[]).concat(topics.slice(1).map((x,i)=>[i+1,'Topic '+(i+1)+' · '+x]))}
function segment(label,action,entries,active){
 return '<div class="seg" role="group" aria-label="'+label+'">'+entries.map(([id,name])=>'<button type="button" data-do="' +action+'" data-value="'+id+'" aria-pressed="'+(active===id)+'">'+name+'</button>').join('')+'</div>'
}
function toolbar(){
 const topic=select('Topic','topic',topicsMenu(),data.topic,'topic');
 const formats=segment('Question type','type',Object.entries(types).map(([id,name])=>[id,name+' <span class="count">'+deck(data.topic,id).length+'</span>']),data.type);
 const modes=segment('Practice mode','mode',[['study',icon('study')+'Study'],['quiz',icon('quiz')+'Quiz']],data.mode);
 return '<div class="toolbar">'+topic+formats+modes+'</div>'+priorityControls();
}
function goQuestion(q,mode=data.mode,scroll=true){
 if(!q)return;
 data.topic=q.t;data.mode=mode;
 if(data.type!=='num')data.type=q.type;
 const s=session();s.at=q.n;
 if(!matches(q,s)) {s.hidden=false;if(!matches(q,s))s.filter='all'}
 tab='practice';render();
 if(scroll)focusQuestion();
}
function focusQuestion(){
 const card=$('#question');
 if(!card)return;
 if(card.getBoundingClientRect().top<0 || card.getBoundingClientRect().top>innerHeight*.52)card.scrollIntoView({block:'start'});
 card.focus({preventScroll:true});
}
function matches(q,s){
 return (!s.hidden||s.answers[q.id]>=0) && (s.filter==='all'||s.filter==='saved'&&data.saved[q.id]||s.filter==='missed'&&outcome(s,q)==='wrong'||s.filter==='original'&&q.quiz||s.filter==='added'&&!q.quiz);
}
function refs(q){
 const link=(p,name)=>'<a class="cite" href="#page/'+p+'">'+icon('book')+name+p+'</a>';
 return '<div class="refs">'+q.p.map(n=>link(n,'p. ')).join('')+(q.quiz?link(q.quiz,'Quiz p. '):'')+'</div>'
}
function answerKey(q,s){
 const status=outcome(s,q),correct=status==='correct',label=correct?'Correct':status==='wrong'?'Incorrect':status==='blank'?'Unanswered':'Answer revealed';
 return '<section class="feedback '+status+'" aria-live="polite"><div class="verdict">'+icon(correct?'check':status==='wrong'?'cross':'eye')+label+'</div>'+
 '<p class="key">Correct answer · '+(q.type==='mcq'?'ABCD'[q.a]+'. ':'')+esc(q.o[q.a])+'</p><p>'+esc(q.e)+'</p>'+refs(q)+'</section>'
}
function bookmark(q){
 const marked=!!data.saved[q.id];
 return '<button class="iconbtn bookmark" data-do="save" data-value="'+q.id+'" aria-label="'+(marked?'Remove bookmark':'Bookmark question')+'" title="'+(marked?'Remove bookmark':'Bookmark question')+'" aria-pressed="'+marked+'">'+icon('saved')+'</button>';
}
function numGrid(list,s,q){
 return list.map(x=>'<button data-do="jump" data-value="'+x.n+'" class="cell '+outcome(s,x)+'" '+(x===q?'aria-current="step"':'')+' aria-label="Question '+x.n+', '+({blank:'unanswered',chosen:'answered',correct:'correct',wrong:'incorrect',shown:'revealed'})[outcome(s,x)]+'">'+x.n+'</button>').join('')
}
function navigatorPanel(list,s,q,all,exam){
 const len=all.length,n=all.filter(x=>answered(s,x)).length;
 const mode=s.mode||data.mode,locked=mode==='quiz'&&!s.done;
 const c=exam&&Shuffle.stats(exam,examIndex);
 const examButton=exam&&(s.done?'<button class="btn light full" data-do="exam-results">View results</button>':
 (c.answered<c.total?'<button class="btn light full" data-do="exam-next">Next unanswered</button>':'')+
 '<button class="btn primary full" data-do="exam-finish">Finish exam</button>');
 return `<aside class="panel navigator${exam?' exam-nav':''}" id="navigator">
 <div class="aside-heading"><h2>Questions</h2><span class="muted">${n} / ${len} ${mode==='study'?'reviewed':'answered'}</span></div>
 <div class="meter"><i style="width:${n/len*100}%"></i></div>
 <form class="jump" id="jump"><label for="number">Go to</label><input inputmode="numeric" type="number" min="1" max="${len}" required placeholder="1 – ${len}" id="number" aria-label="Question number"><button class="btn light">Go</button></form>
 <div class="numbers">${numGrid(list,s,q)||'<span class="muted">No matching questions</span>'}</div>
 <div class="legend">${locked?'<span><i class="chosen"></i>Answered</span>':'<span><i class="correct"></i>Correct</span><span><i class="wrong"></i>Incorrect</span>'+(all.some(x=>s.answers[x.id]===-1)?'<span><i class="shown"></i>Revealed</span>':'')}<span><i class="blank"></i>Unanswered</span></div>
 <div class="switchline"><label for="hide">Hide unanswered</label><input type="checkbox" role="switch" id="hide" ${s.hidden?'checked':''}></div>
 ${!locked&&!exam?select('Filter questions','filter',[['all','All questions'],...(data.type==='mcq'?[['original','From the guide'],['added','Extra practice']]:[]),['saved','Bookmarks'],['missed','Incorrect answers']],s.filter):''}
 ${exam?examButton:locked?'<button class="btn primary full" data-do="finish">Finish quiz</button>':'<button class="link reset" data-do="reset">'+icon('reset')+(s.done?'Retake quiz':'Restart section')+'</button>'}
 </aside>`
}
function practice(exam=null){
 const {s,all}=exam?Shuffle.sectionView(exam,examIndex):{s:session(),all:deck()};
 const list=all.filter(q=>matches(q,s));
 const q=list.find(x=>x.n===s.at)||list[0],quiz=!!exam||data.mode==='quiz',live=quiz&&!s.done;
 let card='';
 if(!q)card='<section class="panel empty" id="question" tabindex="-1"><h2>No questions match these filters</h2><p>'+(s.hidden?'Unanswered questions are hidden. Revealed answers do not count as attempts.':'Choose a different filter or practice the full section.')+'</p><button class="btn primary" data-do="clear">Show all questions</button></section>';
 else{
  s.at=q.n;
  if(exam&&exam.sections[exam.type].at!==q.n){exam.sections[exam.type].at=q.n;saveExam(exam)}
  const pos=list.indexOf(q),reveal=s.done||!quiz&&answered(s,q),picked=s.answers[q.id];
  const opts=q.o.map((ans,i)=>{
   const chosen=picked===i,state=reveal?(i===q.a?'correct':chosen?'wrong':''):chosen?'chosen':'';
   const marker=state==='correct'?icon('check'):state==='wrong'?icon('cross'):chosen?icon('check'):'';
   return `<button class="answer ${state}" data-do="choose" data-value="${i}" aria-pressed="${chosen}" ${reveal?'disabled':''}><span class="letter">${q.type==='mcq'?'ABCD'[i]:i===0?'T':'F'}</span><span>${esc(ans)}</span>${marker}</button>`;
  }).join('');
  const last=pos===list.length-1;
  const nextSection=exam&&exam.type==='mcq'&&exam.sections.tf.ids.length;
  const lastAction=nextSection?'<button class="btn primary" data-do="exam-type" data-value="tf">True / False →</button>':
   live?'<button class="btn primary" data-do="'+(exam?'exam-finish':'finish')+'">Finish '+(exam?'exam':'quiz')+'</button>':
   '<button class="btn primary" data-do="'+(exam?'exam-results':'summary')+'">View results</button>';
  card=`<section class="panel quizcard" id="question" tabindex="-1">
  <div class="qhead"><span class="position">Question ${q.n} <span>of ${all.length}</span></span>
  <span class="tag">${exam?'Topic '+q.t:data.type==='num'?(q.type==='tf'?'True / False':'MCQ'):q.quiz?'From the guide':'Extra practice'}</span>${!exam&&data.order!=='original'?rankTag(q,data.type==='num'):exam?.finalExam&&s.done?rankTag(q):''}${bookmark(q)}</div>
  <h2>${esc(q.q)}</h2>
  <div class="answers ${q.type}" role="group" aria-label="Answers">${opts}</div>
  ${reveal?answerKey(q,s):''}
  <div class="actions">
  <button class="btn light" data-do="jump" data-value="${list[pos-1]?.n||1}" ${pos===0?'disabled':''}>Previous</button>
  ${!quiz&&!reveal?'<button class="link" data-do="reveal">'+icon('eye')+'Show answer</button>':!quiz&&reveal?'<button class="link" data-do="retry">'+icon('reset')+'Try again</button>':''}
  ${!last?'<button class="btn primary" data-do="jump" data-value="'+list[pos+1].n+'">Next question</button>':lastAction}
  </div></section>`;
 }
 const title=live?'Answers and explanations appear after you finish. You can change any selection before then.':s.done?'Quiz submitted. Review the answers below or retake this section.':'';
 const info=title?'<div class="info">'+icon('quiz')+'<span>'+title+'</span>'+(s.done?'<button class="link" data-do="summary">View results</button>':'')+'</div>':'';
 return (exam?examToolbar(exam):toolbar()+info)+'<div class="layout">'+card+navigatorPanel(list,s,q,all,exam)+'</div>';
}
function counts(t,f,m,full=false){
 const list=full?decks[t+f]:deck(t,f),s=full?record(fullKey(t,f,m)):session();
 const n=kind=>list.filter(q=>outcome(s,q,m)===kind).length;
 return {len:list.length,correct:n('correct'),wrong:n('wrong'),shown:n('shown'),unanswered:n('blank'),reviewed:list.length-n('blank'),done:s.done};
}
function ask(title,body,buttons){
 const dialog=$('#prompt');
 dialog.innerHTML='<div class="aside-heading"><h2 id="prompt-title">'+title+'</h2><button class="iconbtn" aria-label="Close" data-do="cancel">'+icon('cross')+'</button></div>'+body+'<div class="dialog-actions">'+buttons.map(([cmd,name,cls])=>'<button class="btn '+(cls||'light')+'" data-do="'+cmd+'">'+name+'</button>').join('')+'</div>';
 if(!dialog.open)dialog.showModal();
}
function summary(){
 const c=counts(data.topic,data.type,data.mode),quiz=data.mode==='quiz';
 const total=quiz?c.len:c.correct+c.wrong;
 ask(quiz?'Quiz results':'Study results','<p>Topic '+data.topic+' · '+esc(topics[data.topic])+'<br>'+types[data.type]+'</p><strong class="score">'+(total?Math.round(100*c.correct/total)+'%':'—')+'</strong><p>'+c.correct+' correct out of '+total+(quiz?' questions.':' attempted questions.')+'</p><p>'+c.wrong+' incorrect · '+c.unanswered+' unanswered'+(!quiz?' · '+c.shown+' revealed':'')+'</p>',[['cancel','Close'],...(c.wrong?[['review','Review mistakes']]:[]),[quiz?'reset':'continue',quiz?'Retake quiz':'Continue','primary']]);
}
function bankPage(){
 return `<div class="pagehead"><h2>Question bank</h2><span class="muted" id="found"></span></div>
 ${priorityControls(true)}<div class="filters">
 <div class="search">${icon('search')}<input type="search" id="search" aria-label="Search questions" placeholder="Search questions or concepts" value="${esc(query)}"></div>
 ${select('Topic','bankTopic',topicsMenu(true),bankTopic)}
 ${select('Question type','bankType',[['all','Both formats'],...Object.entries(types)],bankType)}
 ${select('Question set','category',[['all','All questions'],['original','From the guide'],['added','Extra practice'],['saved','Bookmarks'],['missed','Incorrect in study'],['unseen','Unanswered in study'],['answered','Answered in study']],category)}
 </div><div id="matches"></div>`
}
function showMatches(){
 const search=query.toLowerCase().trim();
 const found=bank.filter(q=>{
  if(bankTopic!=='all'&&+bankTopic!==q.t)return false;
  if(bankType==='num'?!NumberItems.has(q.id):bankType!=='all'&&bankType!==q.type)return false;
  if(bankOrder==='top'&&(bankType==='num'?q.numericTier:q.tier)!=='High')return false;
  const result=outcome(record(fullKey(q.t,q.type,'study')),q,'study');
  if(category==='saved'&&!data.saved[q.id]||category==='original'&&!q.quiz||category==='added'&&q.quiz||category==='missed'&&result!=='wrong'||category==='unseen'&&result!=='blank'||category==='answered'&&['blank','shown'].includes(result))return false;
  return !search||[q.label,q.q,topics[q.t],...q.o].join(' ').toLowerCase().includes(search);
 });
 if(bankOrder!=='original')found.sort((a,b)=>a.t-b.t||(bankType==='num'?a.numericRank-b.numericRank:a.type.localeCompare(b.type)||a.rank-b.rank));
 $('#found').textContent=found.length+' question'+(found.length===1?'':'s');
 let previous='',html='';
 for(const q of found.slice(0,limit)){
  const group=q.t+(bankType==='num'?'num':q.type);
  if(previous!==group){
   previous=group;
   html+='<h3 class="grouphead">Topic '+q.t+' · '+esc(topics[q.t])+' <span>'+types[bankType==='num'?'num':q.type]+'</span></h3>';
  }
  html+='<div class="result"><button data-do="open" data-value="'+q.id+'"><span class="ordinal">'+(bankOrder==='original'?q.n:'#'+(bankType==='num'?q.numericRank:q.rank))+'</span><span>'+esc(q.q)+'<small>'+(bankOrder==='original'?'':(bankType==='num'?q.numericTier:q.tier)+' priority · ')+(bankType==='num'?types[q.type]+' · ':'')+esc(q.label)+' · '+(q.quiz?'From the guide':'Extra practice')+' · '+q.p.map(n=>'p. '+n).join(', ')+'</small></span></button>'+bookmark(q)+'</div>';
 }
 $('#matches').innerHTML=html+(found.length>limit?'<button class="btn light more" data-do="more">Show more questions</button>':'')+(!found.length?'<div class="empty"><h3>No matching questions</h3><button class="btn light" data-do="clearBank">Clear filters</button></div>':'');
}
let progressMode=data.mode;
function progressPage(){
 const m=progressMode;
 const results=topics.slice(1).map((title,i)=>[counts(i+1,'mcq',m,true),counts(i+1,'tf',m,true)]);
 const sum=prop=>results.flat().reduce((a,b)=>a+b[prop],0);
 const attempts=sum('correct')+sum('wrong');
 return '<div class="pagehead"><h2>Progress</h2>'+segment('Progress mode','progressMode',[['study','Study'],['quiz','Quiz']],m)+'</div>'+
 (m==='quiz'?'<p class="muted">Full topic quizzes only. Filtered quizzes, Numbers and shuffles keep separate scores.</p>':'')+'<div class="stats">'+[[sum('reviewed')+' / '+bank.length,m==='quiz'?'Answered':'Reviewed'],[attempts?Math.round(sum('correct')/attempts*100)+'%':'—',m==='quiz'?'Accuracy on graded answers':'Accuracy on attempts'],[Object.values(data.saved).filter(Boolean).length,'Bookmarks']].map(([v,l])=>'<div><strong>'+v+'</strong>'+l+'</div>').join('')+'</div>'+
 '<div class="progress-table">'+results.map((pair,i)=>'<div class="progressrow"><div><small>Topic '+(i+1)+'</small><h3>'+esc(topics[i+1])+'</h3></div>'+pair.map((c,j)=>'<button data-do="section" data-value="'+(i+1)+'-'+(j?'tf':'mcq')+'"><span>'+types[j?'tf':'mcq']+'<b>'+(m==='quiz'&&c.done?c.correct+' / '+c.len+' correct':c.reviewed+' / '+c.len)+'</b></span><span class="meter"><i style="width:'+100*(c.done?c.correct:c.reviewed)/c.len+'%"></i></span></button>').join('')+'</div>').join('')+'</div>';
}
function render(){
 const title={practice:'Practice',exams:activeExam?'Shuffle '+activeExam.id:'Shuffled exams',bank:'Question bank',progress:'Progress'}[tab];
 document.title=title+' · GS 372 | Studybank';
 $('#guide').href='#page/'+data.page;
 document.querySelectorAll('[data-tab]').forEach(a=>{if(a.dataset.tab===tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 $('#hero').hidden=!!activeExam;
 $('#app').innerHTML=tab==='exams'?(activeExam?practice(activeExam):examDashboard()):tab==='practice'?practice():tab==='bank'?bankPage():progressPage();
 if(tab==='exams'&&!activeExam)updateBuilder();
 if(activeExam){
  const grid=$('.exam-nav .numbers'),cell=$('.exam-nav [aria-current="step"]');
  if(cell&&grid.scrollHeight>grid.clientHeight){
   grid.scrollTop=cell.getBoundingClientRect().top-grid.getBoundingClientRect().top-(grid.clientHeight-cell.offsetHeight)/2;
  }
 }
 $('#notice').textContent=tab==='exams'&&examStorageError?'Browser storage is unavailable or full. New exam progress may be lost when you close this page.':'';
 if(tab==='bank')showMatches();
 const path=tab==='practice'?'practice/'+data.topic+'/'+data.type+'/'+session().at+'/'+data.mode+'/'+data.order+'/'+(data.includeNumbers?'all':'exclude'):activeExam?'exams/'+activeExam.id:tab==='exams'&&examSetup.finalExam?'final':tab;
 lastView='#'+path;
 if(location.hash!==lastView)history.replaceState(null,'',lastView);
 if(tab!=='exams')persist();
 else $('#storage').textContent=examStorageError?'Exam progress may be temporary':'Shuffles saved on this device';
}
function route(){
 const [view,t,f,n,m,order,num]=location.hash.slice(1).split('/');
 if(view==='page'){
  if(!lastView)render();
  if(!location.hash.startsWith('#page/'))history.replaceState(null,'','#page/'+t);
  openGuide(+t);return
 }
 if($('#reader').open)$('#reader').close();
 tab=view==='final'?'exams':['practice','bank','progress','exams'].includes(view)?view:'practice';
 if(view==='final'&&!examSetup.finalExam)setExamStyle(true);
 activeExam=null;
 if(tab==='exams'){
  loadExamList();
  activeExam=examList.get(+t)||null;
  if(t&&!activeExam)toast('Shuffle unavailable in this browser');
 }
 if(tab==='practice'&&topics[+t]&&['mcq','tf','num'].includes(f)&&['quiz','study'].includes(m)){
  data.order=orders.some(([v])=>v===order)?order:'original';data.includeNumbers=num!=='exclude';
  data.type=f;data.topic=+t;data.mode=m;
  const list=deck(+t,f); if(+n===session().at){render();return} goQuestion(list[+n-1]||list[0],m,false);return
 }
 render()
}
function dispatch(cmd,v){
 if(cmd.startsWith('exam-')||activeExam&&['jump','choose','clear'].includes(cmd))return examAction(cmd,v);
 const s=session(),q=deck()[s.at-1],live=data.mode==='quiz'&&!s.done;
 switch(cmd){
 case 'type':data.type=v;break;
 case 'mode':data.mode=v;break;
 case 'save':data.saved[v]=!data.saved[v];if(activeExam)persist();toast(data.saved[v]?'Question bookmarked':'Bookmark removed');break;
 case 'jump':goQuestion(deck()[+v-1]);return;
 case 'clear':s.filter='all';s.hidden=false;break;
 case 'ranking':rankHelp();return;
 case 'open':{
  const item=examIndex.get(v);
  data.order=bankOrder;data.includeNumbers=true;data.type=bankType==='num'?'num':item.type;
  goQuestion(deck(item.t,data.type).find(x=>x.id===v),'study');return;
 }
 case 'section':{const [t,f]=v.split('-');data.topic=+t;data.type=f;data.mode=progressMode;data.order='original';data.includeNumbers=true;tab='practice';render();window.scrollTo(0,0);return}
 case 'retry':if(data.mode==='study'&&q){delete studyAnswers(q)[q.id];delete s.answers[q.id];s.hidden=false;if(s.filter==='missed')s.filter='all';render();focusQuestion()}return;
 case 'reveal':
 case 'choose':
  if(!q||!matches(q,s)||s.done||!live&&answered(s,q)||cmd==='reveal'&&live)return;
  s.answers[q.id]=cmd==='reveal'?-1:+v;
  if(!live)studyAnswers(q)[q.id]=s.answers[q.id];
  render();
  if(!live){
   const el=$('.feedback');
   if(el&&el.getBoundingClientRect().bottom>innerHeight-12)el.scrollIntoView({block:'nearest',behavior:'smooth'});
  }else $('.answer.chosen')?.focus({preventScroll:true});
  return;
 case 'finish':{
  const c=counts(data.topic,data.type,data.mode);
  ask('Finish this quiz?',`<p>You’ve answered ${c.reviewed} of ${c.len} questions. ${c.unanswered?'The '+c.unanswered+' unanswered '+(c.unanswered===1?'question counts':'questions count')+' toward the total score. ':''}You can review each answer and explanation after submitting.</p>`,[['cancel','Keep working'],['submit','Submit quiz','primary']]);return}
 case 'submit':s.done=true;s.hidden=false;s.filter='all';render();summary();return;
 case 'summary':summary();return;
 case 'cancel':$('#prompt').close();return;
 case 'reset':
  ask(data.mode==='quiz'?'Retake this quiz?':'Restart this section?',`<p>This clears the current set of ${data.mode} answers for Topic ${data.topic} · ${types[data.type]}. Your bookmarks stay saved. Study answers for the same questions are shared across views.</p>`,[['cancel','Cancel'],['confirmReset','Restart','primary']]);return;
 case 'confirmReset':$('#prompt').close();if(data.mode==='study')for(const item of deck())delete studyAnswers(item)[item.id];delete data.sessions[key()];render();focusQuestion();return;
 case 'review':$('#prompt').close();s.filter='missed';s.hidden=false;s.at=1;render();focusQuestion();return;
 case 'continue':$('#prompt').close();s.filter='all';s.hidden=false;s.at=(deck().find(x=>!answered(s,x))||deck()[0]).n;render();focusQuestion();return;
 case 'progressMode':progressMode=v;break;
 case 'more':limit+=48;showMatches();return;
 case 'clearBank':bankOrder='original';limit=36;query='';bankTopic=bankType=category='all';break;
 case 'exitGuide':closeGuide();return;
 case 'prevPage':openGuide(data.page-1);return;
 case 'nextPage':openGuide(data.page+1);return;
 case 'zoomIn':case 'zoomOut':zoom=Math.max(1,Math.min(3,zoom+(cmd==='zoomIn'?.5:-.5)));showPage(data.page,false);return;
 }
 render();
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-do]');
 if(btn){dispatch(btn.dataset.do,btn.dataset.value);return}
 const a=e.target.closest('a[href^="#"]');
 if(a){
  e.preventDefault();const h=a.getAttribute('href');
  if(h.startsWith('#page/')){
   if($('#prompt').open)$('#prompt').close();
   openGuide(a.id==='guide'?data.page:+h.split('/')[1]);return;
  }
  if(h==='#progress')progressMode=data.mode;
  if(h!==lastView)history.pushState(null,'',h);
  route();window.scrollTo(0,0);
 }
});
document.addEventListener('change',e=>{
 const id=e.target.id,v=e.target.value;
 if(id==='topic')data.topic=+v;
 else if(id==='order')data.order=v;
 else if(id==='bankOrder')bankOrder=v;
 else if(id==='includeNumbers')data.includeNumbers=e.target.checked;
 else if(id==='hide'&&activeExam){examAction('exam-hide',e.target.checked);return}
 else if(id==='hide')session().hidden=e.target.checked;
 else if(id==='filter')session().filter=v;
 else if(id==='bankTopic')bankTopic=v;
 else if(id==='bankType')bankType=v;
 else if(id==='category')category=v;
 else if(id==='toc'){openGuide(+v);return}
 else if(id==='file'){if(e.target.files?.[0])loadLocal(e.target.files[0]);return}
 else return;
 limit=36;render()
});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;limit=36;showMatches()}});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='new-exam')startExam();
 else if(e.target.id==='jump')dispatch('jump',$('#number').value);
 else if(e.target.id==='pageJump')openGuide(+$('#pg').value)
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||$('#prompt').open)return;
 if($('#reader').open){
  if(['ArrowLeft','ArrowRight'].includes(e.key))openGuide(data.page+(e.key==='ArrowLeft'?-1:1));return
 }
 if((tab!=='practice'&&!activeExam)||!$('#question')||!$('.answer'))return;
 const {s,all}=activeExam?Shuffle.sectionView(activeExam,examIndex):{s:session(),all:deck()};
 const q=all[s.at-1];
 const k=e.key.toLowerCase();
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  const list=all.filter(x=>matches(x,s));
  const dest=list[list.indexOf(q)+(e.key==='ArrowLeft'?-1:1)];
  if(dest)dispatch('jump',dest.n)
 }else if(q&&!e.repeat){
  const choice=(q.type==='mcq'?['a','b','c','d']:['t','f']).indexOf(k);
  if(choice>=0)dispatch('choose',choice)
 }
});
// The hosted edition includes a redacted copy. A standalone copy can also open
// the reader's own 182-page PDF in memory without sending it to a server.
const bundledGuide=true;
const reader=$('#reader');
const pageList=Array.from({length:182},(_,i)=>{
 const p=i+1;
 const here=contents.filter(row=>row[0]===p).map(row=>row[1]);
 const heading=here.length?here.join(' · '):contents.filter(row=>row[0]<p).at(-1)[1]+' (continued)';
 return [p,p+' · '+heading];
});
let pdfPromise=null,library=null,zoom=1,paint=0,fromPage=false,localURL='';
async function getBook(source){
 library=library||await import('./vendor/pdf.min.mjs');
 library.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',document.baseURI).href;
 const doc=await library.getDocument({...(source?{data:source}:{url:'./guide.pdf'}),isEvalSupported:false}).promise;
 if(doc.numPages!==182)throw Error('page count');
 return doc;
}
async function loadLocal(file){
 const bytes=await file.arrayBuffer();
 if(localURL)URL.revokeObjectURL(localURL);
 localURL=URL.createObjectURL(file);
 pdfPromise=getBook(bytes);
 showPage(data.page,true)
}
function pageNotes(n){
 const notes=bank.filter(q=>q.type==='mcq'&&(q.p.includes(n)||q.quiz===n));
 if(!notes.length)return '';
 return '<section class="page-notes"><h3>Review notes for page '+n+'</h3>'+notes.map(q=>'<details><summary>'+esc(q.label)+'</summary><p>'+esc(q.e)+'</p></details>').join('')+'</section>';
}
function viewerFallback(message){
 const link=localURL|| (bundledGuide?'guide.pdf':'');
 $('#paper').innerHTML='<div class="empty"><p>'+esc(message)+'</p><label class="btn primary">Choose study guide PDF<input type="file" id="file" accept="application/pdf" hidden></label><p>The file stays in this browser.</p>'+(link?'<a href="'+link+'#page='+data.page+'" target="_blank" rel="noopener">Open page '+data.page+' in a PDF viewer</a>':'')+'</div>'+pageNotes(data.page);
}
async function showPage(n,reset=true){
 const seq=++paint;
 const area=$('#paper');
 area.setAttribute('aria-busy','true');
 area.innerHTML='<div class="loading">Opening page '+n+'…</div>';
 const href=localURL||(bundledGuide?'guide.pdf':'');
 $('#pdfLink').hidden=!href;
 if(href)$('#pdfLink').href=href+'#page='+n;
 try{
  if(!pdfPromise&&!bundledGuide){viewerFallback('Choose your copy of the GS 372 guide to read page '+n+'. The reader will open the cited pages for the rest of this visit.');return}
  const pdf=await (pdfPromise??=getBook());
  if(seq!==paint)return;
  const page=await pdf.getPage(n);
  if(seq!==paint)return;
  const canvas=document.createElement('canvas');
  const view=page.getViewport({scale:Math.min(3.2,2.35*Math.sqrt(zoom))});
  canvas.width=Math.ceil(view.width);canvas.height=Math.ceil(view.height);
  canvas.style.width=(100*zoom)+'%';canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Study guide, page '+n);
  await page.render({canvasContext:canvas.getContext('2d'),viewport:view}).promise;
  if(seq!==paint)return;
  area.replaceChildren(canvas);
  if(reset)area.scrollTo(0,0)
 }catch(err){
  if(seq!==paint)return;
  pdfPromise=null;
  viewerFallback(err.message==='page count'?'This guide has a different page count. Choose the 182-page edition.':'The preview could not open. Use the PDF link or select your copy of the guide.')
 }finally{if(seq===paint)area.setAttribute('aria-busy','false')}
}
function openGuide(n){
 n=Number.isInteger(n)?Math.max(1,Math.min(n,182)):1;
 if(!reader.open){
  fromPage=!location.hash.startsWith('#page/');
  if(fromPage)history.pushState(null,'','#page/'+n);
  zoom=1;
  reader.innerHTML=`<div class="reader-head"><h2 id="guide-title">${icon('book')} Study guide</h2><a class="link" target="_blank" rel="noopener" id="pdfLink">Open PDF</a><button aria-label="Close guide" class="iconbtn" data-do="exitGuide">${icon('cross')}</button></div>
  <div class="reader-tools">${select('Contents','toc',pageList)}
  <button class="iconbtn" data-do="zoomOut" aria-label="Zoom out">${icon('minus')}</button><button class="iconbtn" data-do="zoomIn" aria-label="Zoom in">${icon('plus')}</button></div>
  <div id="paper" tabindex="0"></div>
  <form id="pageJump"><button type="button" class="btn light" data-do="prevPage">Previous</button><label><input aria-label="Page number" inputmode="numeric" type="number" min="1" max="182" id="pg" required> / 182</label><button class="btn light">Go</button><button type="button" class="btn light" data-do="nextPage">Next</button></form>`;
  reader.showModal();
 }
 history.replaceState(null,'','#page/'+n);
 data.page=n;persist();
 $('#pg').value=n;$('#toc').value=n;
 $('[data-do="prevPage"]').disabled=n===1;$('[data-do="nextPage"]').disabled=n===182;
 showPage(n)
}
function closeGuide(){
 reader.close();paint++;
 if(fromPage)history.back();else history.replaceState(null,'',lastView)
}
reader.addEventListener('cancel',e=>{e.preventDefault();closeGuide()});
for(const d of [reader,$('#prompt')])d.addEventListener('click',e=>{if(e.target===d){
 const r=d.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d===reader?closeGuide():d.close()
}});
window.addEventListener('popstate',route);
route();
