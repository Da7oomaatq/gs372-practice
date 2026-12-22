'use strict';
// Attempts use stable question IDs. Answer indices refer to the original bank.
const Shuffle = (() => {
  const formats = ['mcq', 'tf'];
  const formatOf = q => q.o.length === 2 ? 'tf' : 'mcq';

  function randomOrder(values) {
    const a = Array.from(values);
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function eligible(questions, attempts, policy, source = 'all') {
    const omit = new Set();
    if (policy !== 'keep') {
      for (const a of attempts) {
        if (source !== 'all' && a.id !== Number(source)) continue;
        if (policy === 'answered') {
          for (const id of Object.keys(a.answers)) omit.add(id);
        } else if (policy === 'used') {
          for (const f of formats) for (const id of a.sections[f].ids) omit.add(id);
        }
      }
    }
    const pools = {mcq: [], tf: []};
    for (const q of questions) if (!omit.has(q.id)) pools[formatOf(q)].push(q);
    return pools;
  }

  // Draw one per topic per round, skipping depleted topics. Final ordering
  // is independent of the sampling rounds and of the other section.
  function sample(pool, size, priority = [], seen = null) {
    if (!Number.isInteger(size) || size < 0 || size > pool.length) {
      throw new RangeError('Choose an available number of questions.');
    }
    const topics = new Map();
    for (const q of pool) {
      if (!topics.has(q.t)) topics.set(q.t, []);
      topics.get(q.t).push(q);
    }
    for (const [t, group] of topics) topics.set(t, randomOrder(group));
    const selected = [];
    while (selected.length < size) {
      const round = randomOrder(topics.keys());
      if (!selected.length) round.sort((a,b) => priority.includes(b) - priority.includes(a));
      for (const t of round) {
        const group = topics.get(t);
        if (seen) {
          // Keep chapter coverage. Within the best remaining tier prefer
          // distinct concepts, drawing from a small window near the top.
          const tier = {High:0, Medium:1, Lower:2};
          group.sort((a,b)=>tier[a.tier]-tier[b.tier] ||
            Number(seen.has(a.concept))-Number(seen.has(b.concept)) || a.rank-b.rank);
          const best = group[0];
          const window = group.slice(0,3).filter(q=>q.tier===best.tier &&
            seen.has(q.concept)===seen.has(best.concept));
          const [pick] = group.splice(Math.floor(Math.random()*window.length),1);
          seen.add(pick.concept);
          selected.push(pick);
        } else selected.push(group.pop());
        if (!group.length) topics.delete(t);
        if (selected.length === size) break;
      }
    }
    return randomOrder(selected);
  }

  function create(id, pools, sizes, finalExam = false, previousConcepts = []) {
    const seen = finalExam ? new Set(previousConcepts) : null;
    if (!(sizes.mcq + sizes.tf > 0)) throw new RangeError('Select at least one question.');
    // On short exams, cover topics unique to one pool first and favor
    // previously unrepresented topics when selecting the second section.
    const tfTopics = new Set(pools.tf.map(q => q.t));
    const first = sample(pools.mcq, sizes.mcq, [...new Set(pools.mcq.map(q=>q.t))].filter(t=>!tfTopics.has(t)), seen);
    const covered = new Set(first.map(q => q.t));
    const second = sample(pools.tf, sizes.tf, [...tfTopics].filter(t=>!covered.has(t)), seen);
    const section = list => ({ids:list.map(q => q.id), at:1, hidden:false});
    const orders = {};
    for (const q of first) orders[q.id] = randomOrder(q.o.keys()).join('');
    return {
      id, finalExam, created:Date.now(), submitted:null, type:first.length ? 'mcq' : 'tf',
      sections:{mcq:section(first), tf:section(second)}, orders, answers:{}
    };
  }

  function sectionView(a, byId, f = a.type) {
    const section = a.sections[f];
    const answers = {};
    const all = section.ids.map((id,i) => {
      const q = byId.get(id);
      const order = a.orders[id] || '01';
      if (Object.hasOwn(a.answers, id)) answers[id] = order.indexOf(String(a.answers[id]));
      return {...q, type:f, n:i+1, o:Array.from(order, k=>q.o[k]), a:order.indexOf(String(q.a))};
    });
    return {all, s:{mode:'quiz', at:section.at, hidden:section.hidden, filter:'all', answers, done:!!a.submitted}};
  }

  function choose(a, position) {
    const section = a.sections[a.type];
    const id = section.ids[section.at - 1];
    const order = a.orders[id] || '01';
    if (a.submitted || !id || !Number.isInteger(position) || position < 0 || position >= order.length) return;
    a.answers[id] = Number(order[position]);
  }

  function stats(a, byId, format) {
    let total = 0, answered = 0, correct = 0;
    for (const f of format ? [format] : formats) {
      for (const id of a.sections[f].ids) {
        total++;
        if (Object.hasOwn(a.answers, id)) {
          answered++;
          if (a.answers[id] === byId.get(id).a) correct++;
        }
      }
    }
    return {total, answered, correct, percentage: Math.round(100 * correct / total) || 0};
  }
  return {formats, eligible, create, sectionView, choose, stats};
})();
if (typeof module !== 'undefined') module.exports = Shuffle;
