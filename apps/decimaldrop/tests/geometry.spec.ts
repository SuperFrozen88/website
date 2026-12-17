import { test,expect,type Page } from '@playwright/test';
const key='decimal-drop-progress-v1';
async function current(p:Page){return p.evaluate(key=>{const s=JSON.parse(localStorage.getItem(key)!).active;return s.questions[s.responses.length];},key);}
async function equip(p:Page){await p.getByRole('button',{name:'Math',exact:true}).click();await p.getByRole('button',{name:/Cube Canyon/i}).click();}
async function answer(p:Page,q:any,testMode=false){if(q.kind==='numeric')await p.getByLabel('Your answer',{exact:true}).fill(q.answer);else await p.getByRole('radio',{name:q.answer,exact:true}).check();await p.getByRole('button',{name:testMode?'Save answer & continue':'Check answer',exact:true}).click();}
test('geometry mobile diagnostic covers 12 skills, draws figures, and gives feedback',async({page:p})=>{
 await p.setViewportSize({width:390,height:844});await p.goto('./');await equip(p);
 await p.locator('.intel-grid summary').filter({hasText:'Quadrilateral family'}).click();await expect(p.getByText('exactly one pair of parallel sides',{exact:false}).first()).toBeVisible();
 await p.screenshot({path:'.qa/geometry-mobile-lobby.png',fullPage:true});expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
 await p.getByRole('button',{name:'Launch mission',exact:true}).click();const skills=new Set<string>();let figures=0;
 for(let i=0;i<12;i++){
  const q=await current(p);expect(q.skill).toMatch(/^geo-/);skills.add(q.skill);
  if(q.figure){figures++;const svg=p.locator('.question-panel .geo-figure svg').first();await expect(svg).toBeVisible();expect((await svg.boundingBox())!.width).toBeGreaterThan(100);if(q.figure.kind==='group')await expect(p.locator('.question-panel .geo-figure')).toHaveAttribute('aria-label',q.figure.alt);else await expect(svg).toHaveAttribute('aria-label',q.figure.alt);if(figures===1)await p.screenshot({path:'.qa/geometry-mobile-figure.png',fullPage:true});}
  if(!i)await p.getByRole('button',{name:'Get a hint',exact:true}).click();
  await answer(p,q);await expect(p.getByText(q.solution,{exact:true})).toBeVisible();expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
  await p.getByRole('button',{name:i===11?'Finish mission':'Next challenge',exact:true}).click();
 }
 expect(skills.size).toBe(12);expect(figures).toBeGreaterThan(3);
 await expect(p.locator('.debrief .geo-figure').first()).toBeAttached();
 await p.getByRole('button',{name:'View skill evidence',exact:true}).click();await expect(p.getByText('Classify quadrilaterals',{exact:false}).first()).toBeVisible();await p.screenshot({path:'.qa/geometry-parent.png',fullPage:true});
 await p.getByRole('button',{name:/Practice/}).first().click();expect((await current(p)).skill).toMatch(/^geo-/);
});
test('typed counts may include a unit word',async({page:p})=>{
 await p.goto('./');await equip(p);await p.getByRole('button',{name:'Launch mission',exact:true}).click();
 for(let i=0;i<12;i++){const q=await current(p);if(q.kind==='numeric'){await p.getByLabel('Your answer',{exact:true}).fill(q.answer+' units');await p.getByRole('button',{name:'Check answer',exact:true}).click();await expect(p.locator('.feedback.correct')).toBeVisible();return;}await answer(p,q);await p.getByRole('button',{name:'Next challenge',exact:true}).click();}
 throw new Error('No numeric geometry question appeared');
});
test('geometry practice test hides feedback until the debrief and hits all 17 skills',async({page:p})=>{await p.setViewportSize({width:390,height:844});await p.goto('./');await equip(p);await p.getByRole('button',{name:/Full island run Practice Test/}).click();await p.getByRole('button',{name:'Launch mission',exact:true}).click();await expect(p.getByRole('button',{name:'Get a hint',exact:true})).toHaveCount(0);const seen=new Set<string>();for(let i=0;i<20;i++){const q=await current(p);seen.add(q.skill);if(q.figure&&(q.skill==='geo-composite'||q.skill==='geo-quad-tree'||q.skill==='geo-formula'||q.skill==='geo-tri-both'||q.skill==='geo-compare-dims')){const svg=p.locator('.question-panel .geo-figure svg').first();await expect(svg).toBeVisible();expect((await svg.boundingBox())!.width).toBeGreaterThan(80);if(q.figure.kind==='group')await expect(p.locator('.question-panel .geo-figure')).toHaveAttribute('aria-label',q.figure.alt);else await expect(svg).toHaveAttribute('aria-label',q.figure.alt);expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);}await expect(p.getByText(q.solution,{exact:true})).toHaveCount(0);await answer(p,q,true);await expect(p.locator('.answer-right')).toHaveCount(0);}expect(seen.size).toBe(17);await expect(p.getByRole('heading',{name:'Victory Royale!',exact:true})).toBeVisible();});
