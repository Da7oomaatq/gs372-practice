'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=f=>fs.readFileSync(f+'.js','utf8');
const bank=vm.runInNewContext(read('bank')+';bank');
const priority=require('./priority');
const shuffle=require('./shuffle');
priority.apply(bank);
const byId=new Map(bank.map(q=>[q.id,q]));
assert.equal(priority.NumberItems.size,173);
assert.equal(bank.filter(q=>q.numericRank).length,173);
for(let t=1;t<=12;t++){
 const chapter=bank.filter(q=>q.t===t);
 const numbers=chapter.filter(q=>q.numericRank);
 assert.equal(new Set(numbers.map(q=>q.o.length)).size,2);
 assert.equal(new Set(numbers.map(q=>q.numericRank)).size,numbers.length);
 for(const n of [2,4]){
  const list=chapter.filter(q=>q.o.length===n);
  assert.deepEqual(Array.from(list,q=>q.rank).sort((a,b)=>a-b),Array.from({length:list.length},(_,i)=>i+1));
  assert.equal(list.filter(q=>q.tier==='High').length,n===2?8:12);
  assert.ok(list.some(q=>q.tier==='High'&&!q.numericRank));
 }
}
const ids=a=>[...a.sections.mcq.ids,...a.sections.tf.ids];
for(let i=0;i<20;i++){
 const previous=[];
 for(let j=1;j<=10;j++){
  const pool=shuffle.eligible(bank,previous,'used');
  const past=previous.flatMap(ids);
  const a=shuffle.create(j,pool,{mcq:24,tf:12},true,past.map(id=>byId.get(id).concept));
  assert.equal(a.finalExam,true);
  assert.ok(!ids(a).some(id=>past.includes(id)));
  if(j<=6)assert.ok(ids(a).every(id=>byId.get(id).tier==='High'));
  for(const f of shuffle.formats)assert.equal(new Set(a.sections[f].ids.map(id=>byId.get(id).t)).size,12);
  if(j===1){
   const retained=shuffle.eligible(bank,[a],'keep');
   assert.equal(retained.tf.length+retained.mcq.length,1000);
   shuffle.choose(a,1);
   const answered=shuffle.eligible(bank,[a],'answered');
   assert.equal(answered.mcq.length,558);
  }
  previous.push(a);
 }
}
console.log('Verified 24 rankings, 12 mixed Numbers decks and 200 final exam draws with exclusions and fallback.');
