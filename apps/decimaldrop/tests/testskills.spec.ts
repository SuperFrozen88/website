import { test,expect,type Page } from '@playwright/test';
const key='decimal-drop-progress-v1';
async function current(p:Page){return p.evaluate(key=>{const s=JSON.parse(localStorage.getItem(key)!).active;return s.questions[s.responses.length];},key);}
async function equip(p:Page){await p.getByRole('button',{name:'Math',exact:true}).click();await p.getByRole('button',{name:/Test Smarts/i}).click();}
async function answer(p:Page,q:any){if(q.kind==='numeric')await p.getByLabel('Your answer',{exact:true}).fill(q.answer);else await p.getByRole('radio',{name:q.answer,exact:true}).check();await p.getByRole('button',{name:'Check answer',exact:true}).click();}

test('test smarts mobile diagnostic covers every skill and gives feedback',async({page:p})=>{
 await p.setViewportSize({width:390,height:844});await p.goto('./');await equip(p);
 await expect(p.getByText('Win the points you already know how to earn.')).toBeVisible();
 await p.screenshot({path:'.qa/testskills-mobile-lobby.png',fullPage:true});expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
 await p.getByRole('button',{name:'Launch mission',exact:true}).click();const skills=new Set<string>();
 for(let i=0;i<30;i++){
  const q=await current(p);expect(q.skill).toMatch(/^ts-/);skills.add(q.skill);
  await answer(p,q);await expect(p.locator('.feedback.correct')).toBeVisible();await expect(p.getByText(q.solution,{exact:true})).toBeVisible();
  expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
  const finish=p.getByRole('button',{name:'Finish mission',exact:true});
  if(await finish.isVisible()){await finish.click();break;}
  await p.getByRole('button',{name:'Next challenge',exact:true}).click();
 }
 expect(skills.size).toBe(9);
 await p.getByRole('button',{name:'View skill evidence',exact:true}).click();await expect(p.getByText('Explain with because',{exact:false}).first()).toBeVisible();
});

test('print center previews a practice test and an answer-free parent guide, and prints only the papers',async({page:p})=>{
 await p.goto('./');await equip(p);
 const center=p.locator('#print-center');await center.scrollIntoViewIfNeeded();
 const preview=center.locator('.print-preview');
 await expect(preview.locator('.student-test')).toHaveCount(1);await expect(preview.locator('.paper-problem')).toHaveCount(10);
 await expect(preview.locator('.parent-guide')).toHaveCount(1);await expect(preview.locator('.answer-key')).toHaveCount(0);
 await expect(preview.locator('.habit-chip').first()).toBeVisible();
 await p.screenshot({path:'.qa/testskills-print-center.png',fullPage:false});

 // The parent guide never shows an answer from the key.
 await center.getByRole('checkbox',{name:/Answer key/}).check();
 const answers=(await preview.locator('.answer-key .key-answer').allInnerTexts()).map(a=>a.trim()).filter(Boolean);
 expect(answers.length).toBeGreaterThan(10);
 const guide=await preview.locator('.parent-guide').innerText();
 // Decimals are the giveaway; whole numbers like problem numbers and point totals belong in the guide.
 const numbers=answers.flatMap(a=>a.match(/\d+\.\d+/g)||[]);
 expect(numbers.length).toBeGreaterThan(5);for(const n of numbers)expect(guide,`guide leaks ${n}`).not.toContain(n);
 await center.getByRole('checkbox',{name:/Answer key/}).uncheck();await expect(preview.locator('.answer-key')).toHaveCount(0);

 // A different version changes the numbers; the plain style drops the habit reminders.
 const first=await preview.locator('.student-test').innerText();
 const version=center.getByLabel('Version');await version.click();await version.press('Backspace');await expect(version).toHaveValue('');await version.pressSequentially('27');await expect(preview.locator('.student-test')).toContainText('Version 27');await version.fill('2');await expect(preview.locator('.student-test')).not.toHaveText(first);
 await center.getByLabel(/Like the real test/).check();await expect(preview.locator('.habit-chip')).toHaveCount(0);await expect(preview.locator('.paper-routine')).toHaveCount(0);

 await p.emulateMedia({media:'print'});
 await expect(p.locator('.print-root')).toBeVisible();await expect(p.locator('#print-center')).toBeHidden();
 await expect(p.locator('.print-root .paper')).toHaveCount(2);
 await p.pdf({path:'.qa/testskills-print.pdf',format:'Letter'}).catch(()=>{});
 await p.screenshot({path:'.qa/testskills-print.png',fullPage:true});
});

test('printing another unit still prints the page',async({page:p})=>{
 await p.goto('./');await p.getByRole('button',{name:'Math',exact:true}).click();await p.getByRole('button',{name:/Cube Canyon/i}).click();
 await p.emulateMedia({media:'print'});
 await expect(p.locator('#root')).toBeVisible();await expect(p.locator('.print-root')).toHaveCount(0);
});
