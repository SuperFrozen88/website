import type { Question, Skill } from './types';
import type { Unit } from './units';
import { addExact, divideExact, multiplyExact, normalizeExact } from './decimal';
// Test-taking techniques for the Go Math! Grade 5 Chapter 5 (dividing decimals) test formats:
// read what is asked, estimate and sense-check, plan multi-step stories, explain with a reason,
// and move the decimal point in both numbers when the divisor is a decimal.
// Answers are computed with exact base-ten helpers; estimates may round. Questions are original.
const definitions=[
 ['read','Before you solve','Read the question','Name what the question asks for, whether it wants an estimate or an exact answer, and what each number means.'],
 ['estimate','Before you solve','Estimate first','Round to compatible numbers and decide how big the answer must be before you divide.'],
 ['plan','Before you solve','Plan multi-step problems','Put the steps in order and say what each step finds before calculating.'],
 ['decimals','Concept tune-up','Dividing by a decimal','Multiply the divisor AND the dividend by the same power of 10; write zeros in the dividend when you need them.'],
 ['sense','After you solve','Does it make sense?','Compare the exact answer with an estimate. A $5 plant from a tray of 16 that cost $8 is a red flag.'],
 ['mistake','After you solve','Find the mistake','Look for a misplaced decimal point, a skipped zero, an unmoved dividend, or an answer to a different question.'],
 ['check','After you solve','Check it backward','Multiply the quotient by the divisor, or put the answer back into the story.'],
 ['because','Show your thinking','Explain with because','State the claim, then give number evidence: “Yes, because 4 × $0.74 = $2.96, which is close to $2.59.”'],
 ['complete','Show your thinking','Answer every part','Give the number, the unit, the reason, and every lettered part.'],
] as const;
export const testSkills:Skill[]=definitions.map(([id,group,name,nextStep])=>({unit:'testskills',id:`ts-${id}`,group,name,nextStep}));

// ---------- exact helpers ----------
const at=<T,>(list:readonly T[],i:number):T=>list[((i%list.length)+list.length)%list.length];
// Seeds map to k in 0…SEED_CYCLE−1; stepping k by a whole cycle never lands on another seed’s k.
const SEED_CYCLE=997;
export const n0=(s:string)=>normalizeExact(s)!;
const mul=(a:string|number,b:string|number)=>multiplyExact(String(a),String(b));
const div=(a:string|number,b:string|number)=>{const q=divideExact(String(a),String(b));if(q===null)throw new Error(`${a} ÷ ${b} does not terminate`);return q;};
const add=(a:string|number,b:string|number)=>addExact(String(a),String(b));
const sub=(a:string|number,b:string|number)=>addExact(String(a),String(b),-1);
export const places=(s:string)=>n0(s).split('.')[1]?.length||0;
export const cents=(c:number)=>n0(`${Math.floor(c/100)}.${String(c%100).padStart(2,'0')}`);
export const money=(s:string)=>{const v=n0(s);if(places(v)>2)throw new Error(`Not money: ${s}`);const [w,f='']=v.split('.');return `$${w}.${(f+'00').slice(0,2)}`;};
const commas=(s:string)=>{const [w,f]=s.split('.');return w.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(f?'.'+f:'');};
export const show=(s:string,isMoney=false)=>isMoney?commas(money(s)):commas(n0(s));
export const withUnit=(s:string,unit:string,isMoney=false)=>isMoney?show(s,true):`${show(s)} ${unit}`;
const timesTen=(s:string,power:number)=>power>=0?mul(s,10**power):div(s,10**-power);
// A zero is needed when the dividend has fewer decimal places than the divisor (2.4 ÷ 0.03), or
// when the division keeps going past the shifted dividend’s digits (4.5 ÷ 0.6 = 45.0 ÷ 6 = 7.5).
export function needsZero(dividend:string,divisor:string){const p=places(divisor),D=n0(timesTen(dividend,p)),q=n0(div(D,n0(timesTen(divisor,p))));return places(dividend)<p||places(q)>places(D);}
const SIZE=['less than 1','between 1 and 10','between 10 and 100','more than 100'];
const sizeOf=(s:string)=>{const v=Number(s);return v<1?0:v<10?1:v<100?2:3;};
const sizeLabel=(i:number,unit:string,isMoney:boolean)=>isMoney?['less than $1','between $1 and $10','between $10 and $100','more than $100'][i]:`${SIZE[i]} ${i===0?unit.replace(/s$/,''):unit}`;
// One tenth of a money amount can fall below a cent; use ten times instead so it stays real money.
const tenthOr=(s:string,isMoney:boolean)=>isMoney&&places(div(s,10))>2?mul(s,10):div(s,10);
export const lower=(s:string)=>s[0].toLowerCase()+s.slice(1);

// ---------- story contexts ----------
// A total shared equally: total ÷ count = each.
export interface Share {money:boolean; setup:(total:string,count:number)=>string; ask:string; unit:string; one:string}
export const SHARES:Share[]=[
 {money:true,setup:(t,n)=>`Dara bought a tray of ${n} plants for ${t}.`,ask:'How much did each plant cost?',unit:'dollars',one:'plant'},
 {money:false,setup:(t,n)=>`Kai shares ${t} pounds of dried fruit equally among ${n} bags.`,ask:'How much fruit goes in each bag?',unit:'pounds',one:'bag'},
 {money:false,setup:(t,n)=>`Mia cuts a ribbon that is ${t} meters long into ${n} equal pieces.`,ask:'How long is each piece?',unit:'meters',one:'piece'},
 {money:false,setup:(t,n)=>`A cooler holds ${t} liters of lemonade, poured equally into ${n} cups.`,ask:'How much lemonade goes in each cup?',unit:'liters',one:'cup'},
 {money:true,setup:(t,n)=>`A box of ${n} markers costs ${t}.`,ask:'How much does each marker cost?',unit:'dollars',one:'marker'},
 {money:false,setup:(t,n)=>`Ava ran ${t} miles in ${n} laps of equal length.`,ask:'How far was each lap?',unit:'miles',one:'lap'},
];
const BIG_SHARES:Share[]=[
 {money:true,setup:(t,n)=>`A team bought ${n} jerseys for ${t}.`,ask:'How much did each jersey cost?',unit:'dollars',one:'jersey'},
 {money:false,setup:(t,n)=>`A family drove ${t} miles in ${n} days, the same distance each day.`,ask:'How far did they drive each day?',unit:'miles',one:'day'},
 {money:false,setup:(t,n)=>`${t} kilograms of sand are split evenly among ${n} trucks.`,ask:'How much sand does each truck carry?',unit:'kilograms',one:'truck'},
];
// Size 0: each share under 1. Size 1: between 1 and 10. Size 2: between 10 and 100.
export function share(k:number,size:0|1|2,offset=0){
 const count=size===2?at([4,5,6,8],k+offset):at([6,7,8,9,12,15,16,18,24,4,5],k*3+offset);
 const eachCents=size===0?25+(k*37+offset*11)%74:size===1?105+(k*173+offset*29)%880:1050+(k*1931+offset*113)%8800;
 const ctx=size===2?at(BIG_SHARES,k+offset):at(SHARES,k+offset);
 const each=cents(eachCents),total=mul(each,count);
 return {ctx,count,each,total,totalText:show(total,ctx.money),setup:ctx.setup(show(total,ctx.money),count)};
}
// Equal pieces of a decimal size: total ÷ piece = whole number of pieces.
export interface Pieces {setup:(total:string,piece:string)=>string; ask:string; unit:string; per:string}
export const PIECES:Pieces[]=[
 {setup:(t,p)=>`Carly has ${t} yards of yarn. She cuts it into pieces that are each ${p} yard long.`,ask:'How many pieces can she cut?',unit:'pieces',per:'yard'},
 {setup:(t,p)=>`A tank holds ${t} liters of water. Each bottle holds ${p} liter.`,ask:'How many bottles can be filled?',unit:'bottles',per:'liter'},
 {setup:(t,p)=>`Leo has ${t} pounds of trail mix. He packs it into bags that hold ${p} pound each.`,ask:'How many bags can he fill?',unit:'bags',per:'pound'},
 {setup:(t,p)=>`A path is ${t} kilometers long. A marker stands every ${p} kilometer.`,ask:'How many equal sections does the path have?',unit:'sections',per:'kilometer'},
];
const PIECE_SIZES=['0.3','0.4','0.6','0.02','0.8','0.05','0.2','0.06','0.7','0.04'];
export function pieces(k:number,offset=0){
 const ctx=at(PIECES,k+offset),piece=at(PIECE_SIZES,k*3+offset),count=6+(k*7+offset*5)%43;
 const total=mul(piece,count);
 return {ctx,piece,count:String(count),total,setup:ctx.setup(show(total),piece)};
}
// Drivers for “who drove the fastest?”. Speeds are in tenths so each distance has one decimal place
// at most. The driver with the most hours also drives the farthest but is never the fastest.
const NAMES=['Trevor','Maggie','Ada','Juanita','Omar','Lena','Priya','Sam','Rosa','Theo'];
export function drivers(k:number){
 const hours=[4,5,6,8],speedTenths=[0,1,2,3].map(i=>480+((k*7+i*13)%60)+i);
 const winner=(k%3);speedTenths[winner]=Math.max(...speedTenths)+15+(k%9);
 if(speedTenths[3]>=speedTenths[winner])speedTenths[3]=speedTenths[winner]-20;
 return [0,1,2,3].map(i=>{const speed=n0(div(speedTenths[i],10)),h=hours[i];return {name:at(NAMES,k+i*3),hours:h,speed,miles:mul(speed,h)};});
}
// A set costs less than buying the items one at a time: each = (set + savings) ÷ count.
export function bundle(k:number){
 const count=at([3,4,5],k),eachCents=650+(k*389)%1400,savedPer=80+(k*53)%170;
 const each=cents(eachCents),saved=cents(savedPer*count),set=sub(mul(each,count),saved);
 const item=at(['books in a boxed set','board games in a bundle','paint kits in a pack','puzzles in a box set'],k),one=at(['book','game','kit','puzzle'],k);
 return {count,each,saved,set,item,one,story:`Imani buys ${count} ${item} for ${money(set)}. She saves ${money(saved)} by buying the set instead of buying each ${one} separately. Each ${one} costs the same amount.`,ask:`How much does each ${one} cost when bought separately?`};
}
// Lunch order: total includes tax; known item price; find the unknown item price.
export function lunch(k:number){
 const a=at([2,3,2,4],k),b=at([3,2,4,3],k),aCents=425+(k*61)%300,bCents=95+(k*47)%160,taxCents=48+(k*17)%90;
 const priceA=cents(aCents),priceB=cents(bCents),tax=cents(taxCents),total=add(add(mul(priceA,a),mul(priceB,b)),tax);
 return {a,b,priceA,priceB,tax,total,story:`Mateo spent ${money(total)}, including ${money(tax)} sales tax, on ${a} sandwiches and ${b} drinks. Each sandwich cost ${money(priceA)}. Each drink cost the same amount.`,ask:'How much did each drink cost?'};
}
// Rounds to the nearest whole for an estimate shown in explanations.
const nearestWhole=(s:string)=>String(Math.round(Number(s)));
// Compatible-number estimate of total ÷ count: round the share to one nonzero digit, so
// 6.12 ÷ 12 becomes 6 ÷ 12 = 0.5 and 3.78 ÷ 7 becomes 3.5 ÷ 7 = 0.5.
export function compatible(total:string,count:number){
 const v=Number(total)/count,mag=10**Math.floor(Math.log10(v)),digit=Math.round(v/mag);
 const estimate=n0(mag>=1?String(digit*mag):div(digit,Math.round(1/mag)));
 return {dividend:n0(mul(estimate,count)),estimate};
}
// Even cents, so a price times a half pound is still whole cents.
export const perPound=(k:number)=>cents(2*(21+(k*11)%25));

type Built={text:string;answer:string;choices?:string[];solution:string;hint:string;format:string;difficulty:1|2|3|4|5};
const HINTS:Record<string,string>={
 'ts-read':'Read it twice. Underline the question, circle words like “about” and “each”, and say what each number belongs to.',
 'ts-estimate':'Round to friendly numbers first. How many digits should the answer have before the decimal point?',
 'ts-plan':'Ask what each number means. What do you have to find first before you can answer the question?',
 'ts-decimals':'Move the divisor’s decimal point to make it a whole number, then move the dividend’s the same number of places.',
 'ts-sense':'Estimate first, then compare. Is the answer about the same size as the estimate?',
 'ts-mistake':'Redo the problem with an estimate. Where does the student’s answer stop matching?',
 'ts-check':'Division and multiplication undo each other. Put the answer back into the story.',
 'ts-because':'Full credit needs a claim AND number evidence after “because”.',
 'ts-complete':'Reread every part. Does the answer have a number, a unit, and a reason where asked?',
};

function build(skill:string,v:number,k:number):Built {
 const hint=HINTS[skill];
 switch(skill){
 case 'ts-read': {
  if(v===0){
   const b=bundle(k),d=drivers(k),s=share(k,0);
   const options=[
    {text:`${b.story} ${b.ask}`,answer:`The price of one ${b.one} bought by itself`,wrong:[`The price of the whole set`,`How much Imani saves`,`The price of one ${b.one} inside the set`]},
    {text:`${d.map(x=>`${x.name} drove ${show(x.miles)} miles in ${x.hours} hours`).join('; ')}. Who drove the fastest?`,answer:'The driver with the most miles in each hour',wrong:['The driver who drove the most miles','The driver who drove the most hours','The driver who drove the fewest hours']},
    {text:`${s.setup} ${s.ctx.ask}`,answer:`The ${s.ctx.money?'cost':'amount'} for one ${s.ctx.one}`,wrong:[`The ${s.ctx.money?'cost':'amount'} for all of them`,`The number of ${s.ctx.one}s`,'How much is left over']},
   ];
   const o=at(options,k);
   return {text:`${o.text} What is the question asking you to find?`,answer:o.answer,choices:[o.answer,...o.wrong],solution:`Read the last sentence twice and name the quantity. It asks for: ${lower(o.answer)}. Underline those words before you calculate.`,hint,format:'what-is-asked',difficulty:2};
  }
  if(v===1){
   const s=share(k,0),about=k%2===0;
   const ask=about?`About ${lower(s.ctx.ask)}`:`${s.ctx.ask.replace(/\?$/,'')}? Show your work.`;
   const estimate='An estimate is enough: the question says “about”',exact='An exact answer: nothing says “about” or “estimate”';
   return {text:`${s.setup} ${ask} Does this question want an estimate or an exact answer?`,answer:about?estimate:exact,choices:[estimate,exact,'An estimate is enough: every money or measurement question is an estimate','An exact answer: estimates never earn points'],solution:about?'The word “about” means an estimate is the answer. A long exact division wastes time and adds chances for a decimal mistake.':'Nothing asks for an estimate, so give the exact answer. Still estimate first, so you can check that the exact answer makes sense.',hint,format:'estimate-or-exact',difficulty:2};
  }
  if(v===2){
   const price=cents(18+(k*7)%30),oz=3+(k%6),spent=mul(price,oz),extra=cents(85+(k*13)%60),extraName=at(['Each pen costs','A notebook costs','Each eraser costs'],k);
   const extraLine=`${extraName} ${money(extra)}`;
   const facts=[`She spends ${money(spent)} on trail mix`,`Trail mix costs ${money(price)} per ounce`,extraLine];
   return {text:`Ms. Okafor buys trail mix that costs ${money(price)} per ounce. ${extraName} ${money(extra)}. She spends ${money(spent)} on trail mix. How many ounces of trail mix does she buy? Which fact do you NOT need?`,answer:extraLine,choices:[...facts,'You need every fact'],solution:`Only the trail mix facts matter: ${money(spent)} ÷ ${money(price)} = ${oz} ounces. “${extraLine}” is extra information; cross it out.`,hint,format:'extra-information',difficulty:2};
  }
  const b=bundle(k),half=cents(289+(k*61)%300),tax=cents(80+(k*23)%120),pound=perPound(k);
  const options=[
   {text:`A flower shop sign shows prices for one-half dozen flowers. Roses: ${money(half)}. What does ${money(half)} buy?`,answer:'6 roses',wrong:['1 rose','12 roses','A half of one rose']},
   {text:`${b.story} What does ${money(b.saved)} stand for?`,answer:`The amount saved on the whole set of ${b.count}`,wrong:[`The amount saved on each ${b.one}`,`The price of one ${b.one}`,'The sales tax']},
   {text:`Maria paid ${money(add(mul(cents(500),3),tax))} in all, including ${money(tax)} sales tax, for 3 shirts. What does ${money(tax)} stand for?`,answer:'Tax added on top of the shirt prices',wrong:['The price of one shirt','The price of all 3 shirts before tax','The change she got back']},
   {text:`Ruby buys tomatoes that cost ${money(pound)} per pound. What does ${money(pound)} stand for?`,answer:'The cost of 1 pound',wrong:['The cost of all the tomatoes','The number of pounds','The cost of 1 tomato']},
  ];
  const o=at(options,k);
  return {text:o.text,answer:o.answer,choices:[o.answer,...o.wrong],solution:`Say what each number belongs to before you use it. ${o.text.split('. ').slice(-1)[0].replace(/\?$/,'')}: ${lower(o.answer)}.`,hint,format:'what-it-means',difficulty:3};
 }
 case 'ts-estimate': {
  if(v===0){
   const size=(k%3) as 0|1|2;
   // Skip shares whose estimate rounds across a size boundary (9.55 estimated as 10), stepping a
   // whole seed cycle so the replacement is not another seed’s question.
   let kk=k,s=share(kk,size),c=compatible(s.total,s.count);
   while(sizeOf(c.estimate)!==sizeOf(s.each)){kk+=SEED_CYCLE;if(kk>k+100*SEED_CYCLE)throw new Error(`No size-first share for k=${k}`);s=share(kk,size);c=compatible(s.total,s.count);}
   const i=sizeOf(s.each);
   const labels=[0,1,2,3].map(j=>sizeLabel(j,s.ctx.unit,s.ctx.money));
   return {text:`${s.setup} ${s.ctx.ask} Before you divide, how big must the answer be?`,answer:labels[i],choices:labels,solution:`Use compatible numbers: ${c.dividend} ÷ ${s.count} = ${show(c.estimate)}, so the answer is ${labels[i]}. (Exact: ${withUnit(s.each,s.ctx.unit,s.ctx.money)}.)`,hint,format:'size-first',difficulty:2};
  }
  if(v===1){
   const p=pieces(k),i=sizeOf(p.count),labels=[0,1,2,3].map(j=>sizeLabel(j,p.ctx.unit,false));
   return {text:`${p.setup} ${p.ctx.ask} Before you divide, about how many will there be?`,answer:labels[i],choices:labels,solution:`Each piece is less than 1 ${p.ctx.per}, so there are MORE pieces than ${p.ctx.per}s. ${show(p.total)} ÷ ${p.piece} = ${p.count} ${p.ctx.unit}: ${labels[i]}.`,hint,format:'pieces-size',difficulty:3};
  }
  if(v===2){
   const size=(k%2) as 0|1,s=share(k,size,1),digits=s.each.replace('.','').replace(/^0+/,'');
   const options=[div(s.each,10),s.each,mul(s.each,10),mul(s.each,100)].map(n0);
   return {text:`${s.setup} ${s.ctx.ask} A student divided ${s.totalText} by ${s.count} and got the digits ${digits.split('').join(' ')}, but lost the decimal point. Use an estimate to choose the answer.`,answer:n0(s.each),choices:options,solution:`${s.totalText} ÷ ${s.count}: ${Number(s.total)<s.count?`${s.totalText} is less than ${s.count}, so each share is less than 1.`:`the share is between 1 and 10.`} The answer is ${withUnit(s.each,s.ctx.unit,s.ctx.money)}.`,hint,format:'place-the-point',difficulty:3};
  }
  const count=at([3,4,6,7,8,9],k),whole=count*(3+(k%7))+at([1,-1,2,-2],k),D=n0(`${whole}.${1+(k%9)}`),near=Math.round(Number(D)/count)*count,c={dividend:String(near),estimate:div(near,count)};
  const right=`${c.dividend} ÷ ${count} = ${show(c.estimate)}`;
  const choices=[right,`${n0(mul(c.dividend,10))} ÷ ${count} = ${show(mul(c.estimate,10))}`,`${c.dividend} ÷ ${count*10} = ${show(div(c.estimate,10))}`,`${n0(add(c.dividend,count))} ÷ ${count} = ${show(add(c.estimate,1))}`];
  return {text:`Wren rode ${D} miles in ${count} hours, the same distance each hour. Which compatible-number estimate of the distance in one hour is closest?`,answer:right,choices,solution:`${c.dividend} is close to ${D} and divides evenly by ${count}, so ${right} miles is the best estimate. The others ignore the decimal point, change the divisor, or round too far.`,hint,format:'compatible-numbers',difficulty:2};
 }
 case 'ts-plan': {
  if(v===0){
   const b=bundle(k),right=`Add ${money(b.set)} + ${money(b.saved)}, then divide by ${b.count}`;
   return {text:`${b.story} ${b.ask} Which plan works?`,answer:right,choices:[right,`Divide ${money(b.set)} by ${b.count}, then add ${money(b.saved)}`,`Subtract ${money(b.saved)} from ${money(b.set)}, then divide by ${b.count}`,`Divide ${money(b.set)} by ${b.count}`],solution:`The ${money(b.saved)} is saved on the whole set, so buying separately costs ${money(b.set)} + ${money(b.saved)} = ${money(add(b.set,b.saved))} for all ${b.count}. Divide by ${b.count}: ${money(b.each)} each. Check: ${b.count} × ${money(b.each)} = ${money(mul(b.each,b.count))}.`,hint,format:'set-savings',difficulty:4};
  }
  if(v===1){
   const l=lunch(k),right=`Subtract ${money(l.tax)} and the cost of ${l.a} sandwiches from ${money(l.total)}, then divide by ${l.b}`;
   return {text:`${l.story} ${l.ask} Which plan works?`,answer:right,choices:[right,`Subtract ${money(l.tax)} from ${money(l.total)}, then divide by ${l.b}`,`Divide ${money(l.total)} by ${l.a+l.b}`,`Add ${money(l.tax)} to ${money(l.total)}, then divide by ${l.b}`],solution:`Take away everything that is not drinks: ${money(l.total)} − ${money(l.tax)} − ${l.a} × ${money(l.priceA)} = ${money(mul(l.priceB,l.b))}. Then ${money(mul(l.priceB,l.b))} ÷ ${l.b} = ${money(l.priceB)} per drink.`,hint,format:'take-away-then-share',difficulty:4};
  }
  if(v===2){
   const d=drivers(k),w=d.reduce((a,b)=>Number(b.speed)>Number(a.speed)?b:a),right='Divide each distance by its hours, then compare the speeds';
   return {text:`${d.map(x=>`${x.name} drove ${show(x.miles)} miles in ${x.hours} hours`).join('; ')}. Who drove the fastest? Which plan works?`,answer:right,choices:[right,'Pick the driver with the most miles','Pick the driver with the fewest hours','Multiply each distance by its hours, then compare'],solution:`Fastest means the most miles in each hour. ${d.map(x=>`${x.name}: ${show(x.miles)} ÷ ${x.hours} = ${x.speed}`).join('; ')}. ${w.name} is fastest at ${w.speed} miles per hour.`,hint,format:'compare-rates',difficulty:3};
  }
  const n=at([3,4,5,6],k),price=cents(135+(k*77)%600),paid=at(['20','50','40','30'],k),cost=mul(price,n);
  const bill=Number(cost)<Number(paid)?paid:String(Math.ceil(Number(cost)/10)*10+10),right=`Multiply ${n} × ${money(price)}, then subtract from ${money(bill)}`;
  return {text:`Kim buys ${n} packs of cards for ${money(price)} each. She pays with ${money(bill)}. How much change does she get? Which plan works?`,answer:right,choices:[right,`Subtract ${money(price)} from ${money(bill)}`,`Divide ${money(bill)} by ${n}`,`Add ${n} × ${money(price)} to ${money(bill)}`],solution:`First find the cost of all ${n} packs: ${n} × ${money(price)} = ${money(cost)}. Then subtract: ${money(bill)} − ${money(cost)} = ${money(sub(bill,cost))} change.`,hint,format:'cost-then-change',difficulty:3};
 }
 case 'ts-decimals': {
  const p=pieces(k,v),shift=places(p.piece),D=p.total,dWhole=n0(timesTen(p.piece,shift)),Dshift=n0(timesTen(D,shift));
  const why=`Multiply both by ${10**shift}: ${D} ÷ ${p.piece} becomes ${Dshift} ÷ ${dWhole}${places(D)<shift?` (write ${shift-places(D)===1?'a zero':'zeros'} in the dividend)`:''}. Then ${Dshift} ÷ ${dWhole} = ${p.count}.`;
  if(v===0)return {text:`To find ${D} ÷ ${p.piece}, make the divisor a whole number: ${D} ÷ ${p.piece} = ___ ÷ ${dWhole}. What number goes in the blank?`,answer:Dshift,solution:why,hint,format:'new-dividend',difficulty:3};
  if(v===1)return {text:`${p.setup} ${p.ctx.ask}`,answer:p.count,solution:why,hint,format:'story-quotient',difficulty:3};
  if(v===2){
   let pd=D,pdv=p.piece;
   if(k%3===2){pdv=at(['0.4','0.8','0.5','0.2'],k);pd=n0(div(11+(k*7)%80,10));if(places(div(pd,pdv))===0)pd=n0(add(pd,'0.1'));}
   const sh=places(pdv),ds=n0(timesTen(pdv,sh)),Ds=n0(timesTen(pd,sh)),q=n0(div(Ds,ds)),needs=needsZero(pd,pdv);
   const choices=['Yes: you must write a zero in the dividend','No: the digits already there are enough','Yes: every decimal division needs a zero','No: only the divisor’s decimal point moves'];
   return {text:`Do you need to write a zero in the dividend to find ${pd} ÷ ${pdv}?`,answer:choices[needs?0:1],choices,solution:`Move both decimal points ${sh} place${sh>1?'s':''}: ${pd} ÷ ${pdv} = ${Ds} ÷ ${ds} = ${q}. ${places(pd)<sh?`${pd} has only ${places(pd)} decimal place${places(pd)===1?'':'s'}, so you write a zero to move its decimal point.`:places(q)>places(Ds)?`The division keeps going past ${Ds}, so you write zeros after its decimal point.`:'The digits already there are enough, so no zero is needed.'}`,hint,format:'need-a-zero',difficulty:3};
  }
  const right=`${Dshift} ÷ ${dWhole}`;
  return {text:`Which division has the same quotient as ${D} ÷ ${p.piece}?`,answer:right,choices:[right,`${D} ÷ ${dWhole}`,`${n0(timesTen(D,shift+1))} ÷ ${dWhole}`,`${Dshift} ÷ ${p.piece}`],solution:`Multiplying the divisor and the dividend by the same power of 10 keeps the quotient the same. ${why} Moving only the divisor gives an answer ${10**shift} times too small.`,hint,format:'same-quotient',difficulty:2};
 }
 case 'ts-sense': {
  const verdict=(student:string,exact:string)=>Number(student)===Number(exact)?0:Number(student)>Number(exact)?1:2;
  const labels=['It makes sense','Too big: about 10 times too large','Too small: about 10 times too small','You can’t tell without dividing exactly'];
  if(v===0||v===1){
   const s=v===0?share(k,(k%2) as 0|1):null,p=v===1?pieces(k):null;
   const exact=s?s.each:p!.count,unit=s?s.ctx.unit:p!.ctx.unit,isMoney=!!s?.ctx.money;
   const student=n0(at([exact,mul(exact,10),tenthOr(exact,isMoney)],k));
   const setup=s?`${s.setup} ${s.ctx.ask}`:`${p!.setup} ${p!.ctx.ask}`;
   const rule=s?(Number(s.total)<s.count?`${s.totalText} shared ${s.count} ways must be less than 1 each.`:`${s.totalText} ÷ ${s.count} is about ${show(compatible(s.total,s.count).estimate)}.`):`Each piece is less than 1 ${p!.ctx.per}, so there must be more ${p!.ctx.unit} than ${show(p!.total)}.`;
   const answer=labels[verdict(student,exact)];
   return {text:`${setup} A student answered ${withUnit(student,unit,isMoney)}. Does that make sense?`,answer,choices:labels,solution:`${rule} The exact answer is ${withUnit(exact,unit,isMoney)}, so the student’s answer: ${lower(answer)}.`,hint,format:v===0?'share-sense':'pieces-sense',difficulty:3};
  }
  if(v===2){
   const d=drivers(k),bad=(k+1)%4,claimed=d.map((x,i)=>i===bad?n0(mul(x.speed,10)):x.speed);
   const choices=d.map((x,i)=>`${x.name}: ${claimed[i]} miles per hour`);
   return {text:`A student found these speeds: ${d.map((x,i)=>`${x.name} drove ${show(x.miles)} miles in ${x.hours} hours (${claimed[i]} mph)`).join('; ')}. Which speed can’t be right?`,answer:choices[bad],choices,solution:`${d[bad].name} drove ${show(d[bad].miles)} miles in ${d[bad].hours} hours. That is about ${Math.round(Number(d[bad].miles)/d[bad].hours)} miles each hour, not ${claimed[bad]}. A dropped decimal point made it 10 times too big: ${show(d[bad].miles)} ÷ ${d[bad].hours} = ${d[bad].speed}.`,hint,format:'impossible-rate',difficulty:3};
  }
  const s=share(k,0,2),estimate=cents(Math.max(10,Math.round(Number(s.each)*10)*10)),student=n0(at([s.each,mul(s.each,10),tenthOr(s.each,s.ctx.money)],k+1));
  const choices=['Keep it: it is close to the estimate','Recheck: it is about 10 times the estimate','Recheck: it is about one tenth of the estimate','Keep it: exact answers never match estimates'];
  const answer=choices[verdict(student,s.each)];
  return {text:`${s.setup} ${s.ctx.ask} You estimated about ${withUnit(estimate,s.ctx.unit,s.ctx.money)}. Your exact answer is ${withUnit(student,s.ctx.unit,s.ctx.money)}. What should you do?`,answer,choices,solution:`Compare the exact answer with the estimate. ${withUnit(student,s.ctx.unit,s.ctx.money)} against about ${withUnit(estimate,s.ctx.unit,s.ctx.money)}: ${lower(answer)}. The exact answer is ${withUnit(s.each,s.ctx.unit,s.ctx.money)}.`,hint,format:'estimate-vs-exact',difficulty:2};
 }
 case 'ts-mistake': {
  const types=['decimal','divisor','zero','question'] as const;
  const labels={decimal:'The division was set up right, but the answer’s decimal point is in the wrong place',divisor:'Only the divisor’s decimal point moved; the dividend’s should have moved too',zero:'A zero was skipped in the quotient',question:'It answers a different question than the one asked'};
  const type=v===3?at(types,k):at(types,k+v);
  let story='',work='',wrong='',right='',unit='',isMoney=false,fix='';
  if(type==='decimal'){const s=share(k,0,v);story=`${s.setup} ${s.ctx.ask}`;right=s.each;wrong=n0(mul(s.each,10));unit=s.ctx.unit;isMoney=s.ctx.money;work=`${s.totalText} ÷ ${s.count} = ${withUnit(wrong,unit,isMoney)}`;fix=`${s.totalText} is less than ${s.count}, so each share is less than 1: ${withUnit(right,unit,isMoney)}. Place the decimal point in the quotient right above the one in the dividend.`;}
  if(type==='divisor'){const p=pieces(k,v);story=`${p.setup} ${p.ctx.ask}`;right=p.count;const sh=places(p.piece);wrong=n0(div(p.count,10**sh));unit=p.ctx.unit;work=`${show(p.total)} ÷ ${p.piece} → ${show(p.total)} ÷ ${n0(timesTen(p.piece,sh))} = ${wrong} ${unit}`;fix=`Move BOTH decimal points ${sh} place${sh>1?'s':''}: ${n0(timesTen(p.total,sh))} ÷ ${n0(timesTen(p.piece,sh))} = ${right} ${unit}.`;}
  if(type==='zero'){const count=at([4,6,8,5,3],k+v),tens=2+(k%8),tenths=1+((k*3+v)%9),q=n0(`${tens}0.${tenths}`),total=mul(q,count);story=`A bus drove ${show(total)} miles in ${count} hours at the same speed. How far did it go each hour?`;right=q;wrong=n0(`${tens}.${tenths}`);unit='miles';work=`${show(total)} ÷ ${count} = ${wrong} miles`;fix=`When ${count} does not go into a digit, write 0 in the quotient: ${show(total)} ÷ ${count} = ${right} miles. Check: ${right} × ${count} = ${show(total)}.`;}
  if(type==='question'){const b=bundle(k+v);story=`${b.story} ${b.ask}`;right=b.each;wrong=add(div(b.set,b.count),b.saved);isMoney=true;work=`${money(b.set)} ÷ ${b.count} = ${money(div(b.set,b.count))}, then ${money(div(b.set,b.count))} + ${money(b.saved)} = ${money(wrong)}`;fix=`The savings are for the whole set, not each ${b.one}. (${money(b.set)} + ${money(b.saved)}) ÷ ${b.count} = ${money(right)}. Check: ${b.count} × ${money(right)} = ${money(add(b.set,b.saved))}.`;}
  const choices=types.map(t=>labels[t]);
  if(v===3)return {text:`${story} A student wrote: ${work}. What is the correct answer?`,answer:n0(right),solution:fix,hint,format:'fix-it',difficulty:4};
  const frame=[`A student solved this: “${story}” Work: ${work}. What went wrong?`,`${story} Jordan says the answer is ${withUnit(wrong,unit,isMoney)} and shows: ${work}. What went wrong?`,`${story} A student estimated first, then wrote: ${work}. The answer does not match the estimate. What went wrong?`][v];
  return {text:frame,answer:labels[type],choices,solution:`${labels[type]}. ${fix}`,hint,format:['worked','claim','estimate-mismatch'][v],difficulty:3};
 }
 case 'ts-check': {
  if(v===0){
   const s=share(k,(k%2) as 0|1),q=n0(s.each),a=n0(s.total),b=String(s.count);
   const right=`Multiply ${q} × ${b} and see if you get ${a}`;
   return {text:`Which calculation checks ${a} ÷ ${b} = ${q}?`,answer:right,choices:[right,`Add ${q} + ${b} and see if you get ${a}`,`Divide ${b} ÷ ${q} and see if you get ${a}`,`Multiply ${a} × ${b} and see if you get ${q}`],solution:`Division and multiplication undo each other: quotient × divisor = dividend. ${q} × ${b} = ${a}, so the answer checks.`,hint,format:'inverse',difficulty:2};
  }
  if(v===1){
   const b=bundle(k),wrongAns=add(div(b.set,b.count),b.saved),student=k%2?b.each:wrongAns,passes=student===b.each;
   const choices=['It passes the check',`It fails: ${b.count} × the answer does not equal the set price plus the savings`,'It fails: the answer should be less than the set price','You can’t check a story problem'];
   return {text:`${b.story} ${b.ask} A student answered ${money(student)}. Put the answer back into the story. Does it pass?`,answer:passes?choices[0]:choices[1],choices,solution:`Buying separately should cost ${money(b.set)} + ${money(b.saved)} = ${money(add(b.set,b.saved))}. ${b.count} × ${money(student)} = ${money(mul(student,b.count))}. ${passes?'They match, so it passes.':`They do not match, so it fails. The answer is ${money(b.each)}.`}`,hint,format:'plug-back',difficulty:3};
  }
  if(v===2){
   const pound=perPound(k),lbs=n0(`${2+(k%6)}.5`),paid=mul(pound,lbs),claimed=k%3===2?n0(mul(lbs,10)):lbs,product=n0(mul(claimed,pound));
   return {text:`Ruby pays ${money(paid)} for tomatoes that cost ${money(pound)} per pound. A student divided and got ${claimed} pounds. Check by multiplying: what is ${claimed} × ${pound}?`,answer:product,solution:`${claimed} × ${pound} = ${product}. ${product===n0(paid)?`That equals ${money(paid)}, so ${claimed} pounds checks.`:`That is not ${money(paid)}, so ${claimed} pounds is wrong. ${money(paid)} ÷ ${money(pound)} = ${lbs} pounds.`}`,hint,format:'multiply-to-check',difficulty:3};
  }
  const scenes=[`You found 5.4 pounds per bag, but 5.4 × 7 = 37.8, not the 3.78 pounds in the story.`,`Your check says 3 × $13.65 = $40.95, but the books cost $24.75 bought separately.`,`You found 2.1 pieces, but 2.1 × 0.4 = 0.84, not the 8.4 yards in the story.`,`Your check says 62 × 5 = 310, but the story says 301 miles.`];
  const right='Reread the question, then redo the step that doesn’t match';
  return {text:`${at(scenes,k)} What should you do next?`,answer:right,choices:[right,'Keep the answer: checks are optional','Change the check so it matches','Average the answer and the check'],solution:'A check that doesn’t match means a step is wrong. Reread what each number means, find the step that breaks, and fix it. Never change the check to fit.',hint,format:'failed-check',difficulty:2};
 }
 case 'ts-because': {
  if(v===0){
   const pound=perPound(k),lbs=n0(`${2+(k%6)}.5`),paid=mul(pound,lbs),far=k%3===2,E=far?String(Number(nearestWhole(lbs))*3):nearestWhole(lbs),claim=far?'No':'Yes',opposite=far?'Yes':'No';
   const product=mul(E,pound),right=`${claim}, because ${E} × ${money(pound)} = ${money(product)}, which is ${far?'far from':'close to'} ${money(paid)}.`;
   return {text:`Ruby buys tomatoes that cost ${money(pound)} per pound. She pays ${money(paid)}. She estimates she bought ${E} pounds. Is her estimate reasonable? Which explanation earns full credit?`,answer:right,choices:[right,`${claim}. ${E} is a ${far?'bad':'great'} estimate.`,`${claim}, because estimates are always ${far?'wrong':'close'}.`,`${opposite}, because ${E} is not the exact answer.`],solution:`Full credit needs the claim AND number evidence. Multiply the estimate back: ${E} × ${money(pound)} = ${money(product)}. Compare with ${money(paid)}: ${far?'far apart, so the estimate is not reasonable':'close, so the estimate is reasonable'}. (Exact: ${lbs} pounds.)`,hint,format:'estimate-reasonable',difficulty:3};
  }
  if(v===1){
   const items=[['notebooks',at([3,4,2],k),cents(189+(k*31)%90)],['pens',at([5,2,3],k),cents(105+(k*19)%80)],['folders',at([2,6,4],k),cents(68+(k*13)%60)]] as const;
   const rounded=items.map(([,n,p])=>n*Number(nearestWhole(p))),est=rounded.reduce((a,b)=>a+b,0),off=k%3===2,claimed=off?est+10:est;
   const evidence=items.map(([name,n,p])=>`${n} × $${nearestWhole(p)}`).join(' + ');
   const right=`${off?'No':'Yes'}, because ${evidence} = $${est}, ${off?`which is not close to $${claimed}`:'which matches her estimate'}.`;
   return {text:`Ella buys ${items.map(([name,n,p])=>`${n} ${name} at ${money(p)} each`).join(', ')}. She says she will spend about $${claimed}. Do you agree? Which explanation earns full credit?`,answer:right,choices:[right,`${off?'No':'Yes'}, because she said “about.”`,`${off?'No':'Yes'}.`,`${off?'Yes':'No'}, because the exact total is not $${claimed}.`],solution:`Round each price to the nearest dollar and multiply: ${evidence} = $${est}. ${off?`$${est} is not close to $${claimed}, so disagree.`:`That matches about $${claimed}, so agree.`} The reason must show the numbers.`,hint,format:'agree-disagree',difficulty:3};
  }
  if(v===2){
   const N=at([100,50,40,20],k),Y=n0(mul(N,cents(105+(k*29)%300))),M=N/10,before=div(Y,N),after=div(Y,M);
   const ctx=at([['feet of yarn','bracelets'],['cups of flour','muffins'],['meters of wire','lights']] as const,k);
   const right=`Each one would use 10 times as much: ${show(Y)} ÷ ${M} = ${show(after)} ${ctx[0].split(' of ')[0]} instead of ${show(before)}.`;
   return {text:`Jonah uses ${show(Y)} ${ctx[0]} to make ${N} ${ctx[1]}, the same amount for each. If he made only ${M} ${ctx[1]} with the same total, how would the amount for each change? Which explanation earns full credit?`,answer:right,choices:[right,`The ${ctx[1]} would be 10 times as big.`,`Each one would use less, because there are fewer ${ctx[1]}.`,`${show(Y)} ÷ ${M}.`],solution:`Full credit says how it changes AND gives the new amount. Dividing by ${M} instead of ${N} (one tenth as many) makes each share 10 times as much: ${show(after)} instead of ${show(before)}.`,hint,format:'how-would-it-change',difficulty:4};
  }
  const d=drivers(k),w=d.reduce((a,b)=>Number(b.speed)>Number(a.speed)?b:a),far=d.reduce((a,b)=>Number(b.miles)>Number(a.miles)?b:a);
  const right=`${w.name}, because ${show(w.miles)} ÷ ${w.hours} = ${w.speed} miles per hour, the greatest speed.`;
  return {text:`${d.map(x=>`${x.name} drove ${show(x.miles)} miles in ${x.hours} hours`).join('; ')}. Who drove the fastest? Which explanation earns full credit?`,answer:right,choices:[right,`${far.name}, because ${far.name} drove the most miles.`,`${w.name}.`,`${w.name}, because ${w.name} is the best driver.`],solution:`Speed is miles ÷ hours. ${d.map(x=>`${x.name}: ${x.speed}`).join(', ')}. ${w.name} is fastest. Driving the most miles (${far.name}) is not the same as driving fastest.`,hint,format:'explain-choice',difficulty:3};
 }
 case 'ts-complete': {
  if(v===0){
   const s=share(k,0,3),right=withUnit(s.each,s.ctx.unit,s.ctx.money);
   const bare=show(s.each),tenTimes=withUnit(mul(s.each,10),s.ctx.unit,s.ctx.money),about=`About ${s.ctx.money?'$1':`1 ${s.ctx.unit.replace(/s$/,'')}`}`;
   return {text:`${s.setup} ${s.ctx.ask} Which answer is complete and correct?`,answer:right,choices:[right,bare,tenTimes,about],solution:`${s.totalText} ÷ ${s.count} = ${right}. A complete answer has the right number AND says what it measures. “${bare}” is missing the ${s.ctx.money?'dollar sign':'unit'}.`,hint,format:'number-and-unit',difficulty:2};
  }
  if(v===1){
   const missing=at(['because','partB','unit','claim'] as const,k);
   const responses={because:'Part A: “Yes.” Part B: “3.5 pounds, because 3.5 × $0.74 = $2.59.”',partB:'Part A: “Yes, because 4 × $0.74 = $2.96, which is close to $2.59.” Part B: (blank)',unit:'Part A: “Yes, because 4 × $0.74 = $2.96, which is close to $2.59.” Part B: “3.5”',claim:'Part A: “Because 4 × $0.74 = $2.96, which is close to $2.59.” Part B: “3.5 pounds”'};
   const labels={because:'A reason with numbers in Part A',partB:'An answer to Part B',unit:'The unit in Part B',claim:'A clear “Yes” or “No” in Part A'};
   return {text:`Part A: Ruby paid $2.59 for tomatoes that cost $0.74 per pound. She estimates she bought 4 pounds. Is her estimate reasonable? Explain. Part B: How many pounds did she actually buy? A student wrote — ${responses[missing]} What is missing?`,answer:labels[missing],choices:Object.values(labels),solution:`Check every part against the question: claim, because, numbers, unit. Here the missing piece is: ${lower(labels[missing])}.`,hint,format:'whats-missing',difficulty:3};
  }
  if(v===2){
   const total=at([125,150,240,360],k),count=at([100,10,1000,100],k),ctx=at([['feet of yarn','bracelets','bracelet'],['ounces of juice','glasses','glass'],['grams of clay','beads','bead'],['inches of tape','labels','label']] as const,k);
   const right=`${total} ÷ ${count}`;
   return {text:`Jonah has ${total} ${ctx[0]} to make ${count} ${ctx[1]}, the same amount for each. Part A asks: write an expression for the amount in one ${ctx[2]}. Which is an expression?`,answer:right,choices:[right,`${show(div(total,count))} ${ctx[0].split(' of ')[0]}`,`${total} ÷ ${count} equals the ${ctx[0].split(' of ')[0]} in one ${ctx[2]}`,`${count} ÷ ${total}`],solution:`An expression uses numbers and operation signs, with no equal sign and no words: ${right}. Its value, ${show(div(total,count))}, is Part B’s answer.`,hint,format:'expression',difficulty:2};
  }
  const scenes={sense:['You answered that one plant costs $4.10 when 12 plants cost $4.92.','Does my answer make sense with my estimate?'],read:['You added the $5.40 savings to the price of ONE book, but the savings were for the whole set.','Did I answer exactly what was asked, with each number used for what it means?'],explain:['You wrote “Yes. 4 is a great estimate.” and lost a point.','Did I write “because” with numbers?'],unit:['You wrote “3.5” for how many pounds.','Did I label the answer with its unit?']} as const;
  const key=at(['sense','read','explain','unit'] as const,k),[scene,right]=scenes[key];
  return {text:`${scene} Which final-check question would have caught this?`,answer:right,choices:Object.values(scenes).map(s=>s[1]),solution:`Before turning in a test, run the final check: makes sense, answers the question, because with numbers, unit. This one needed: “${right}”`,hint,format:'final-check',difficulty:2};
 }
 }
 throw new Error('Unknown skill');
}

export function testSkillsQuestion(skill:string,seed:number):Question {
 if(!testSkills.some(s=>s.id===skill)||!Number.isSafeInteger(seed)||seed<0)throw new Error('Invalid question parameters');
 const v=seed%4,k=Math.floor(seed/4)%SEED_CYCLE,b=build(skill,v,k);
 let choices=b.choices;
 if(choices){const r=(k*7+v*3)%choices.length;choices=[...choices.slice(r),...choices.slice(0,r)];}
 const q:Question={id:`${skill}:${seed}`,skill,difficulty:b.difficulty,kind:choices?'choice':'numeric',family:`${skill}-${v}`,format:b.format,text:b.text,answer:b.answer,equivalents:[],choices,solution:b.solution,hint:b.hint,misconceptions:{},estimatedSeconds:b.difficulty>=3?90:60,source:'Original practice built from a family-supplied graded Go Math! Grade 5 Chapter 5 test (dividing decimals).',proof:{op:'testskills',values:[],result:0}};
 if(!q.text||!q.answer||!q.solution||choices&&(new Set(choices).size!==choices.length||choices.length<3||!choices.includes(q.answer))||!choices&&normalizeExact(q.answer)!==q.answer)throw new Error(`Invalid test-skills question ${q.id}`);
 return q;
}
// 16 seeds × 9 skills: 144 seeded prompts, four task families per skill, plus deterministic generation.
export const testSkillsBank=testSkills.flatMap(s=>Array.from({length:16},(_,i)=>testSkillsQuestion(s.id,i)));
export const testSkillsUnit:Unit={id:'testskills',subject:'Math',title:'Test Smarts',zone:'Final Circle',subtitle:'Read it. Estimate it. Solve it. Check it. Explain it.',standard:'5.NBT.7 · test-taking techniques',source:'Built from a family-supplied graded Go Math! Grade 5 Chapter 5 test (dividing decimals, December 2026). Skills target the habits that cost points there; questions and printable tests are original.',verified:true,rarity:'MYTHIC',accent:'#ffb15c',intel:[
 {title:'The five-step routine',text:'1. Read it twice and underline the question. 2. Estimate. 3. Solve and show the work. 4. Check that it makes sense, then check it backward. 5. Explain with “because” and numbers.'},
 {title:'“About” means estimate',text:'“About how much” wants an estimate, not a long exact division. $6.12 for 12 plants: 6 ÷ 12 = 0.5, so about $0.50 each.'},
 {title:'Estimate before you divide',text:'Decide the size first. 3.78 pounds shared by 7 bags must be less than 1 pound each, so 5.4 is impossible and 0.54 fits.'},
 {title:'Move BOTH decimal points',text:'8.4 ÷ 0.4: multiply both by 10 to get 84 ÷ 4 = 21. Moving only the divisor gives 2.1, ten times too small. 2.4 ÷ 0.03 becomes 240 ÷ 3: write a zero.'},
 {title:'Don’t skip zeros',text:'301 ÷ 5 = 60.2. When the divisor does not fit into a digit, write 0 in the quotient. Check: 60.2 × 5 = 301.'},
 {title:'What does each number mean?',text:'Savings on a whole set belong to the whole set: ($19.35 + $5.40) ÷ 3 = $8.25. A price for one-half dozen buys 6, not 1.'},
 {title:'Check it backward',text:'Quotient × divisor = dividend. For stories, put the answer back in: 3 × $8.25 = $24.75, and $19.35 + $5.40 = $24.75.'},
 {title:'“Because” with numbers',text:'“Yes. 4 is a great estimate” loses the point. “Yes, because 4 × $0.74 = $2.96, which is close to $2.59” earns it.'},
 {title:'Answer every part',text:'Number, unit, reason, and every lettered part. Part A asking for an expression wants 125 ÷ 100, not a sentence.'},
]};
