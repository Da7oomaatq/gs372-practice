/* Run with node validate.cjs. No network or package installation required. */
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const assert=require('node:assert/strict');
const root=require('node:fs').existsSync('dist/bank.js')?'dist/':'';
const bank=runInNewContext(readFileSync(root+'bank.js','utf8')+'; bank');
const counts=[8,8,8,8,8,10,10,10,12,12,12,12];
const ranges=[14,26,41,51,62,75,90,107,120,136,149,162,176];
const pages=new Set();
assert.equal(bank.length,1000);
assert.equal(new Set(bank.map(x=>x.id)).size,bank.length);
assert.equal(new Set(bank.map(x=>x.q.toLowerCase())).size,bank.length);
assert.equal(bank.filter(q=>q.quiz).length,118);
assert.equal(bank.filter(q=>q.o.length===2).length,441);
for(let t=1;t<=12;t++){
 const qs=bank.filter(q=>q.t===t);
 const mc=qs.filter(q=>q.o.length===4);
 const tf=qs.filter(q=>q.o.length===2);
 assert(tf.length>0);
 assert.equal(mc.length,counts[t-1]+tf.length);
 for(let i=0;i<counts[t-1];i++){
  assert.equal(mc[i].id,'g'+t+'-'+(i+1));
  assert(mc[i].quiz);
 }
 for(const x of qs){
  assert(x.label && x.e.trim().length>25 && x.q.trim() && x.p.length);
  assert([2,4].includes(x.o.length));
  assert(Number.isInteger(x.a)&&x.a>=0&&x.a<x.o.length);
  assert(x.o.every(a=>a.trim()));
  assert.equal(new Set(x.o.map(o=>o.toLowerCase())).size,x.o.length);
  if(x.o.length===2)assert.equal(x.o.join('/'),'True/False');
  for(const p of x.p.concat(x.quiz?[x.quiz]:[])){
   assert(Number.isInteger(p)&&p>=ranges[t-1]&&p<ranges[t],x.id);
   pages.add(p);
  }
 }
 console.log('Topic',t,mc.length,'MCQ',tf.length,'T/F');
}
for(let n=14;n<=175;n++)assert(pages.has(n),'Unlinked topic page '+n);
console.log('Validated',bank.length,'questions and',pages.size,'distinct topic pages.');
