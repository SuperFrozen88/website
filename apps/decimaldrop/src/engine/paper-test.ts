import { addExact, divideExact, multiplyExact, normalizeExact } from './decimal';
import { bundle, cents, compatible, drivers, lunch, money, perPound, pieces, share, show, testSkills, withUnit } from './testskills';
// Printable practice tests in the style of the Go Math! chapter test, one per version number.
// The student copy has no answers. The parent guide scores visible habits only, so it needs no
// answers either: “makes sense” compares the child’s answer with the child’s own estimate.
// An answer key is a separate, optional page.
export type Habit='R'|'E'|'W'|'S'|'U'|'B'|'P'|'C';
export const HABITS:{id:Habit;name:string;look:string;kid:string;skill:string}[]=[
 {id:'R',name:'Read the question',look:'The question is underlined or circled, including words like “about” and “each”.',kid:'I underlined what the question asks.',skill:'ts-read'},
 {id:'E',name:'Estimate first',look:'An estimate is written near the problem.',kid:'Estimate:',skill:'ts-estimate'},
 {id:'W',name:'Show the work',look:'The steps are on the paper, not just an answer.',kid:'I showed my work.',skill:'ts-plan'},
 {id:'S',name:'Makes sense',look:'The answer is about the same size as the estimate on the paper. No estimate written: no point.',kid:'My answer is close to my estimate.',skill:'ts-sense'},
 {id:'U',name:'Unit or label',look:'The answer says what it measures: $, pounds, pieces, hours…',kid:'I labeled my answer.',skill:'ts-complete'},
 {id:'B',name:'Because + numbers',look:'The explanation says “because” (or gives a reason) and uses numbers.',kid:'I wrote “because” with numbers.',skill:'ts-because'},
 {id:'P',name:'Every part',look:'Every lettered part and every blank has an answer.',kid:'I answered every part.',skill:'ts-complete'},
 {id:'C',name:'Checked backward',look:'A check is written, such as quotient × divisor, or the answer put back into the story.',kid:'I checked it backward:',skill:'ts-check'},
];
export interface PaperPart {label?:string; prompt:string; line?:string; answer:string}
export interface PaperProblem {n:number; title:string; text:string; list?:string[]; table?:{head:[string,string];rows:string[]}; parts:PaperPart[]; habits:Habit[]; space:1|2|3}
const n0=(s:string)=>normalizeExact(s)!;
const div=(a:string|number,b:string|number)=>{const q=divideExact(String(a),String(b));if(q===null)throw new Error('Non-terminating');return n0(q);};
const mul=(a:string|number,b:string|number)=>n0(multiplyExact(String(a),String(b)));
const places=(s:string)=>n0(s).split('.')[1]?.length||0;
const shift=(s:string,p:number)=>mul(s,10**p);
const lower=(s:string)=>s[0].toLowerCase()+s.slice(1);
// A zero is needed when the dividend has fewer decimal places than the divisor, or when the
// division continues past the shifted dividend’s last digit.
export function needsZero(dividend:string,divisor:string){const p=places(divisor),D=shift(dividend,p),q=div(D,shift(divisor,p));return places(dividend)<p||places(q)>places(D);}

export function paperTest(version:number):PaperProblem[] {
 if(!Number.isSafeInteger(version)||version<1||version>999)throw new Error('Version must be a whole number from 1 to 999');
 const k=(version-1)*5;
 const problems:Omit<PaperProblem,'n'>[]=[];
 {const s=share(k+1,0),c=compatible(s.total,s.count);
  problems.push({title:'Estimate only (“about”)',text:`${s.setup} About ${lower(s.ctx.ask)}`,parts:[{prompt:'',line:s.ctx.money?'$':s.ctx.unit,answer:`About ${withUnit(c.estimate,s.ctx.unit,s.ctx.money)} (${c.dividend} ÷ ${s.count}). An exact answer of ${withUnit(s.each,s.ctx.unit,s.ctx.money)} is also correct but not needed.`}],habits:['R','E','U'],space:1});}
 {const s=share(k+2,0,1);
  problems.push({title:'Share smaller than one',text:`${s.setup} ${s.ctx.ask}`,parts:[{prompt:'',line:s.ctx.money?'$':s.ctx.unit,answer:withUnit(s.each,s.ctx.unit,s.ctx.money)}],habits:['R','E','W','S','U','C'],space:2});}
 {const p=pieces(k+3);
  problems.push({title:'Dividing by a decimal',text:`${p.setup} ${p.ctx.ask}`,parts:[{prompt:'',line:p.ctx.unit,answer:`${p.count} ${p.ctx.unit}`}],habits:['R','E','W','S','U','C'],space:2});}
 {const tenth=['0.3','0.7','0.9','0.6'][version%4],c1=11+(version*7)%8;const no={D:mul(tenth,c1),d:tenth};
  const hundredth=['0.02','0.04','0.06','0.05'][version%4],yes1={D:mul(hundredth,5*(2+version%7)),d:hundredth};
  const d3=['0.4','0.8','0.5','0.2'][version%4];let D3=div(11+(version*13)%80,10);if(places(div(D3,d3))===0)D3=n0(addExact(D3,'0.1'));
  const items=[no,yes1,{D:D3,d:d3}],order=[version%3,(version+1)%3,(version+2)%3].map(i=>items[i]);
  problems.push({title:'Write a zero in the dividend?',text:'For each division, circle Yes or No: must a zero be written in the dividend to find the quotient?',parts:order.map((x,i)=>({label:'abc'[i],prompt:`${x.D} ÷ ${x.d}`,line:'yes-no',answer:`${needsZero(x.D,x.d)?'Yes':'No'} (${shift(x.D,places(x.d))} ÷ ${shift(x.d,places(x.d))} = ${div(x.D,x.d)})`})),habits:['W','P'],space:1});}
 {const d=3+version%7,q=cents(12+(version*41)%87),D=mul(q,d);
  problems.push({title:'Divide',text:`Divide. ${d} ⟌ ${D}`,parts:[{prompt:'',line:'',answer:q}],habits:['E','W','S','C'],space:2});}
 {const ds=drivers(k+6),w=ds.reduce((a,b)=>Number(b.speed)>Number(a.speed)?b:a);
  problems.push({title:'Who is fastest? Explain',text:'Who drove the fastest?',list:ds.map(x=>`${x.name} drove ${show(x.miles)} miles in ${x.hours} hours.`),parts:[{label:'A',prompt:'Who drove the fastest?',line:'',answer:w.name},{label:'B',prompt:'Explain how you know.',answer:`${ds.map(x=>`${x.name} ${show(x.miles)} ÷ ${x.hours} = ${x.speed}`).join('; ')} miles per hour. ${w.name} has the greatest speed.`}],habits:['R','W','S','B','P'],space:3});}
 {const pound=perPound(k+7),lbs=n0(`${2+(version%6)}.5`),paid=mul(pound,lbs),far=version%3===0,E=far?String(Math.round(Number(lbs))*3):String(Math.round(Number(lbs))),name=['Ruby','Nia','Ben','Ivy'][version%4];
  problems.push({title:'Is the estimate reasonable? (Parts A–B)',text:`${name} buys tomatoes that cost ${money(pound)} per pound. ${name} pays ${money(paid)} for the tomatoes.`,parts:[{label:'A',prompt:`${name} estimates buying ${E} pounds of tomatoes. Is the estimate reasonable? Explain.`,answer:`${far?'No':'Yes'}: ${E} × ${money(pound)} = ${money(mul(E,pound))}, which is ${far?'far from':'close to'} ${money(paid)}.`},{label:'B',prompt:`How many pounds of tomatoes did ${name} actually buy? Show your work.`,line:'pounds',answer:`${lbs} pounds (${money(paid)} ÷ ${money(pound)})`}],habits:['R','B','W','U','P','C'],space:3});}
 {const b=bundle(k+8);
  problems.push({title:'Multi-step: set savings',text:`${b.story} ${b.ask} Show your work.`,parts:[{prompt:'',line:'$',answer:`${money(b.each)} ((${money(b.set)} + ${money(b.saved)}) ÷ ${b.count})`}],habits:['R','W','S','U','C'],space:3});}
 {const l=lunch(k+9);
  problems.push({title:'Multi-step: fill in the table',text:`${l.story} Fill in the table with the correct prices.`,table:{head:['Item','Cost'],rows:['Cost of each sandwich','Cost of each drink','Sales tax']},parts:[{label:'Sandwich',prompt:'',answer:money(l.priceA)},{label:'Drink',prompt:'',answer:`${money(l.priceB)} ((${money(l.total)} − ${money(l.tax)} − ${l.a} × ${money(l.priceA)}) ÷ ${l.b})`},{label:'Tax',prompt:'',answer:money(l.tax)}],habits:['R','W','P','C'],space:3});}
 {const N=[100,50,40,20][version%4],Y=mul(N,cents(105+(version*29)%300)),M=N/10,ctx=([['feet of yarn','bracelets','bracelet','feet'],['cups of flour','muffins','muffin','cups'],['meters of wire','lights','light','meters']] as const)[version%3];
  problems.push({title:'How would it change? (Parts A–C)',text:`Jonah has ${show(Y)} ${ctx[0]} to make ${N} ${ctx[1]}. He uses the same amount for each ${ctx[2]}.`,parts:[{label:'A',prompt:`Write an expression to find the amount for one ${ctx[2]}.`,answer:`${show(Y)} ÷ ${N}`},{label:'B',prompt:`How much does Jonah use for one ${ctx[2]}?`,line:ctx[3],answer:`${show(div(Y,N))} ${ctx[3]}`},{label:'C',prompt:`Suppose the total stays the same, but Jonah makes only ${M} ${ctx[1]}. How would the amount for each ${ctx[2]} change? Explain.`,answer:`It would be 10 times as much: ${show(Y)} ÷ ${M} = ${show(div(Y,M))} ${ctx[3]} instead of ${show(div(Y,N))}.`}],habits:['U','B','P'],space:3});}
 return problems.map((p,i)=>({...p,n:i+1}));
}
export const maxPoints=(ps:PaperProblem[])=>ps.reduce((n,p)=>n+p.habits.length,0);
export const practiceFor=(h:Habit)=>testSkills.find(s=>s.id===HABITS.find(x=>x.id===h)!.skill)!;
