import { it,expect } from 'vitest';
import { testSkills,testSkillsBank,testSkillsQuestion,testSkillsUnit,needsZero,share,pieces,drivers,bundle,lunch,compatible } from './testskills';
import { paperTest,HABITS } from './paper-test';
import { addExact,divideExact,multiplyExact,normalizeExact,validAnswer } from './decimal';
import { generateQuestion,validateQuestion } from './questions';
import { emptyProgress,startSession,submitDraft,advance } from './session';
import { assess,readiness } from './assessment';
import { importProgress } from './storage';
import { unitOfSkill } from './units';
import { checkArchive } from './reference-archive';
import type { Progress } from './types';
const finish=(p:Progress)=>{while(p.active){const q=p.active.questions[p.active.responses.length];p=advance(submitDraft(p,q.answer,30,''),30);}return p;};
const many=(skill:string,n=1000)=>Array.from({length:n},(_,seed)=>testSkillsQuestion(skill,seed));
const all=()=>testSkills.flatMap(s=>many(s.id,600));
const num=(s:string)=>normalizeExact(s.replace(/[$,]/g,''))!;

// Independent arithmetic check: every “a op b = c” in text that is presented as true is recomputed.
// Chains such as “9.6 ÷ 0.6 = 96 ÷ 6 = 16” are checked link by link; a link that starts or ends
// inside a longer expression is skipped rather than misread.
const EQUATION=/(?<![÷×+−]\s?)(?<![\d.])(\$?\d[\d,]*(?:\.\d+)?)\s([÷×+−])\s(\$?\d[\d,]*(?:\.\d+)?)\s=\s(\$?\d[\d,]*(?:\.\d+)?)(?![\d,]|\.\d)(?!\s?[÷×+−])/g;
function equations(text:string){
 return [...text.matchAll(EQUATION)].map(([,a,op,b,c])=>{
  const [x,y,z]=[a,b,c].map(num);
  const value=op==='÷'?divideExact(x,y):op==='×'?multiplyExact(x,y):addExact(x,y,op==='+'?1:-1);
  return {text:`${a} ${op} ${b} = ${c}`,ok:value!==null&&normalizeExact(value)===z};
 });
}

it('provides 144 distinct, validated seeded questions across 9 skills and four families each',()=>{
 expect(testSkills).toHaveLength(9);expect(testSkillsBank).toHaveLength(144);
 expect(new Set(testSkillsBank.map(q=>JSON.stringify([q.text,[...(q.choices||[])].sort()]))).size).toBe(144);
 for(const s of testSkills){
  expect(unitOfSkill(s.id)).toBe('testskills');
  const bank=testSkillsBank.filter(q=>q.skill===s.id);
  expect(new Set(bank.map(q=>q.family)).size).toBe(4);
  // The right answer does not sit in the same position every time.
  expect(new Set(bank.filter(q=>q.choices).map(q=>q.choices!.indexOf(q.answer))).size).toBeGreaterThan(1);
 }
 expect(testSkillsUnit.intel.length).toBeGreaterThanOrEqual(8);
});

it('generates valid, well-formed questions for 1,000 seeds of every skill',()=>{
 for(const s of testSkills)for(const q of many(s.id)){
  expect(validateQuestion(q),q.id).toBe(true);
  expect(generateQuestion(q.skill,Number(q.id.split(':')[1]))).toEqual(q);
  const shown=[q.text,q.solution,q.hint,...(q.choices||[])].join(' ');
  expect(shown,q.id).not.toMatch(/undefined|NaN|Infinity|\[object|(?<!\.)\.\.(?!\.)|\$-/);
  if(q.choices){expect(new Set(q.choices).size,q.id).toBe(q.choices.length);expect(q.choices.length).toBeGreaterThanOrEqual(3);expect(q.choices).toContain(q.answer);}
  else{expect(normalizeExact(q.answer),q.id).toBe(q.answer);expect(validAnswer(q.answer,q)).toBe(true);}
 }
});

it('every equation in a solution or a correct answer is exactly right',()=>{
 let checked=0;
 for(const card of testSkillsUnit.intel)for(const e of equations(card.text)){expect(e.ok,`${card.title}: ${e.text}`).toBe(true);checked++;}
 for(const q of all()){for(const e of equations(`${q.solution} ${q.kind==='choice'?q.answer:''}`)){expect(e.ok,`${q.id}: ${e.text}`).toBe(true);checked++;}}
 for(let v=1;v<=200;v++)for(const p of paperTest(v))for(const part of p.parts)for(const e of equations(part.answer)){expect(e.ok,`paper ${v}.${p.n}: ${e.text}`).toBe(true);checked++;}
 expect(checked).toBeGreaterThan(5000);
 // The checker itself catches a wrong equation and skips the middle of a chain.
 expect(equations('So 3 × $13.65 = $40.95 and 301 ÷ 5 = 62.').map(e=>e.ok)).toEqual([true,false]);
 expect(equations('9.6 ÷ 0.6 = 96 ÷ 6 = 16.').map(e=>e.text)).toEqual(['96 ÷ 6 = 16']);
});

it('story numbers are exact and match their structure',()=>{
 for(let k=0;k<997;k++){
  for(const size of [0,1,2] as const){const s=share(k,size);expect(multiplyExact(s.each,String(s.count))).toBe(normalizeExact(s.total));expect([Number(s.each)<1,Number(s.each)>=1&&Number(s.each)<10,Number(s.each)>=10&&Number(s.each)<100][size]).toBe(true);}
  const p=pieces(k);expect(divideExact(p.total,p.piece)).toBe(p.count);expect(Number(p.piece)).toBeLessThan(1);
  const d=drivers(k);for(const x of d)expect(divideExact(x.miles,String(x.hours))).toBe(x.speed);
  const fastest=d.reduce((a,b)=>Number(b.speed)>Number(a.speed)?b:a),farthest=d.reduce((a,b)=>Number(b.miles)>Number(a.miles)?b:a);
  expect(d.filter(x=>x.speed===fastest.speed)).toHaveLength(1);expect(farthest.name).not.toBe(fastest.name);expect(new Set(d.map(x=>x.name)).size).toBe(4);
  const b=bundle(k);expect(multiplyExact(b.each,String(b.count))).toBe(addExact(b.set,b.saved));expect(Number(b.set)).toBeGreaterThan(0);
  const l=lunch(k);expect(addExact(addExact(multiplyExact(l.priceA,String(l.a)),multiplyExact(l.priceB,String(l.b))),l.tax)).toBe(l.total);
 }
 // Compatible numbers round the share to one nonzero digit.
 expect(compatible('6.12',12)).toEqual({dividend:'6',estimate:'0.5'});
 expect(compatible('3.78',7)).toEqual({dividend:'3.5',estimate:'0.5'});
});

it('judges answers the way an estimate would',()=>{
 // “Does it make sense?”: the verdict follows the student answer against the exact answer.
 for(const q of many('ts-sense',400).filter(q=>['share-sense','pieces-sense'].includes(q.format!))){
  const student=num(q.text.match(/A student answered \$?([\d,]*\.?\d+)/)![1]),exact=num(q.solution.match(/The exact answer is \$?([\d,]*\.?\d+)/)![1]);
  const expected=student===exact?'It makes sense':Number(student)>Number(exact)?'Too big: about 10 times too large':'Too small: about 10 times too small';
  expect(q.answer,q.id).toBe(expected);
 }
 // Size-first estimates name the size of the exact quotient.
 for(const q of many('ts-estimate',4000).filter(q=>q.format==='size-first'||q.format==='pieces-size')){
  const exact=Number(num(q.solution.match(/(?:Exact: |= )\$?([\d,]*\.?\d+)(?: \w+)?\.?[):]/)![1]));
  const size=exact<1?'less than':exact<10?'between 1 and 10':exact<100?'between 10 and 100':'more than 100';
  expect(q.answer.replaceAll('$',''),q.id).toContain(size);
  if(q.format==='size-first'){const est=Number(q.solution.match(/ = ([\d,.]+), so/)![1].replace(/,/g,''));expect(est<1?0:est<10?1:est<100?2:3,q.id).toBe(exact<1?0:exact<10?1:exact<100?2:3);}
 }
 // Placing the decimal point: the answer is the exact share.
 for(const q of many('ts-estimate',400).filter(q=>q.format==='place-the-point')){const [,total,count]=q.text.match(/divided \$?([\d,]*\.?\d+) by (\d+)/)!;expect(q.answer).toBe(divideExact(num(total),count));}
 // Every family of “Find the mistake” is used, and the mistake named matches the work shown.
 const mistakes=many('ts-mistake',400).filter(q=>q.choices);
 expect(new Set(mistakes.map(q=>q.answer)).size).toBe(4);
 for(const q of mistakes){
  const work=q.text.match(/(?:Work|shows|wrote): (.*?)\. (?:What|The answer)/)![1];
  const named=/ → /.test(work)?'Only the divisor':/, then /.test(work)?'It answers a different question':/^A bus|“A bus/.test(q.text)?'A zero was skipped':'The division was set up right';
  expect(q.answer.startsWith(named),`${q.id}: ${work}`).toBe(true);
 }
});

it('decides when a zero must be written in the dividend',()=>{
 // No zero; too few decimal places in the dividend; the division continues past its digits.
 expect([needsZero('4.8','0.6'),needsZero('2.4','0.03'),needsZero('4.5','0.6')]).toEqual([false,true,true]);
 const zeroQs=many('ts-decimals',400).filter(q=>q.format==='need-a-zero');
 for(const q of zeroQs){const [,D,d]=q.text.match(/find ([\d.]+) ÷ ([\d.]+)\?/)!;expect(q.answer.startsWith('Yes'),q.id).toBe(needsZero(D,d));}
 expect(new Set(zeroQs.map(q=>q.answer.slice(0,3))).size).toBe(2);
});

it('runs diagnostics across all nine skills, round-trips saves, and rejects tampering',()=>{
 let p=emptyProgress();
 for(let i=0;i<3;i++){p=finish(startSession(p,'standard',[],'testskills'));expect(new Set(p.sessions[i].questions.map(q=>q.skill)).size).toBe(9);}
 expect(readiness(assess(p,Date.now(),'testskills')).label).toBe('Ready');
 expect(assess(p,Date.now(),'division').every(e=>!e.total)).toBe(true);
 expect(importProgress(JSON.stringify(p))).toEqual(p);
 const tampered=structuredClone(p);tampered.sessions[0].questions[0].answer='changed';expect(()=>importProgress(JSON.stringify(tampered))).toThrow();
 const test=startSession(emptyProgress(),'test',[],'testskills').active!;expect(test.questions).toHaveLength(20);expect(new Set(test.questions.map(q=>q.skill)).size).toBe(9);
});

it('accepts typed numbers with a dollar sign or trailing zeros, and rejects words',()=>{
 const seed=Array.from({length:400},(_,i)=>i).find(i=>i%4===3&&/\$/.test(testSkillsQuestion('ts-mistake',i).text))!;
 let p=startSession(emptyProgress(),'quick',['ts-mistake'],'testskills');
 p={...p,active:{...p.active!,questions:[testSkillsQuestion('ts-mistake',seed)]}};
 const q=p.active!.questions[0];expect(q.kind).toBe('numeric');
 const money=`$${Number(q.answer).toFixed(2)}`;
 expect(advance(submitDraft(p,money,20,''),20).active?.responses[0]?.correct??true).toBe(true);
 expect(validAnswer(money,q)).toBe(true);
 expect(()=>submitDraft(p,'about ten',20,'')).toThrow('Enter a number');
});

it('prints deterministic practice tests with an answer-free parent guide',()=>{
 expect(paperTest(4)).toEqual(paperTest(4));
 expect(JSON.stringify(paperTest(1))).not.toBe(JSON.stringify(paperTest(2)));
 expect(()=>paperTest(0)).toThrow();expect(()=>paperTest(1.5)).toThrow();
 for(let v=1;v<=999;v++){
  const ps=paperTest(v);expect(ps).toHaveLength(10);
  for(const p of ps){
   expect(p.parts.length).toBeGreaterThan(0);for(const part of p.parts)expect(part.answer.length).toBeGreaterThan(0);
   expect(new Set(p.habits).size).toBe(p.habits.length);for(const h of p.habits)expect(HABITS.some(x=>x.id===h)).toBe(true);
   // The guide shows problem titles and habits only: no numbers that could give an answer away.
   expect(p.title).not.toMatch(/\d/);
   expect(`${p.text} ${(p.list||[]).join(' ')}`).not.toMatch(/undefined|NaN|(?<!\.)\.\.(?!\.)/);
  }
  expect(new Set(ps.flatMap(p=>p.habits)).size).toBe(HABITS.length);
  // “Makes sense” compares with the student’s estimate, so it is scored only on problems that also score “Estimate first”.
  for(const p of ps)if(p.habits.includes('sense'))expect(p.habits,p.title).toContain('estimate');
 }
 for(const h of HABITS)expect(h.look).not.toMatch(/\d/);
});

it('keeps the graded test photos out of the public repo',()=>{
 expect(checkArchive('decimals-test-2026-12-13','photos',7).manifest.count).toBe(7);
});
