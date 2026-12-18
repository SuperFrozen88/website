import { it,expect } from 'vitest';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { geometryBank,geometrySkills,geometryQuestion,geometryUnit } from './geometry';
import { ngon,triangle,quad,interiorAngles,sideLengths,type P } from './figure-geometry';
import { validAnswer,countWithOptionalUnit } from './decimal';
import { generateQuestion,validateQuestion } from './questions';
import { emptyProgress,startSession,submitDraft,advance } from './session';
import { assess,readiness } from './assessment';
import { importProgress } from './storage';
import { unitOfSkill } from './units';
import { checkArchive } from './reference-archive';
import type { FigureSpec,Progress,QuadType } from './types';
const finish=(p:Progress)=>{while(p.active){const q=p.active.questions[p.active.responses.length];p=advance(submitDraft(p,q.answer,30,''),30);}return p;};
const many=(skill:string,n=1000)=>Array.from({length:n},(_,seed)=>geometryQuestion(skill,seed));
const figures=(f?:FigureSpec):FigureSpec[]=>!f?[]:f.kind==='group'?f.items.flatMap(i=>figures(i.figure)):[f];

// Independent measuring helpers for the figure tests.
const len=(a:P,b:P)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const sides=(p:P[])=>p.map((a,i)=>len(a,p[(i+1)%p.length]));
const angles=(p:P[])=>p.map((v,i)=>{const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length];const u=[a[0]-v[0],a[1]-v[1]],w=[b[0]-v[0],b[1]-v[1]];return Math.acos((u[0]*w[0]+u[1]*w[1])/(Math.hypot(u[0],u[1])*Math.hypot(w[0],w[1])))*180/Math.PI;});
const close=(a:number,b:number,eps=1e-6)=>Math.abs(a-b)<eps;
const allEqual=(xs:number[])=>xs.every(x=>close(x,xs[0]));
const parallel=(p:P[],i:number,j:number)=>{const n=p.length,d=(k:number)=>[p[(k+1)%n][0]-p[k][0],p[(k+1)%n][1]-p[k][1]];const [a,b]=[d(i),d(j)];return close(a[0]*b[1]-a[1]*b[0],0);};
const parallelPairs=(p:P[])=>Number(parallel(p,0,2))+Number(parallel(p,1,3));

it('provides 272 distinct, validated seeded questions across 17 skills and four families each',()=>{
 expect(geometrySkills).toHaveLength(17);expect(geometryBank).toHaveLength(272);
 expect(new Set(geometryBank.map(q=>JSON.stringify([q.text,[...(q.choices||[])].sort(),q.figure||null]))).size).toBe(272);
 for(const s of geometrySkills){
  expect(unitOfSkill(s.id)).toBe('geometry');
  expect(new Set(geometryBank.filter(q=>q.skill===s.id).map(q=>q.family)).size).toBe(4);
  for(const q of many(s.id)){
   expect(validateQuestion(q),q.id).toBe(true);expect(validAnswer(q.answer,q),q.id).toBe(true);
   expect(q.solution,q.id).toContain(q.answer);expect(q.hint.length).toBeGreaterThan(20);
   const shown=[q.text,q.solution,q.hint,...(q.choices||[]),q.figure?JSON.stringify(q.figure):''].join(' ');
   expect(shown,q.id).not.toMatch(/(?<!\.)\.\.(?!\.)|FigureSpec/);
   // Screen-reader text names the base shape, as the picture shows it, but never states the count asked for.
   if(q.format==='figure-count')expect(q.figure!.alt,q.id).not.toMatch(new RegExp(`\\b(${q.answer}|${['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'][+q.answer]})\\b(?!-sided)`,'i'));
   if(q.choices){expect(new Set(q.choices).size).toBe(q.choices.length);expect(q.choices.length).toBeGreaterThanOrEqual(3);for(const c of q.choices)if(c!==q.answer)expect(validAnswer(c,q)).toBe(false);}
   else expect(q.answer).toMatch(/^\d+$/);
   for(const f of figures(q.figure)){expect(f.alt.length).toBeGreaterThan(10);expect(JSON.stringify(f)).not.toMatch(/\d\.\d/);}
  }
 }
 const q=structuredClone(geometryBank[0]);q.answer='Decagon';expect(validateQuestion(q)).toBe(false);
});

it('accepts counts typed with commas, units, or degree signs, and rejects other numbers',()=>{
 for(const [raw,n] of [['240','240'],['240 cu ft','240'],['24,000','24000'],['24,000 cu cm','24000'],['90°','90'],['3 layers','3'],[' 7 ','7'],['6 square faces','6'],['6 squares','6'],['5 square pyramid faces','5'],['20 squared','20']])expect(countWithOptionalUnit(raw)).toBe(n);
 for(const raw of ['','cu ft','2 4','24,00','one','-3','2.5','2,000.5','20 sq cm','20 square inches','20 Sq. ft','20 sq. units','20 square cm','20 sq','20 sq.','20 sq ins','20 sq yds','20 sq mm','20 sqft','20 sq.ft','20 square feet','20 square millimeters','20 square kilometers','20 sq mi'])expect(countWithOptionalUnit(raw)).toBeNull();
 const q=geometryQuestion('geo-volume',0);expect(validAnswer(q.answer+' cu cm',q)).toBe(true);expect(validAnswer(String(Number(q.answer)+1),q)).toBe(false);
});

it('draws regular polygons with equal sides and angles, and non-regular ones without',()=>{
 for(let n=3;n<=10;n++){const p=ngon({kind:'ngon',alt:'x',n,style:'regular',variant:0}).points;expect(p).toHaveLength(n);expect(allEqual(sides(p))).toBe(true);expect(allEqual(angles(p))).toBe(true);}
 for(const n of [4,6,8]){
  const e=ngon({kind:'ngon',alt:'x',n,style:'equilateral',variant:0}),a=ngon({kind:'ngon',alt:'x',n,style:'equiangular',variant:0});
  expect(close(len(e.points[0],e.points.at(-1)!),1)).toBe(true);expect(allEqual(sides(e.points))).toBe(true);expect(allEqual(angles(e.points))).toBe(false);
  expect(allEqual(angles(a.points))).toBe(true);expect(allEqual(sides(a.points))).toBe(false);
  // Marks tell the truth: equal arcs on equal angles, equal ticks on equal sides.
  angles(e.points).forEach((x,i)=>angles(e.points).forEach((y,j)=>expect(close(x,y,1e-6)).toBe(e.arcs[i]===e.arcs[j])));
  sides(a.points).forEach((x,i)=>sides(a.points).forEach((y,j)=>expect(close(x,y,1e-6)).toBe(a.ticks[i]===a.ticks[j])));
 }
 for(let variant=0;variant<997;variant++)for(let n=3;n<=10;n++)for(const style of ['irregular','concave'] as const){
  if(style==='concave'&&n<5)continue;
  const p=ngon({kind:'ngon',alt:'x',n,style,variant}).points,a=interiorAngles(p),s=sideLengths(p);
  expect(a.reduce((x,y)=>x+y,0)).toBeCloseTo((n-2)*180,6);expect(allEqual(s)&&allEqual(a)).toBe(false);
  // Every corner is countable: no near-straight angles, and no tiny sides.
  a.forEach((x,i)=>{if(style==='concave'&&i===variant%n)expect(x).toBeGreaterThan(180);else{expect(x).toBeGreaterThanOrEqual(30);expect(x).toBeLessThanOrEqual(165);}});
  expect(Math.max(...s)/Math.min(...s)).toBeLessThan(2.6);
 }
});

it('draws every quadrilateral type with exactly the properties its name requires',()=>{
 const expected:Record<QuadType,{pairs:number;right:boolean;equal:boolean}>={quadrilateral:{pairs:0,right:false,equal:false},trapezoid:{pairs:1,right:false,equal:false},parallelogram:{pairs:2,right:false,equal:false},rectangle:{pairs:2,right:true,equal:false},rhombus:{pairs:2,right:false,equal:true},square:{pairs:2,right:true,equal:true}};
 for(const [type,want] of Object.entries(expected) as [QuadType,typeof expected.square][])for(let variant=0;variant<6;variant++)for(const turn of [0,45,-25]){
  const m=quad({kind:'quad',alt:'x',type,variant,turn}),a=angles(m.points);
  expect(parallelPairs(m.points),`${type}`).toBe(want.pairs);
  expect(a.every(x=>close(x,90))).toBe(want.right);expect(allEqual(sides(m.points))).toBe(want.equal);
  m.right.forEach(i=>expect(close(a[i],90)).toBe(true));
  sides(m.points).forEach((x,i)=>sides(m.points).forEach((y,j)=>{if(m.ticks[i]&&m.ticks[j])expect(close(x,y)).toBe(m.ticks[i]===m.ticks[j]);}));
  m.parallel.forEach((c,i)=>m.parallel.forEach((d,j)=>{if(c&&d&&i!==j)expect(parallel(m.points,i,j)).toBe(c===d);}));
 }
});

it('draws triangles with the labeled side lengths and angle measures',()=>{
 for(const q of [...many('geo-tri-sides',400),...many('geo-tri-angles',400)])for(const f of figures(q.figure)){
  if(f.kind!=='triangle')continue;const m=triangle(f);
  if(f.sides){const [a,b,c]=f.sides,s=sides(m.points);expect(close(s[0],c)&&close(s[1],a)&&close(s[2],b)).toBe(true);
   const cls=a===b&&b===c?'Equilateral':a===b||b===c||a===c?'Isosceles':'Scalene';expect(q.answer.startsWith(cls)||q.format==='choose-lengths').toBe(true);}
  if(f.angles){expect(f.angles[0]+f.angles[1]+f.angles[2]).toBe(180);angles(m.points).forEach((x,i)=>expect(close(x,f.angles![i],1e-6)).toBe(true));
   const max=Math.max(...f.angles);expect(q.answer).toBe(max<90?'Acute':max===90?'Right':'Obtuse');}
 }
 for(const q of many('geo-tri-angles',400).filter(q=>q.format!=='claim')){const nums=[...q.text.matchAll(/(\d+)°/g)].map(m=>Number(m[1]));if(q.format==='missing-angle')expect(Number(q.answer)).toBe(180-nums[0]-nums[1]);if(q.format==='two-angles'){const max=Math.max(...nums,180-nums[0]-nums[1]);expect(q.answer).toBe(max<90?'Acute':max===90?'Right':'Obtuse');}}
});

it('counts cubes and volumes that match the drawn figure',()=>{
 for(const q of many('geo-cubes',400)){const fs=figures(q.figure);if(q.format==='prism'||q.format==='stack')expect(Number(q.answer)).toBe(fs[0].kind==='cubes'&&fs[0].cubes.length);
  if(q.format==='compare'){const [a,b]=fs.map(f=>f.kind==='cubes'?f.cubes.length:0);expect(q.answer).toBe(`Figure A ${a<b?'<':a>b?'>':'='} Figure B`);}
  if(q.format==='builds'){const n=Number(q.text.match(/has (\d+) unit cubes/)![1]);let count=0;for(let a=1;a<=n;a++)for(let b=a;b<=n;b++)for(let c=b;c<=n;c++)if(a*b*c===n)count++;expect(Number(q.answer)).toBe(count);}}
 for(const q of many('geo-volume',400)){const [f]=figures(q.figure);if(q.format==='figure'&&f.kind==='box')expect(Number(q.answer)).toBe(f.l*f.w*f.h);if(q.format==='layers'&&f?.kind==='box')expect(Number(q.answer)).toBe(f.h);}
 for(const q of many('geo-estimate',400)){const per=Number(q.text.match(/(\d+) cu /)?.[1]);const [f]=figures(q.figure);if(f?.kind==='box'&&q.format==='figure')expect(Number(q.answer)).toBe(f.l*f.w*f.h*per);if(f?.kind==='box'&&q.format==='count-boxes')expect(Number(q.answer)).toBe(f.l*f.w*f.h);}
});

it('uses textbook facts from the supplied pages',()=>{
 // Answers worked from the photographed pages (Lessons 11.1–11.7, Mid-Chapter Checkpoint).
 const find=(skill:string,test:(text:string)=>boolean)=>many(skill,400).find(q=>test(q.text))!;
 expect(find('geo-solid-parts',t=>t.includes('rectangular faces does a hexagonal pyramid')).answer).toBe('0');
 expect(find('geo-cubes',t=>t.includes('has 18 unit cubes')).answer).toBe('4');
 expect(find('geo-cubes',t=>t.includes('has 16 unit cubes')).answer).toBe('4');
 expect(find('geo-quad-rules',t=>t.includes('Trapezoids are ______ parallelograms')).answer).toBe('Never');
 expect(find('geo-quad-rules',t=>t.includes('A rhombus ______ has four congruent angles')).answer).toBe('Sometimes');
 expect(find('geo-quad-rules',t=>t.includes('opposite sides of a parallelogram')).answer).toBe('Always');
 expect(find('geo-quad-rules',t=>t.startsWith('Kevin')).answer).toMatch(/^No\./);
 expect(find('geo-tri-angles',t=>t.startsWith('Karen')).answer).toMatch(/^Yes\./);
 expect(find('geo-tri-angles',t=>t.startsWith('Mary')).answer).toMatch(/^No\./);
 expect(find('geo-solids',t=>t.startsWith('Nanako')).answer).toMatch(/^No\./);
 expect(find('geo-solid-parts',t=>t==='In what shape are the lateral faces of a pyramid?').answer).toBe('Triangles');
 expect(find('geo-polygons',t=>t==='How many vertices does a heptagon have?').answer).toBe('7');
 for(const q of many('geo-solid-parts',400).filter(q=>/square pyramid/.test(q.text)&&q.format!=='which-faces'))expect(q.solution,q.id).toContain('1 square base');
 for(const q of many('geo-solid-parts',2000))expect(q.solution,q.id).not.toMatch(/pyramid has 1 rectangle base/);
 // Each distractor's explanation names its own value, so the explanation stays true of every choice.
 for(const q of many('geo-estimate',2000).filter(q=>q.format==='reasonable'))for(const c of q.choices!)expect(q.solution,q.id).toContain(c.split(' ')[0]);
 const square=many('geo-quads',400).find(q=>q.figure?.kind==='quad'&&q.figure.type==='square'&&q.format!=='best-name')!;expect(square.answer).toBe('Quadrilateral, parallelogram, rectangle, rhombus, square');
 const trap=many('geo-quads',400).find(q=>q.figure?.kind==='quad'&&q.figure.type==='trapezoid'&&q.format!=='best-name')!;expect(trap.answer).toBe('Quadrilateral, trapezoid');
 expect(geometryQuestion('geo-volume',6).text).toContain('cubic inches');
});

it('verifies math invariants for the 5 Chapter 11 Review/Test skills',()=>{
 const num=(s:string)=>Number(s.replace(/,/g,''));
 const evalExpr=(s:string)=>{const t=s.replace(/^V\s*=\s*/,'').replace(/×/g,'*');expect(t).toMatch(/^[\d\s+*()]+$/);return Function(`return (${t})`)() as number;};
 const sideOf=(a:[number,number,number])=>a[0]===a[1]&&a[1]===a[2]?'equilateral':a[0]===a[1]||a[1]===a[2]||a[0]===a[2]?'isosceles':'scalene';
 const angOf=(a:[number,number,number])=>{const m=Math.max(...a);return m<90?'acute':m===90?'right':'obtuse';};
 const seenFormats=new Set<string>();
 const plainUnits=new Set<string>(),matchPairs=new Set<string>(),matchButtons=new Set<number>();
 const matchDimsUnits=new Set<string>(),matchPairUnits=new Set<string>(),unlabeledUnits=new Set<string>();
 const lMissPairs=new Set<string>(),cubeNames=new Set<string>(),layerNames=new Set<string>();
 const splitButtons={imp:new Set<number>(),twoAng:new Set<number>(),crate:new Set<number>(),split:new Set<number>()};
 for(const q of many('geo-tri-both',200)){
  seenFormats.add(`geo-tri-both:${q.format}`);
  if(q.format==='both-figure'&&q.figure?.kind==='triangle'){
   const f=q.figure,a=f.angles!,m=triangle(f),sl=sides(m.points),ma=angles(m.points);
   expect(a[0]+a[1]+a[2]).toBe(180);
   a.forEach((deg,i)=>expect(close(ma[i],deg,1e-6)).toBe(true));
   expect(m.right).toEqual(a.flatMap((deg,i)=>deg===90?[i]:[]));
   sl.forEach((x,i)=>sl.forEach((y,j)=>expect(close(x,y)).toBe(m.ticks[i]===m.ticks[j])));
   expect(q.answer).toBe(`${sideOf(a)[0].toUpperCase()+sideOf(a).slice(1)} and ${angOf(a)}`);
  }
  if(q.format==='pick-figure'&&q.figure?.kind==='group'){
   const [,wantS,wantA]=q.text.match(/Which triangle is (\w+) and (\w+)\?/)!;
   for(const it of q.figure.items){
    expect(it.figure.kind).toBe('triangle');
    if(it.figure.kind!=='triangle')continue;
    const f=it.figure,a=f.angles!,m=triangle(f),sl=sides(m.points),ma=angles(m.points);
    expect(m.angleLabels.every(l=>l==='')).toBe(true);
    expect(m.right).toEqual(a.flatMap((deg,i)=>deg===90?[i]:[]));
    a.forEach((deg,i)=>expect(close(ma[i],deg,1e-6)).toBe(true));
    sl.forEach((x,i)=>sl.forEach((y,j)=>expect(close(x,y)).toBe(m.ticks[i]===m.ticks[j])));
   }
   const matches=q.figure.items.filter(it=>it.figure.kind==='triangle'&&sideOf(it.figure.angles!)===wantS&&angOf(it.figure.angles!)===wantA);
   expect(matches).toHaveLength(1);expect(q.answer).toBe(matches[0].label);
  }
  if(q.format==='two-angles-or-impossible'&&q.text.startsWith('Two angles')){
   const [,xs,ys]=q.text.match(/measure (\d+)° and (\d+)°/)!;
   const a:[number,number,number]=[Number(xs),Number(ys),180-Number(xs)-Number(ys)];
   expect(q.answer.toLowerCase()).toContain(angOf(a));
   splitButtons.twoAng.add(q.choices!.indexOf(q.answer));
  }
  if(q.format==='two-angles-or-impossible'&&q.text.includes('NOT possible'))splitButtons.imp.add(q.choices!.indexOf(q.answer));
 }
 for(const q of many('geo-quad-tree',200)){
  seenFormats.add(`geo-quad-tree:${q.format}`);
  if(q.format==='hierarchy-blank'&&q.figure?.kind==='hierarchy'){
   expect(q.figure.nodes.some(n=>n.blank)).toBe(true);
   expect(q.figure.nodes.every(n=>!n.label.startsWith('?'))).toBe(true);
  }
  if(q.format==='fill-quad'&&q.text.includes('never a parallelogram'))expect(q.answer).toBe('Trapezoid');
  if(q.format==='fill-quad'&&q.text.includes('always a rhombus'))expect(q.answer).toBe('Square');
 }
 for(const q of many('geo-formula',200)){
  seenFormats.add(`geo-formula:${q.format}`);
  const [f]=figures(q.figure);
  if(q.format==='formula'&&f?.kind==='box'){
   expect(f.plain).toBe(true);expect(q.answer).toBe(`V = ${f.l} × ${f.w} × ${f.h}`);
   const V=f.l*f.w*f.h;
   for(const c of q.choices!)if(c!==q.answer)expect(evalExpr(c),`${q.id}: ${c}`).not.toBe(V);
  }
  if(q.format==='plain-prism'&&f?.kind==='box'){expect(f.plain).toBe(true);expect(Number(q.answer)).toBe(f.l*f.w*f.h);plainUnits.add(f.dims![0].split(' ')[1]);}
  if(q.format==='plain-prism'&&!f){const [,B,h]=q.text.match(/base area B of (\d+).*height h of (\d+)/)!;expect(Number(q.answer)).toBe(Number(B)*Number(h));}
  if(q.format==='cube-or-layers'&&!f){const [,e]=q.text.match(/is (\d+) /)!;expect(Number(q.answer)).toBe(Number(e)**3);cubeNames.add(q.text.split(' ')[0]);}
  if(q.format==='cube-or-layers'&&f?.kind==='box'){expect(Number(q.answer)).toBe(q.text.includes('layers')?f.h:f.l*f.w);layerNames.add(q.text.split(' ')[0]);}
  if(q.format==='crate'&&q.kind==='numeric'){const [,n,l,w,h]=q.text.match(/holds (\d+).*measures (\d+) inches by (\d+) inches by (\d+) inches/)!;expect(Number(q.answer)).toBe(Number(n)*Number(l)*Number(w)*Number(h));}
  if(q.format==='crate'&&q.kind==='choice'){
   const [,l,w,h,n]=q.text.match(/measures (\d+) in\. by (\d+) in\. by (\d+) in\., and (\d+)/)!;
   const Vt=Number(l)*Number(w)*Number(h)*Number(n),s1=Number(l)+Number(w)+Number(h);
   expect(q.text).toContain(`${s1} cu in.`);expect(q.text).toContain(`${(s1*Number(n)).toLocaleString('en-US')} cu in.`);
   expect(q.answer).toContain(`${Vt.toLocaleString('en-US')} cu in.`);
   splitButtons.crate.add(q.choices!.indexOf(q.answer));
  }
 }
 expect([...plainUnits].sort()).toEqual(['cm','ft','in.','m']);
 expect(cubeNames.size).toBe(8);expect(layerNames.size).toBe(8);
 for(const q of many('geo-compare-dims',200)){
  seenFormats.add(`geo-compare-dims:${q.format}`);
  const [f]=figures(q.figure);
  const prod=(s:string)=>s.match(/\d+/g)!.map(Number).reduce((a,b)=>a*b,1);
  if(q.format==='match-dims'){const [,vs,uw]=q.text.match(/volume of ([\d,]+) cubic (\w+)/)!;const V=num(vs);expect(prod(q.answer)).toBe(V);for(const c of q.choices!)if(c!==q.answer)expect(prod(c)).not.toBe(V);matchDimsUnits.add(`${V}:${uw}`);}
  if(q.format==='match-pair'){
   const [,vs,uw]=q.text.match(/volume of ([\d,]+) cubic (\w+)/)!;const V=num(vs);
   const items=[...q.text.matchAll(/\(([A-D])\) (\d+ \S+ by \d+ \S+ by \d+ \S+)/g)].map(([,L,d])=>({L,v:prod(d)}));
   expect(items).toHaveLength(4);
   const good=items.filter(x=>x.v===V).map(x=>x.L);
   expect(good).toHaveLength(2);expect(q.answer).toBe(`${good[0]} and ${good[1]}`);
   matchPairs.add(q.answer);matchButtons.add(q.choices!.indexOf(q.answer));matchPairUnits.add(`${V}:${uw}`);
  }
  if(q.format==='unlabeled-layers'&&f?.kind==='box'){expect(f.dims).toBeUndefined();const [,vs,uw]=q.text.match(/volume of ([\d,]+) cubic (\w+)/)!;const V=num(vs);expect(Number(q.answer)*f.l*f.w).toBe(V);unlabeledUnits.add(`${f.l}x${f.w}x${f.h}:${uw}`);}
  if(q.format==='missing-dim'){const [,V,l,w]=q.text.match(/volume of ([\d,]+).*length is (\d+).*width is (\d+)/)!;expect(Number(q.answer)*Number(l)*Number(w)).toBe(num(V));}
 }
 expect(matchPairs.size).toBe(6);
 expect(matchButtons.size).toBe(4);
 for(const q of many('geo-composite',200)){
  seenFormats.add(`geo-composite:${q.format}`);
  const [f]=figures(q.figure);
  if(f?.kind==='composite'){
   for(let i=1;i<f.tiers.length;i++)expect(f.tiers[i][0]).toBeLessThan(f.tiers[i-1][0]);
   for(const [w,h] of f.tiers){expect(w).toBeGreaterThan(0);expect(h).toBeGreaterThan(0);}
   const V=f.d*f.tiers.reduce((s,[w,h])=>s+w*h,0);
   if(q.format==='l-shape-missing'){
    lMissPairs.add(`${f.tiers[0][0]}x${f.tiers[0][1]}:${f.show}`);
    if(f.show==='missing-h')expect(f.alt).not.toContain('inner riser');
    if(f.show==='missing-w')expect(f.alt).not.toContain('right step');
   }
   if(q.format==='staircase'){
    const [[w0,h0],[w1,h1],[w2,h2]]=f.tiers;
    expect(f.alt).toContain(`middle step ledge ${w1-w2} ${f.unit}`);
    expect(f.alt).toContain(`lower step ledge ${w0-w1} ${f.unit}`);
    expect(f.alt).toContain(`${h0} ${f.unit}, ${h1} ${f.unit}, and ${h2} ${f.unit}`);
   }
   if(q.kind==='numeric')expect(Number(q.answer)).toBe(V);
   else {
    expect(evalExpr(q.answer)).toBe(V);
    for(const c of q.choices!)if(c!==q.answer)expect(evalExpr(c),`${q.id}: ${c}`).not.toBe(V);
    splitButtons.split.add(q.choices!.indexOf(q.answer));
   }
  } else if(f?.kind==='cubes'){
   expect(Number(q.answer)).toBe(f.cubes.length);
   const [,full,removed,left]=q.solution.match(/holds (\d+) cubes\. Subtract the (\d+) missing cubes?: \1 − \2 = (\d+)/)!;
   expect(Number(full)-Number(removed)).toBe(Number(left));
   expect(Number(left)).toBe(f.cubes.length);
   expect(q.text).not.toContain('top-front');
   expect(f.alt).not.toContain('top front');
  }
 }
 expect(matchDimsUnits.size).toBe(12);expect(matchPairUnits.size).toBe(10);expect(unlabeledUnits.size).toBe(12);
 expect(splitButtons.imp.size).toBe(4);expect(splitButtons.twoAng.size).toBe(4);expect(splitButtons.crate.size).toBe(4);expect(splitButtons.split.size).toBe(4);
 expect(lMissPairs.size).toBe(12);
 expect(seenFormats.size).toBe(20);
});

it('covers all seventeen skills across diagnostic quizzes, keeps evidence separate, and round-trips saves with figures',()=>{
 let p=emptyProgress();
 for(let i=0;i<6;i++){p=finish(startSession(p,'standard',[],'geometry'));expect(new Set(p.sessions[i].questions.map(q=>q.skill)).size).toBe(12);}
 expect(new Set(p.sessions.flatMap(s=>s.questions).map(q=>q.id)).size).toBe(72);
 expect(new Set(p.sessions.slice(0,2).flatMap(s=>s.questions).map(q=>q.skill)).size).toBe(17);
 expect(p.sessions.flatMap(s=>s.questions).some(q=>q.figure)).toBe(true);
 expect(readiness(assess(p,Date.now(),'geometry')).label).toBe('Ready');
 expect(assess(p,Date.now(),'division').every(e=>!e.total)).toBe(true);
 expect(importProgress(JSON.stringify(p))).toEqual(p);
 const tampered=structuredClone(p);const fig=tampered.sessions[0].questions.find(q=>q.figure)!;fig.figure={...fig.figure!,alt:'changed'};expect(()=>importProgress(JSON.stringify(tampered))).toThrow();
 const test=startSession(emptyProgress(),'test',[],'geometry').active!;expect(test.questions).toHaveLength(20);expect(new Set(test.questions.map(q=>q.skill)).size).toBe(17);
 expect(generateQuestion('geo-polygons',3)).toEqual(geometryQuestion('geo-polygons',3));
});

it('submitting a count accepts a unit word and rejects a square unit with its own message',()=>{
 const p=startSession(emptyProgress(),'quick',['geo-volume'],'geometry'),q=p.active!.questions[0];expect(q.kind).toBe('numeric');
 expect(advance(submitDraft(p,`${q.answer} cubic units`,20,''),20).active!.responses[0].correct).toBe(true);
 for(const unit of ['sq cm','sq','square inches'])expect(()=>submitDraft(p,`${q.answer} ${unit}`,20,'')).toThrow('Square units measure area');
 expect(()=>submitDraft(p,'about 20',20,'')).toThrow('Enter a whole number');
});
it('every geometry skill can reach Mastered only with sustained varied evidence',()=>{
 let p=emptyProgress();for(const s of geometrySkills)for(let i=0;i<3;i++)p=finish(startSession(p,'quick',[s.id],'geometry'));
 expect(assess(p,Date.now(),'geometry').map(e=>e.status)).toEqual(geometrySkills.map(()=>'Mastered'));
 let one=startSession(emptyProgress(),'standard',[],'geometry');one=advance(submitDraft(one,one.active!.questions[0].answer,20,''),20,true);
 expect(assess(one,Date.now(),'geometry')[0].status).toBe('Not Assessed');
});

it('describes the supplied scope and keeps reference photos out of the public repo',()=>{
 expect(geometryUnit.verified).toBe(true);expect(geometryUnit.intel).toHaveLength(15);expect(geometryUnit.source).toContain('Chapter 11');
 expect(checkArchive('geometry-2026-12-13','photos',16).manifest.count).toBe(16);
 expect(checkArchive('geometry-review-2026-12-16','photos',6).manifest.count).toBe(6);
 const reviewDir=fileURLToPath(new URL('../../docs/reference/geometry-review-2026-12-16/',import.meta.url));
 expect(readdirSync(reviewDir).sort()).toEqual(['README.md','manifest.json']);
});
