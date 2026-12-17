// Pure plane geometry for geometry figures. The SVG component draws these points and marks,
// and the tests measure them, so a figure called a rhombus really has four equal sides.
// Coordinates are math-style (y up); the component flips and scales them.
import type { FigureSpec, QuadType } from './types';
export type P=[number,number];
export interface Marked {
 points:P[];
 ticks:number[];       // tick marks on side i (points[i] → points[i+1])
 arcs:number[];        // angle arcs at vertex i
 right:number[];       // vertices with a right-angle mark
 parallel:number[];    // arrow marks on side i (same count = parallel)
 sideLabels:string[];
 angleLabels:string[];
}
const rad=(d:number)=>d*Math.PI/180;
const blank=(points:P[]):Marked=>({points,ticks:points.map(()=>0),arcs:points.map(()=>0),right:[],parallel:points.map(()=>0),sideLabels:points.map(()=>''),angleLabels:points.map(()=>'')});
const hash01=(a:number,b:number)=>{let x=(Math.imul(a+1,374761393)^Math.imul(b+7,668265263))>>>0;x=Math.imul(x^(x>>>13),1274126177)>>>0;return ((x^(x>>>16))>>>0)/4294967296;};
function walk(sides:number[],turns:number[]):P[]{let x=0,y=0,h=0;const pts:P[]=[];sides.forEach((s,i)=>{pts.push([x,y]);x+=s*Math.cos(rad(h));y+=s*Math.sin(rad(h));h+=turns[i];});return pts;}
const rotate=(pts:P[],deg:number):P[]=>pts.map(([x,y])=>[x*Math.cos(rad(deg))-y*Math.sin(rad(deg)),x*Math.sin(rad(deg))+y*Math.cos(rad(deg))]);

export const sideLengths=(p:P[])=>p.map((a,i)=>Math.hypot(a[0]-p[(i+1)%p.length][0],a[1]-p[(i+1)%p.length][1]));
// Interior angle at each vertex in degrees (0–360), for a polygon in either winding.
export function interiorAngles(p:P[]):number[]{
 const n=p.length,area=p.reduce((s,a,i)=>s+a[0]*p[(i+1)%n][1]-p[(i+1)%n][0]*a[1],0),ccw=area>0;
 return p.map((v,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n];const t1=Math.atan2(a[1]-v[1],a[0]-v[0]),t2=Math.atan2(b[1]-v[1],b[0]-v[0]);let d=(ccw?t1-t2:t2-t1)*180/Math.PI;d=((d%360)+360)%360;return d;});
}
export function ngon(f:Extract<FigureSpec,{kind:'ngon'}>):Marked{
 const {n,style,variant}=f,step=360/n,start=270-180/n;
 if(style==='equilateral'||style==='equiangular'){
  if(n%2)throw new Error('Alternating polygons need an even number of sides');
  const e=720/n,turns=Array.from({length:n},(_,i)=>style==='equilateral'?(i%2?e*0.62:e*0.38):step);
  const m=blank(walk(Array.from({length:n},(_,i)=>style==='equiangular'&&i%2?0.55:1),turns));
  if(style==='equilateral'){m.ticks=m.ticks.map(()=>1);m.arcs=m.arcs.map((_,i)=>turns[(i+n-1)%n]===turns[0]?1:2);}
  else {m.ticks=m.ticks.map((_,i)=>i%2?2:1);if(n===4)m.right=[0,1,2,3];else m.arcs=m.arcs.map(()=>1);}
  return m;
 }
 // Irregular and concave shapes: try deterministic candidates until every corner is clearly a
 // corner (no near-straight angles) and the sides are not wildly different, so sides are countable.
 const build=(attempt:number):P[]=>Array.from({length:n},(_,i)=>{
  const seed=variant*37+attempt;
  const jitter=style==='regular'?0:(hash01(seed,i)-0.5)*(n>6?0.25:0.4)*step;
  let r=style==='regular'?1:(n>6?0.8:0.72)+(n>6?0.25:0.4)*hash01(seed+97,i);
  if(style==='concave'&&i===variant%n)r=n<=6?0.16:0.34;
  const a=rad(start+i*step+jitter);return [r*Math.cos(a),r*Math.sin(a)] as P;
 });
 const clear=(p:P[])=>interiorAngles(p).every((x,i)=>style==='concave'&&i===variant%n?x>=200&&x<=310:x>=30&&x<=Math.min(165,180-360/n+25))&&Math.max(...sideLengths(p))<2.6*Math.min(...sideLengths(p));
 let pts=build(0);
 for(let attempt=1;style!=='regular'&&!clear(pts)&&attempt<500;attempt++)pts=build(attempt);
 const m=blank(pts);
 if(style==='regular'){m.ticks=m.ticks.map(()=>1);if(n===4)m.right=[0,1,2,3];else m.arcs=m.arcs.map(()=>1);}
 return m;
}

export function triangle(f:Extract<FigureSpec,{kind:'triangle'}>):Marked{
 if(f.sides){
  const [a,b,c]=f.sides,x=(b*b+c*c-a*a)/(2*c);
  let pts:P[]=[[0,0],[c,0],[x,Math.sqrt(b*b-x*x)]];
  if(f.turn)pts=rotate(pts,f.turn);
  const m=blank(pts);
  const lengths=[c,a,b];// side i runs from point i to point i+1
  if(f.unit)m.sideLabels=lengths.map(s=>`${s} ${f.unit}`);
  if(f.ticks){const order=[...new Set(lengths)].sort((p,q)=>lengths.filter(s=>s===q).length-lengths.filter(s=>s===p).length);m.ticks=lengths.map(s=>order.indexOf(s)+1);}
  if(c*c===a*a+b*b)m.right=[2];else if(a*a===b*b+c*c)m.right=[0];else if(b*b===a*a+c*c)m.right=[1];
  return m;
 }
 const [A0,A1,A2]=f.angles!,b=Math.sin(rad(A1))/Math.sin(rad(A2));
 let pts:P[]=[[0,0],[1,0],[b*Math.cos(rad(A0)),b*Math.sin(rad(A0))]];
 if(f.turn)pts=rotate(pts,f.turn);
 const m=blank(pts);
 m.right=f.angles!.flatMap((A,i)=>A===90?[i]:[]);
 if(!f.hideAngles)m.angleLabels=f.angles!.map(A=>A===90?'':`${A}°`);
 if(f.ticks){const opp=[A2,A0,A1];const order=[...new Set(opp)].sort((p,q)=>opp.filter(s=>s===q).length-opp.filter(s=>s===p).length);m.ticks=opp.map(s=>order.indexOf(s)+1);}
 return m;
}

export function quad(f:Extract<FigureSpec,{kind:'quad'}>):Marked{
 const v=f.variant;let pts:P[];const opposite=[1,2,1,2];
 const marks:Partial<Marked>={};
 switch(f.type as QuadType){
 case 'square':pts=[[0,0],[1,0],[1,1],[0,1]];Object.assign(marks,{ticks:[1,1,1,1],right:[0,1,2,3],parallel:opposite});break;
 case 'rectangle':{const w=1.5+0.15*(v%3);pts=[[0,0],[w,0],[w,0.85],[0,0.85]];Object.assign(marks,{ticks:opposite,right:[0,1,2,3],parallel:opposite});break;}
 case 'rhombus':{const t=rad(55+10*(v%3));pts=[[0,0],[1,0],[1+Math.cos(t),Math.sin(t)],[Math.cos(t),Math.sin(t)]];Object.assign(marks,{ticks:[1,1,1,1],arcs:opposite,parallel:opposite});break;}
 case 'parallelogram':{const t=rad(58+8*(v%3)),a=1.5,b=0.85+0.1*(v%2);pts=[[0,0],[a,0],[a+b*Math.cos(t),b*Math.sin(t)],[b*Math.cos(t),b*Math.sin(t)]];Object.assign(marks,{ticks:opposite,arcs:opposite,parallel:opposite});break;}
 case 'trapezoid':
  if(v%2){pts=[[0,0],[1.8,0],[1.1+0.1*(v%3),0.9],[0,0.9]];Object.assign(marks,{right:[0,3],parallel:[1,0,1,0]});}
  else {pts=[[0,0],[1.8,0],[1.35,0.85],[0.25+0.1*(v%3),0.85]];Object.assign(marks,{parallel:[1,0,1,0]});}
  break;
 default:pts=[[0,0],[1.7,0.35],[1.1,1.05],[0.3,0.7]];if(v%2)pts=pts.map(([x,y])=>[-x,y]);
 }
 return {...blank(rotate(pts,f.turn)),...marks};
}

export const markedPolygon=(f:FigureSpec):Marked|null=>f.kind==='ngon'?ngon(f):f.kind==='triangle'?triangle(f):f.kind==='quad'?quad(f):null;
