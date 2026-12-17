import type { UnitId } from './units';
export type Mode = 'quick'|'standard'|'test';
export type Status = 'Not Assessed'|'Needs Practice'|'Developing'|'Proficient'|'Mastered';
export interface Skill { unit?:UnitId; id:string; group:string; name:string; nextStep:string; }
export interface Question { id:string; skill:string; difficulty:1|2|3|4|5; kind:'numeric'|'choice'; family:string; text:string; expression?:string; answer:string; equivalents:string[]; choices?:string[]; solution:string; hint:string; misconceptions:Record<string,string>; estimatedSeconds:number; format?:string; source?:string; figure?:FigureSpec; proof:{op:'add'|'sub'|'identity'|'round'|'science'|'multiply'|'divide'|'geometry'|'history'|'testskills'; values:number[]; result:number; operands?:string[]; exact?:string}; }
export interface Response { question:Question; answers:string[]; correct:boolean; firstCorrect:boolean; independent:boolean; hinted:boolean; seconds:number; at:number; error:string; work:string; }
export interface Session { unit?:UnitId; id:string; mode:Mode; diagnostic:boolean; target:string[]; questions:Question[]; responses:Response[]; startedAt:number; endedAt?:number; early?:boolean; draft:{answer:string; work:string; hinted:boolean; answers:string[]; elapsed:number; revealed?:boolean; firstHinted?:boolean}; }
export interface Progress { selectedUnit?:UnitId; paused?:Session[]; version:1; sessions:Session[]; active:Session|null; xp:number; sound:boolean; }
export interface Evidence { skill:Skill; status:Status; total:number; independent:number; successes:number; accuracy:number|null; recent:number|null; highest:number; sessions:number; stale:boolean; errors:[string,number][]; avgSeconds:number; }
// Geometry figures are stored as small semantic specs (integers and names only) so a saved
// question regenerates to identical JSON; components/Figure.tsx turns them into SVG.
export type SolidName='cube'|'rectangular prism'|'triangular prism'|'pentagonal prism'|'hexagonal prism'|'triangular pyramid'|'square pyramid'|'pentagonal pyramid'|'hexagonal pyramid'|'cone'|'cylinder'|'sphere';
export type QuadType='quadrilateral'|'trapezoid'|'parallelogram'|'rectangle'|'rhombus'|'square';
export type FigureSpec=
 | {kind:'ngon'; alt:string; n:number; style:'regular'|'irregular'|'concave'|'equilateral'|'equiangular'; variant:number}
 | {kind:'triangle'; alt:string; sides?:[number,number,number]; unit?:string; angles?:[number,number,number]; ticks?:boolean; hideAngles?:boolean; turn?:number}
 | {kind:'quad'; alt:string; type:QuadType; variant:number; turn:number}
 | {kind:'solid'; alt:string; solid:SolidName; pose:number}
 | {kind:'cubes'; alt:string; cubes:[number,number,number][]}
 | {kind:'box'; alt:string; l:number; w:number; h:number; dims?:[string,string,string]; note?:string; label?:string; layers?:number; plain?:boolean}
 | {kind:'composite'; alt:string; d:number; tiers:[number,number][]; unit:string; show:'all'|'missing-w'|'missing-h'}
 | {kind:'hierarchy'; alt:string; nodes:{label:string; blank?:boolean}[]}
 | {kind:'group'; alt:string; items:{label:string; figure:FigureSpec}[]};
