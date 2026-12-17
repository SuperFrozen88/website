import type { ReactNode } from 'react';
import type { FigureSpec, SolidName } from '../engine/types';
import { markedPolygon, type Marked, type P } from '../engine/figure-geometry';
// Draws the semantic geometry specs from engine/geometry.ts as plain SVG, in the style of the
// textbook pages: dark outlines on a light card, tick marks, arcs, right-angle squares, arrow
// marks for parallel sides, and dashed hidden edges on solids.
const INK='#1d2433',FILL='#e8f0ff',SOFT='#f6f9ff',SIDE='#c3d4f2',SHADE='#9fb6dd';
type Box={x0:number;y0:number;x1:number;y1:number};
class Canvas {
 items:ReactNode[]=[];box:Box={x0:Infinity,y0:Infinity,x1:-Infinity,y1:-Infinity};
 track(x:number,y:number,pad=0){this.box={x0:Math.min(this.box.x0,x-pad),y0:Math.min(this.box.y0,y-pad),x1:Math.max(this.box.x1,x+pad),y1:Math.max(this.box.y1,y+pad)};}
 add(node:ReactNode,...pts:P[]){this.items.push(node);pts.forEach(([x,y])=>this.track(x,y));}
 text(x:number,y:number,s:string,anchor:'start'|'middle'|'end'='middle',size=12){if(!s)return;this.items.push(<text key={this.items.length} x={x} y={y} fontSize={size} textAnchor={anchor} dominantBaseline="middle" fill={INK} fontFamily="inherit" fontWeight={600}>{s}</text>);const w=s.length*size*0.58;this.track(anchor==='start'?x+w:anchor==='end'?x-w:x+w/2,y,size*0.7);this.track(anchor==='start'?x:anchor==='end'?x:x-w/2,y,size*0.7);}
 svg(alt:string,maxWidth=300){const pad=8,{x0,y0,x1,y1}=this.box,w=x1-x0+2*pad,h=y1-y0+2*pad;return <svg role="img" aria-label={alt} viewBox={`${x0-pad} ${y0-pad} ${w} ${h}`} style={{width:'100%',maxWidth:Math.min(maxWidth,w*1.6),maxHeight:240}}>{this.items}</svg>;}
}
const path=(pts:P[],close=true)=>'M'+pts.map(([x,y])=>`${x.toFixed(1)} ${y.toFixed(1)}`).join('L')+(close?'Z':'');
const sub=(a:P,b:P):P=>[a[0]-b[0],a[1]-b[1]],add=(a:P,b:P):P=>[a[0]+b[0],a[1]+b[1]],mul=(a:P,s:number):P=>[a[0]*s,a[1]*s];
const norm=(a:P):P=>{const l=Math.hypot(a[0],a[1])||1;return [a[0]/l,a[1]/l];};

function drawMarked(c:Canvas,m:Marked){
 // Scale into screen space (y down) so marks have a constant pixel size.
 const xs=m.points.map(p=>p[0]),ys=m.points.map(p=>p[1]),span=Math.max(Math.max(...xs)-Math.min(...xs),(Math.max(...ys)-Math.min(...ys))*1.35,0.001),s=190/span;
 const pts=m.points.map(([x,y])=>[x*s,-y*s] as P),n=pts.length;
 const centroid=mul(pts.reduce((a,b)=>add(a,b),[0,0] as P),1/n);
 c.add(<path key="shape" d={path(pts)} fill={FILL} stroke={INK} strokeWidth={2} strokeLinejoin="round"/>,...pts);
 pts.forEach((a,i)=>{
  const b=pts[(i+1)%n],d=norm(sub(b,a)),nrm:P=[-d[1],d[0]],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const both=m.ticks[i]&&m.parallel[i];
  const tickAt=add(a,mul(d,len*(both?0.64:0.5)));
  for(let j=0;j<m.ticks[i];j++){const o=add(tickAt,mul(d,(j-(m.ticks[i]-1)/2)*5));c.add(<path key={`t${i}${j}`} d={path([add(o,mul(nrm,-6)),add(o,mul(nrm,6))],false)} stroke={INK} strokeWidth={1.6}/>);}
  if(m.parallel[i]){
   const dir:P=d[0]>1e-6||(Math.abs(d[0])<=1e-6&&d[1]<0)?d:mul(d,-1),pn:P=[-dir[1],dir[0]],at=add(a,mul(d,len*(both?0.36:0.5)));
   for(let j=0;j<m.parallel[i];j++){const tip=add(at,mul(dir,(j-(m.parallel[i]-1)/2)*7+3));c.add(<path key={`p${i}${j}`} d={path([add(add(tip,mul(dir,-6)),mul(pn,5)),tip,add(add(tip,mul(dir,-6)),mul(pn,-5))],false)} fill="none" stroke={INK} strokeWidth={1.6} strokeLinejoin="round"/>);}
  }
  if(m.sideLabels[i]){const mid=add(a,mul(d,len/2)),out=Math.sign((mid[0]-centroid[0])*nrm[0]+(mid[1]-centroid[1])*nrm[1])||1,at=add(mid,mul(nrm,out*15));c.text(at[0],at[1],m.sideLabels[i],Math.abs(nrm[0])>0.8?(nrm[0]*out>0?'start':'end'):'middle');}
 });
 pts.forEach((v,i)=>{
  const u1=norm(sub(pts[(i+n-1)%n],v)),u2=norm(sub(pts[(i+1)%n],v)),cross=u1[0]*u2[1]-u1[1]*u2[0];
  if(m.right.includes(i)){const q=11;c.add(<path key={`r${i}`} d={path([add(v,mul(u1,q)),add(add(v,mul(u1,q)),mul(u2,q)),add(v,mul(u2,q))],false)} fill="none" stroke={INK} strokeWidth={1.5}/>);}
  for(let j=0;j<m.arcs[i];j++){const r=11+j*4,p1=add(v,mul(u1,r)),p2=add(v,mul(u2,r));c.add(<path key={`a${i}${j}`} d={`M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}A${r} ${r} 0 0 ${cross>0?1:0} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`} fill="none" stroke={INK} strokeWidth={1.4}/>);}
  if(m.angleLabels[i]){const bis=norm(add(u1,u2)),at=add(v,mul(bis,30));c.text(at[0],at[1],m.angleLabels[i],'middle',11);}
 });
}

// Solids: build a convex polyhedron, rotate it, and dash every edge whose faces all face away.
type V3=[number,number,number];
function polyhedron(solid:SolidName,pose:number):{v:V3[];f:number[][];end:boolean}|null{
 const ring=(n:number,r:number,y:number,offset:number,sz=1):V3[]=>Array.from({length:n},(_,i)=>{const a=(offset+i*360/n)*Math.PI/180;return [r*Math.cos(a),y,r*Math.sin(a)*sz];});
 const base:{[k:string]:[number,number,number,number]}={'triangular':[3,1.05,260,1],'pentagonal':[5,1,90,1],'hexagonal':[6,1,0,1],'square':[4,1.05,45,1],'rectangular':[4,1.15,45,0.55]};
 const [shape,kind]=solid==='cube'?['square','prism']:solid.split(' ');
 if(kind!=='prism'&&kind!=='pyramid')return null;
 const [n,r,offset,squash]=base[shape];
 const sides=(k:number)=>Array.from({length:k},(_,i)=>[i,(i+1)%k,k+(i+1)%k,k+i]);
 if(kind==='pyramid'){const v=[...ring(n,r,0,offset,squash),[0,1.55,0] as V3];return {v,f:[Array.from({length:n},(_,i)=>i),...Array.from({length:n},(_,i)=>[i,(i+1)%n,n])],end:false};}
 // Triangular prisms always lie on a side with a base facing the viewer, like the textbook drawings,
 // and so do pentagonal and hexagonal prisms in pose 2. Other prisms stand on a base.
 if(shape==='triangular'||(pose===2&&(shape==='pentagonal'||shape==='hexagonal'))){
  const start=270-180/n,face=(z:number):V3[]=>Array.from({length:n},(_,i)=>{const a=(start+i*360/n)*Math.PI/180;return [r*Math.cos(a),r*Math.sin(a),z];});
  return {v:[...face(0),...face(n===3?1.5:1.6)],f:[Array.from({length:n},(_,i)=>i),Array.from({length:n},(_,i)=>n+i),...sides(n)],end:true};
 }
 const height=solid==='cube'?1.48:solid==='rectangular prism'?0.95:1.35;
 return {v:[...ring(n,r,0,offset,squash),...ring(n,r,height,offset,squash)],f:[Array.from({length:n},(_,i)=>i),Array.from({length:n},(_,i)=>n+i),...sides(n)],end:false};
}
function drawSolid(c:Canvas,solid:SolidName,pose:number){
 const model=polyhedron(solid,pose);
 if(!model)return drawCurved(c,solid,pose);
 const yaw=(model.end?[32,-34,40]:[24,-32,38])[pose%3]*Math.PI/180,pitch=22*Math.PI/180,S=70;
 const rot=([x,y,z]:V3):V3=>{const x1=x*Math.cos(yaw)+z*Math.sin(yaw),z1=-x*Math.sin(yaw)+z*Math.cos(yaw);return [x1,y*Math.cos(pitch)+z1*Math.sin(pitch),-y*Math.sin(pitch)+z1*Math.cos(pitch)];};
 const R=model.v.map(rot),scr=R.map(([x,y]):P=>[x*S,-y*S]);
 const center=R.reduce((a,p)=>[a[0]+p[0]/R.length,a[1]+p[1]/R.length,a[2]+p[2]/R.length],[0,0,0] as V3);
 const front=model.f.map(face=>{const [a,b,d]=face.map(i=>R[i]);const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let nz=u[0]*w[1]-u[1]*w[0];const cz=[0,1,2].map(k=>face.reduce((s,i)=>s+R[i][k],0)/face.length);const out=(u[1]*w[2]-u[2]*w[1])*(cz[0]-center[0])+(u[2]*w[0]-u[0]*w[2])*(cz[1]-center[1])+nz*(cz[2]-center[2]);if(out<0)nz=-nz;return nz<0;});
 model.f.forEach((face,i)=>{if(front[i]){const up=face.reduce((s,j)=>s+R[j][1],0)/face.length;c.add(<path key={`f${i}`} d={path(face.map(j=>scr[j]))} fill={up>center[1]+0.3?SOFT:i%2?FILL:SIDE} stroke="none"/>,...face.map(j=>scr[j]));}});
 const edges=new Map<string,{a:number;b:number;visible:boolean}>();
 model.f.forEach((face,i)=>face.forEach((a,j)=>{const b=face[(j+1)%face.length],key=[a,b].sort().join('-'),e=edges.get(key);edges.set(key,{a,b,visible:(e?.visible||false)||front[i]});}));
 [...edges.values()].sort((x,y)=>Number(x.visible)-Number(y.visible)).forEach(({a,b,visible},i)=>c.add(<path key={`e${i}`} d={path([scr[a],scr[b]],false)} stroke={INK} strokeWidth={visible?2:1.4} strokeDasharray={visible?undefined:'5 4'} strokeLinecap="round"/>));
}
function drawCurved(c:Canvas,solid:SolidName,pose:number){
 const rx=52,ry=15,h=110,half=(cx:number,cy:number,upper:boolean,dashed:boolean,key:string)=><path key={key} d={`M${cx-rx} ${cy}A${rx} ${ry} 0 0 ${upper?1:0} ${cx+rx} ${cy}`} fill="none" stroke={INK} strokeWidth={dashed?1.4:2} strokeDasharray={dashed?'5 4':undefined}/>;
 const parts:ReactNode[]=[];let pts:P[]=[];
 if(solid==='sphere'){const r=62;parts.push(<circle key="s" cx={0} cy={0} r={r} fill={FILL} stroke={INK} strokeWidth={2}/>,<path key="u" d={`M${-r} 0A${r} 17 0 0 1 ${r} 0`} fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="5 4"/>,<path key="l" d={`M${-r} 0A${r} 17 0 0 0 ${r} 0`} fill="none" stroke={INK} strokeWidth={1.6}/>);pts=[[-r,-r],[r,r]];}
 else if(solid==='cylinder'){parts.push(<path key="b" d={`M${-rx} 0L${-rx} ${h}A${rx} ${ry} 0 0 0 ${rx} ${h}L${rx} 0Z`} fill={FILL} stroke="none"/>,<ellipse key="t" cx={0} cy={0} rx={rx} ry={ry} fill={SOFT} stroke={INK} strokeWidth={2}/>,<path key="sl" d={`M${-rx} 0L${-rx} ${h}M${rx} 0L${rx} ${h}`} stroke={INK} strokeWidth={2}/>,half(0,h,true,true,'bu'),half(0,h,false,false,'bl'));pts=[[-rx,-ry],[rx,h+ry]];}
 else if(pose%3===1){parts.push(<path key="c" d={`M${-rx} 0L0 ${h}L${rx} 0Z`} fill={FILL} stroke={INK} strokeWidth={2} strokeLinejoin="round"/>,<ellipse key="t" cx={0} cy={0} rx={rx} ry={ry} fill={SOFT} stroke={INK} strokeWidth={2}/>);pts=[[-rx,-ry],[rx,h]];}
 else {parts.push(<path key="c" d={`M${-rx} ${h}L0 0L${rx} ${h}A${rx} ${ry} 0 0 1 ${-rx} ${h}Z`} fill={FILL} stroke={INK} strokeWidth={2} strokeLinejoin="round"/>,half(0,h,true,true,'bu'),half(0,h,false,false,'bl'));pts=[[-rx,0],[rx,h+ry]];}
 // Pose 2 lays a cylinder or cone on its side, like the textbook’s sideways figures.
 const turn=pose%3===2&&solid!=='sphere'?(solid==='cone'?90:-90):0;
 c.add(<g key="curved" transform={turn?`rotate(${turn})`:undefined}>{parts}</g>,...(turn?pts.flatMap(([x,y]):P[]=>[[turn>0?-y:y,turn>0?x:-x]]):pts));
}

function drawCubes(c:Canvas,cubes:[number,number,number][]){
 const S=26,p=(x:number,y:number,z:number):P=>[x*S+y*S*0.5,-z*S-y*S*0.4];
 [...cubes].sort((a,b)=>b[1]-a[1]||a[0]-b[0]||a[2]-b[2]).forEach(([x,y,z],i)=>{
  const front=[p(x,y,z),p(x+1,y,z),p(x+1,y,z+1),p(x,y,z+1)],top=[p(x,y,z+1),p(x+1,y,z+1),p(x+1,y+1,z+1),p(x,y+1,z+1)],right=[p(x+1,y,z),p(x+1,y+1,z),p(x+1,y+1,z+1),p(x+1,y,z+1)];
  c.add(<g key={i} stroke={INK} strokeWidth={1.3} strokeLinejoin="round"><path d={path(right)} fill={SHADE}/><path d={path(top)} fill={SOFT}/><path d={path(front)} fill={SIDE}/></g>,...front,...top,...right);
 });
}

function drawBox(c:Canvas,f:Extract<FigureSpec,{kind:'box'}>){
 const S=Math.min(24,200/Math.max(f.l*(f.label?1.7:1)+f.w*0.45,f.h+f.w*0.35)),cw=f.label?S*1.7:S,ch=S,dx=S*0.45,dy=S*0.35,L=f.l*cw,H=f.h*ch,Wx=f.w*dx,Wy=f.w*dy;
 const filled=f.layers??f.h,FH=filled*ch,key=(s:string)=>`${s}${c.items.length}`;
 const face=(pts:P[],fill:string)=>c.add(<path key={key('f')} d={path(pts)} fill={fill} stroke={INK} strokeWidth={1.8} strokeLinejoin="round"/>,...pts);
 const line=(a:P,b:P,w=1)=>c.add(<path key={key('l')} d={path([a,b],false)} stroke={INK} strokeWidth={w}/>);
 if(filled<f.h){face([[0,0],[L,0],[L,-H],[0,-H]],'none');face([[0,-H],[L,-H],[L+Wx,-H-Wy],[Wx,-H-Wy]],'none');face([[L,0],[L+Wx,-Wy],[L+Wx,-H-Wy],[L,-H]],'none');}
 face([[0,0],[L,0],[L,-FH],[0,-FH]],SIDE);face([[0,-FH],[L,-FH],[L+Wx,-FH-Wy],[Wx,-FH-Wy]],SOFT);face([[L,0],[L+Wx,-Wy],[L+Wx,-FH-Wy],[L,-FH]],SHADE);
 if(!f.plain){
  for(let i=1;i<f.l;i++){line([i*cw,0],[i*cw,-FH]);line([i*cw,-FH],[i*cw+Wx,-FH-Wy]);}
  for(let j=1;j<filled;j++){line([0,-j*ch],[L,-j*ch]);line([L,-j*ch],[L+Wx,-j*ch-Wy]);}
  for(let j=1;j<f.w;j++){line([j*dx,-FH-j*dy],[L+j*dx,-FH-j*dy]);line([L+j*dx,-j*dy],[L+j*dx,-FH-j*dy]);}
 } else {
  const dash=(a:P,b:P)=>c.add(<path key={key('d')} d={path([a,b],false)} stroke={INK} strokeWidth={1.1} strokeDasharray="4 4" strokeOpacity={0.55}/>);
  dash([0,0],[Wx,-Wy]);dash([Wx,-Wy],[L+Wx,-Wy]);dash([Wx,-Wy],[Wx,-H-Wy]);
 }
 if(f.label)for(let i=0;i<f.l;i++)for(let j=0;j<filled;j++)c.text(i*cw+cw/2,-j*ch-ch/2,f.label,'middle',Math.min(9,cw/(f.label.length*0.72)));
 if(f.dims){c.text(L/2,16,f.dims[0]);c.text(L+Wx/2+8,-Wy/2+8,f.dims[1],'start');if(f.dims[2])c.text(L+Wx+7,-H/2-Wy,f.dims[2],'start');}
}

function drawComposite(c:Canvas,f:Extract<FigureSpec,{kind:'composite'}>){
 const k=f.tiers.length,W=f.tiers[0][0],zs=[0];
 for(const [,h] of f.tiers)zs.push(zs.at(-1)!+h);
 const H=zs[k],S=Math.min(22,190/Math.max(W+f.d*0.48,H+f.d*0.38)),dx=S*0.48,dy=S*0.38;
 const p=(x:number,y:number,z:number):P=>[x*S+y*dx,-z*S-y*dy],lbl=(n:number)=>`${n} ${f.unit}`;
 const face=(pts:P[],fill:string)=>c.add(<path key={`cf${c.items.length}`} d={path(pts)} fill={fill} stroke={INK} strokeWidth={1.8} strokeLinejoin="round"/>,...pts);
 const front:P[]=[p(0,0,0),p(W,0,0)];
 for(let i=0;i<k;i++){const [w]=f.tiers[i],nextW=f.tiers[i+1]?.[0]??0;front.push(p(w,0,zs[i+1]),p(nextW,0,zs[i+1]));}
 face(front,SIDE);
 for(let i=0;i<k;i++){
  const [w]=f.tiers[i],nextW=f.tiers[i+1]?.[0]??0,z0=zs[i],z1=zs[i+1];
  face([p(w,0,z0),p(w,f.d,z0),p(w,f.d,z1),p(w,0,z1)],SHADE);
  face([p(nextW,0,z1),p(w,0,z1),p(w,f.d,z1),p(nextW,f.d,z1)],SOFT);
 }
 c.text(W*S/2,16,lbl(W));
 c.text(-10,-H*S/2,lbl(H),'end');
 const dm=p(W,f.d/2,0);c.text(dm[0]+8,dm[1]+10,lbl(f.d),'start');
 const topW=f.tiers[k-1][0],tm=p(topW/2,f.d,H);c.text(tm[0],tm[1]-12,lbl(topW));
 const sz=k===3?11:12;
 for(let i=0;i<k;i++){
  const [w,h]=f.tiers[i],zMid=(zs[i]+zs[i+1])/2;
  if(!(k===2&&i===1&&f.show==='missing-h')){const rm=p(w,f.d,zMid);c.text(rm[0]+8,rm[1],lbl(h),'start',sz);}
  if(i<k-1){
   const nextW=f.tiers[i+1][0],ledge=w-nextW;
   if(!(k===2&&f.show==='missing-w')){const lm=p(nextW+ledge/2,f.d/2,zs[i+1]);c.text(lm[0],lm[1],lbl(ledge),'middle',11);}
  }
 }
}

function drawHierarchy(c:Canvas,f:Extract<FigureSpec,{kind:'hierarchy'}>){
 const bw=176,bh=32,gap=24;
 f.nodes.forEach((node,i)=>{
  const y=i*(bh+gap),blankSlot=node.startsWith('?'),label=blankSlot?node.slice(1).trim():node;
  c.add(<rect key={`hb${i}`} x={-bw/2} y={y} width={bw} height={bh} rx={8} fill={blankSlot?SOFT:FILL} stroke={INK} strokeWidth={blankSlot?1.8:2} strokeDasharray={blankSlot?'5 4':undefined}/>,[-bw/2,y],[bw/2,y+bh]);
  c.text(0,y+bh/2,label,'middle',13);
  if(i<f.nodes.length-1){
   const y0=y+bh+2,y1=y+bh+gap-2;
   c.add(<path key={`ha${i}`} d={`M0 ${y0}L0 ${y1}M-5 ${y1-6}L0 ${y1}L5 ${y1-6}`} fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>,[-5,y0],[5,y1]);
  }
 });
}

function render(spec:FigureSpec):ReactNode{
 if(spec.kind==='group')return spec.items.map(item=><div key={item.label} className="geo-figure-item">{render(item.figure)}<span>{item.label}</span>{item.figure.kind==='box'&&item.figure.note&&<small>{item.figure.note}</small>}</div>);
 const c=new Canvas();
 if(spec.kind==='solid')drawSolid(c,spec.solid,spec.pose);
 else if(spec.kind==='cubes')drawCubes(c,spec.cubes);
 else if(spec.kind==='box')drawBox(c,spec);
 else if(spec.kind==='composite')drawComposite(c,spec);
 else if(spec.kind==='hierarchy')drawHierarchy(c,spec);
 else drawMarked(c,markedPolygon(spec)!);
 return c.svg(spec.alt,spec.kind==='box'||spec.kind==='cubes'||spec.kind==='composite'?320:280);
}
export function GeometryFigure({figure}:{figure:FigureSpec}){
 return <figure className={`geo-figure ${figure.kind==='group'?'geo-figure-group':''}`} {...(figure.kind==='group'?{role:'group','aria-label':figure.alt}:{})}>{render(figure)}{figure.kind==='box'&&figure.note&&<figcaption>{figure.note}</figcaption>}</figure>;
}
