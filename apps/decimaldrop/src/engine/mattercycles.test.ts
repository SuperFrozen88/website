import { it,expect } from 'vitest';
import { createHash } from 'node:crypto';
import prior from './fixtures/pre-foodwebs-questions.json';
import items from './mattercycles-bank.json';
import { matterCycleSkills,matterCyclesUnit } from './mattercycles';
import { scienceBank } from './science';
import { generateQuestion,validateQuestion } from './questions';
import { emptyProgress,startSession,advance,submitDraft } from './session';
import { assess,readiness } from './assessment';
import { importProgress } from './storage';
import { units,unitOfSkill } from './units';
import { checkArchive } from './reference-archive';
import type { Progress } from './types';
const complete=(p:Progress)=>{while(p.active){const q=p.active.questions[p.active.responses.length];p=advance(submitDraft(p,q.answer,30,''),30);}return p;};
const bank=scienceBank.filter(q=>q.skill.startsWith('cyc-'));
it('provides 100 distinct validated matter cycle questions across 10 skills',()=>{
 expect(bank).toHaveLength(100);expect(new Set(bank.map(q=>q.text)).size).toBe(100);expect(matterCycleSkills).toHaveLength(10);
 for(const s of matterCycleSkills){const pool=bank.filter(q=>q.skill===s.id);expect(pool.length,s.id).toBe(10);expect(new Set(pool.map(q=>q.family)).size,s.id).toBeGreaterThanOrEqual(3);expect(pool.some(q=>q.difficulty===3),s.id).toBe(true);
  for(const q of pool){expect(validateQuestion(q)).toBe(true);expect(unitOfSkill(q.skill)).toBe('mattercycles');expect(new Set(q.choices).size).toBe(4);expect(q.choices!.filter(a=>a===q.answer)).toHaveLength(1);expect(q.hint.length).toBeGreaterThan(20);expect(q.source).toContain('Matter Cycles lesson pages');}}
 for(const i of items)for(const n of i.photoNumbers)expect(n>=1&&n<=4).toBe(true);
 expect(matterCyclesUnit.intel).toHaveLength(10);
});
it('states the key matter-cycle facts correctly',()=>{
 const find=(t:string)=>bank.find(q=>q.text.includes(t))!.answer;
 expect(find('what comes after decomposers')).toBe('Soil');
 expect(find('Which order shows matter moving around the cycle')).toBe('Plants → animals → decomposers → soil → plants');
 expect(find('Where did most of the matter in the trunk come from')).toBe('Carbon dioxide from the air and water');
 expect(find('Which of these is energy, not matter')).toBe('Sunlight');
 expect(find('largest to smallest rock particles')).toBe('Sand, silt, clay');
 expect(find('what is a microbe')).toBe('A very small life-form, especially a bacterium');
});
it('leaves the 484 pre-Food-Webs science and social studies question definitions unchanged',()=>{
 expect(prior.questionHashes).toHaveLength(484);
 for(const r of prior.questionHashes){const [s,n]=r.id.split(':');expect(createHash('sha256').update(JSON.stringify(generateQuestion(s,Number(n)))).digest('hex'),r.id).toBe(r.sha256);}
});
it('covers all ten skills in each diagnostic, keeps evidence separate, and round-trips saves',()=>{
 let p=emptyProgress();
 for(let i=0;i<3;i++){p=complete(startSession(p,'standard',[],'mattercycles'));expect(new Set(p.sessions[i].questions.map(q=>q.skill)).size).toBe(10);}
 expect(new Set(p.sessions.flatMap(s=>s.questions.map(q=>q.id))).size).toBe(36);
 expect(readiness(assess(p,Date.now(),'mattercycles')).label).toBe('Ready');
 for(const u of units.filter(u=>u.id!=='mattercycles'))expect(assess(p,Date.now(),u.id).every(e=>e.total===0)).toBe(true);
 expect(importProgress(JSON.stringify(p))).toEqual(p);
 const t=startSession(emptyProgress(),'test',[],'mattercycles').active!.questions;expect(t).toHaveLength(20);for(const s of matterCycleSkills)expect(t.filter(q=>q.skill===s.id)).toHaveLength(2);
});
it('lets every matter cycle skill reach Mastered with sustained independent work',()=>{
 let p=emptyProgress();for(const s of matterCycleSkills)for(let i=0;i<3;i++)p=complete(startSession(p,'quick',[s.id],'mattercycles'));
 expect(assess(p,Date.now(),'mattercycles').every(e=>e.status==='Mastered')).toBe(true);
});
it('keeps the 4 reference photos out of the public repo and matches the private copy when present',()=>{expect(checkArchive('matter-cycles-2026-12-10','photos',4).manifest.count).toBe(4);});
it('has no second defensible answer or misleading text in reviewed items',()=>{
 const all=bank.map(q=>[q.text,q.hint,q.solution,...q.choices!].join(' '));
 expect(bank.find(q=>q.text.includes('things plants use to make sugar'))!.choices).not.toContain('Energy from sunlight');
 expect(bank.find(q=>q.text.includes('matter moving from one place to another'))!.choices).not.toContain('A ball being thrown');
 expect(all.filter(t=>t.includes('Decomposition Race'))).toHaveLength(0);
 expect(all.filter(t=>/cold, dry places like deserts/.test(t))).toHaveLength(0);
 expect(all.filter(t=>/decomposers such as [^.]*(, and|, |and )insects/i.test(t))).toHaveLength(0);
 expect(matterCyclesUnit.intel.find(c=>c.title==='Waste')!.text).toContain('most plastics');
});
