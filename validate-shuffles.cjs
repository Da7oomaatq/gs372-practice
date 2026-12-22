'use strict';
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const assert = require('node:assert/strict');
const Shuffle = require('./shuffle.js');
const bank = runInNewContext(readFileSync('bank.js','utf8')+';bank');
const byId = new Map(bank.map(q => [q.id,q]));
const original = JSON.stringify(bank);
const pools = Shuffle.eligible(bank, [], 'keep');
const sizes = {mcq:24,tf:12};
const all = {mcq:559,tf:441};
const copy = a => JSON.parse(JSON.stringify(a));
const ids = a => Shuffle.formats.flatMap(f=>a.sections[f].ids);
const topics = list => new Set(list.map(id=>byId.get(id).t));
const full = Shuffle.create(1, pools, all);
assert.equal(new Set(ids(full)).size,1000);
assert.equal(ids(full).length,1000);
assert.throws(()=>Shuffle.create(2,pools,{mcq:0,tf:0}),RangeError);
assert.throws(()=>Shuffle.create(2,pools,{mcq:560,tf:0}),RangeError);
assert.throws(()=>Shuffle.create(2,pools,{mcq:0,tf:2.5}),RangeError);
for (const f of Shuffle.formats) {
  full.type = f;
  const {all: questions} = Shuffle.sectionView(full,byId);
  assert.equal(questions.length, all[f]);
  for (const q of questions) {
    const source = byId.get(q.id);
    assert.equal(q.o[q.a],source.o[source.a]);
    assert.deepEqual([...q.o].sort(),[...source.o].sort());
    if (f==='tf') assert.equal(q.o.join('/'),'True/False');
    full.sections[f].at=q.n;
    Shuffle.choose(full,q.a);
    assert.equal(full.answers[q.id],source.a);
  }
  const restored=Shuffle.sectionView(copy(full),byId);
  for (const q of restored.all) assert.equal(restored.s.answers[q.id],q.a);
}
assert.equal(Shuffle.stats(full,byId).correct,1000);
full.submitted=Date.now();
const saved=copy(full);
Shuffle.choose(full,1-full.answers[full.sections.tf.ids.at(-1)]);
assert.deepEqual(full,saved);
const none=Shuffle.eligible(bank,[full],'used');
assert.equal(none.mcq.length+none.tf.length,0);
assert.throws(()=>Shuffle.create(2,none,sizes),RangeError);
for (let i=0;i<50;i++) {
  const a=Shuffle.create(1,pools,sizes);
  const b=Shuffle.create(2,pools,sizes);
  for (const f of Shuffle.formats) {
    assert.equal(topics(a.sections[f].ids).size,12);
    assert.notDeepEqual(a.sections[f].ids,b.sections[f].ids);
  }
  assert.equal(topics(ids(Shuffle.create(3,pools,{mcq:7,tf:5}))).size,12);
  const section=Shuffle.sectionView(a,byId).all;
  Shuffle.choose(a,section[0].a);
  a.sections.mcq.at=2;
  Shuffle.choose(a,(section[1].a+1)%4);
  a.type='tf';
  Shuffle.choose(a,0);
  const frozen=copy(a);
  const filtered=Shuffle.eligible(bank,[a],'answered');
  assert.equal(filtered.mcq.length,557);
  assert.equal(filtered.tf.length,440);
  const second=Shuffle.create(2,filtered,{mcq:557,tf:440});
  assert.ok(ids(second).every(id=>!Object.hasOwn(a.answers,id)));
  assert.ok(ids(second).includes(a.sections.mcq.ids[2]));
  assert.equal(Shuffle.stats(second,byId).answered,0);
  Shuffle.choose(second,0);
  assert.deepEqual(a,frozen);
  const onlyFirst=Shuffle.eligible(bank,[a,second],'used','1');
  const third=Shuffle.create(3,onlyFirst,{mcq:535,tf:429});
  assert.ok(!ids(third).some(id=>ids(a).includes(id)));
  assert.equal(Shuffle.eligible(bank,[a,second],'answered').mcq.length,556);
  assert.equal(Shuffle.eligible(bank,[a,second],'keep').tf.length,441);
  assert.equal(Shuffle.create(4,pools,{mcq:0,tf:5}).type,'tf');
  assert.equal(Shuffle.create(5,pools,{mcq:5,tf:0}).type,'mcq');
}
assert.equal(JSON.stringify(bank),original);
console.log('Validated shuffled answer mappings for all 1,000 questions, topic coverage, repeat filters, persistence and independent attempts.');
