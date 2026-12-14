import type { FigureSpec, Question, QuadType, Skill, SolidName } from './types';
import type { Unit } from './units';
// Scope: family-supplied Go Math! Grade 5 Chapter 11 pages (December 13, 2026): Lessons 11.1–11.7
// practice and Lesson Check pages plus the Mid-Chapter Checkpoint. Spiral Review items on those
// pages belong to other chapters and are not practiced here. Questions are original.
// Note: this book defines a trapezoid as having EXACTLY one pair of parallel sides
// (p. 476B gives “A trapezoid” for exactly one pair, and the checked p. 482 answer for a square lists no trapezoid).
// Every classification below follows that.
const definitions=[
 ['polygons','Polygons','Name polygons','Count the sides or vertices: 3 triangle, 4 quadrilateral, 5 pentagon, 6 hexagon, 7 heptagon, 8 octagon, 9 nonagon, 10 decagon.'],
 ['regular','Polygons','Regular or not regular','A regular polygon needs BOTH all sides congruent and all angles congruent. Check the tick marks and the angle marks.'],
 ['tri-sides','Triangles','Classify triangles by sides','Compare side lengths or tick marks: no congruent sides is scalene, two is isosceles, three is equilateral.'],
 ['tri-angles','Triangles','Classify triangles by angles','Find the largest angle (the three angles add to 180°): less than 90° acute, exactly 90° right, more than 90° obtuse.'],
 ['quads','Quadrilaterals','Classify quadrilaterals','Check parallel sides first, then right angles and congruent sides. Name every category that fits.'],
 ['quad-rules','Quadrilaterals','Always, sometimes, or never','Test the statement on squares, rectangles, rhombuses, parallelograms, and trapezoids before deciding.'],
 ['solids','Solid figures','Name solid figures','Look at the bases: polygons with flat faces make prisms and pyramids; curved surfaces make cylinders, cones, and spheres.'],
 ['solid-parts','Solid figures','Faces, edges & vertices','A prism has 2 bases and rectangle lateral faces; a pyramid has 1 base and triangle lateral faces that meet at a vertex.'],
 ['cubes','Unit cubes','Count unit cubes','Count by columns or by layers so no cube is missed or counted twice; compare totals with <, >, or =.'],
 ['volume','Volume','Understand volume','Find the cubes in one layer, multiply by the number of layers, and name the cubic unit.'],
 ['estimate','Volume','Estimate volume','Count the small boxes that fill the big box (front × rows deep), then multiply by one box’s volume.'],
 ['vocab','Vocabulary','Geometry vocabulary','Match congruent, polygon, regular polygon, polyhedron, base, lateral face, unit cube, and volume to their meanings.'],
] as const;
export const geometrySkills:Skill[]=definitions.map(([id,group,name,nextStep])=>({unit:'geometry',id:`geo-${id}`,group,name,nextStep}));

const NAMES=['','','','triangle','quadrilateral','pentagon','hexagon','heptagon','octagon','nonagon','decagon'];
const cap=(s:string)=>s[0].toUpperCase()+s.slice(1);
const an=(w:string)=>/^[aeiou]/i.test(w)?`an ${w}`:`a ${w}`;
const at=<T,>(list:readonly T[],i:number):T=>list[((i%list.length)+list.length)%list.length];
const near=(n:number)=>[n+1,n-1,n+2,n-2,n+3].filter(m=>m>=3&&m<=10).slice(0,3);
const sum=(xs:number[])=>xs.reduce((a,b)=>a+b,0);

// Triangles. Side sets list the longest side last (it is drawn as the base).
type SideClass='scalene'|'isosceles'|'equilateral';
const SIDE_SETS:Record<SideClass,[number,number,number][]>={
 scalene:[[5,7,9],[6,8,10],[4,6,7],[8,11,15],[12,16,20],[7,10,12]],
 isosceles:[[7,7,10],[6,10,10],[8,8,12],[5,9,9],[10,13,13],[9,9,14]],
 equilateral:[[6,6,6],[9,9,9],[4,4,4],[11,11,11],[15,15,15],[8,8,8]],
};
const SIDE_CLASSES:SideClass[]=['scalene','isosceles','equilateral'];
const LENGTH_UNITS=['cm','mm','in.','ft','m'];
const sideClass=([a,b,c]:number[]):SideClass=>a===b&&b===c?'equilateral':a===b||b===c||a===c?'isosceles':'scalene';
const sideReason=(s:number[],u:string)=>{const c=sideClass(s);if(c==='equilateral')return `All three sides are ${s[0]} ${u}`;if(c==='isosceles'){const x=s.find((v,i)=>s.indexOf(v)!==i)!;return `Two sides are both ${x} ${u}, and the third side is different`;}return 'None of the side lengths are equal';};
type AngleClass='acute'|'right'|'obtuse';
const ANGLE_SETS:Record<AngleClass,[number,number,number][]>={
 acute:[[46,62,72],[40,70,70],[60,60,60],[35,70,75],[50,58,72],[44,64,72]],
 right:[[37,53,90],[30,60,90],[45,45,90],[24,66,90],[42,48,90],[28,62,90]],
 obtuse:[[24,49,107],[30,30,120],[22,40,118],[25,45,110],[31,31,118],[20,35,125]],
};
const ANGLE_CLASSES:AngleClass[]=['acute','right','obtuse'];
const angleClass=(max:number):AngleClass=>max<90?'acute':max===90?'right':'obtuse';
const angleReason=(max:number)=>max<90?`All three angles are less than 90° (the largest is ${max}°)`:max===90?'It has one right angle (90°)':`It has one angle greater than 90° (${max}°)`;

// Quadrilaterals, using this book’s exclusive trapezoid (exactly one pair of parallel sides).
const QUADS:QuadType[]=['quadrilateral','trapezoid','parallelogram','rectangle','rhombus','square'];
const QUAD_NAMES:Record<QuadType,string[]>={
 quadrilateral:['quadrilateral'],trapezoid:['quadrilateral','trapezoid'],parallelogram:['quadrilateral','parallelogram'],
 rectangle:['quadrilateral','parallelogram','rectangle'],rhombus:['quadrilateral','parallelogram','rhombus'],square:['quadrilateral','parallelogram','rectangle','rhombus','square'],
};
const QUAD_WHY:Record<QuadType,string>={
 quadrilateral:'It has 4 sides, so it is a quadrilateral. None of its sides are parallel, so there is no other classification.',
 trapezoid:'It has 4 sides, so it is a quadrilateral. It has exactly one pair of parallel sides, so it is a trapezoid. With only one pair, it is not a parallelogram.',
 parallelogram:'It has 4 sides and two pairs of parallel sides, so it is a quadrilateral and a parallelogram. It has no right angles and its sides are not all congruent, so it is not a rectangle or a rhombus.',
 rectangle:'It has 4 sides, two pairs of parallel sides (parallelogram), and four right angles (rectangle). Its sides are not all congruent, so it is not a rhombus or a square.',
 rhombus:'It has 4 sides, two pairs of parallel sides (parallelogram), and four congruent sides (rhombus). It has no right angles, so it is not a rectangle or a square.',
 square:'It has 4 sides, two pairs of parallel sides (parallelogram), four right angles (rectangle), and four congruent sides (rhombus). A figure that is both a rectangle and a rhombus is a square.',
};
const QUAD_ALT:Record<QuadType,string>={
 quadrilateral:'A four-sided figure with no arrow marks, no tick marks, and no right-angle marks',
 trapezoid:'A four-sided figure with arrow marks on its top and bottom sides only',
 parallelogram:'A slanted four-sided figure; both pairs of opposite sides have arrow marks, the long and short sides have different tick marks, and there are no right-angle marks',
 rectangle:'A four-sided figure with four right-angle marks; both pairs of opposite sides have arrow marks, and the long and short sides have different tick marks',
 rhombus:'A slanted four-sided figure with one tick mark on every side, arrow marks on both pairs of opposite sides, and no right-angle marks',
 square:'A four-sided figure with one tick mark on every side, arrow marks on both pairs of opposite sides, and four right-angle marks',
};
const QUAD_TEXT:Record<QuadType,string>={
 quadrilateral:'A four-sided figure has no parallel sides.',
 trapezoid:'A quadrilateral has exactly one pair of parallel sides.',
 parallelogram:'A quadrilateral has two pairs of parallel sides. It has no right angles, and its sides are not all congruent.',
 rectangle:'A quadrilateral has two pairs of parallel sides and four right angles. Its sides are not all congruent.',
 rhombus:'A quadrilateral has two pairs of parallel sides and four congruent sides. It has no right angles.',
 square:'A quadrilateral has four congruent sides and four right angles.',
};
const list=(names:string[])=>cap(names.join(', '));
function quadChoices(type:QuadType):string[]{
 const correct=QUAD_NAMES[type];
 const candidates=[...QUADS.filter(t=>t!==type).map(t=>QUAD_NAMES[t]),...correct.slice(1).map(drop=>correct.filter(n=>n!==drop)),...(correct.includes('parallelogram')?[[...correct,'trapezoid']]:[])];
 const diff=(xs:string[])=>xs.filter(n=>!correct.includes(n)).length+correct.filter(n=>!xs.includes(n)).length;
 return [...new Set(candidates.filter(c=>c.length).sort((a,b)=>diff(a)-diff(b)||list(a).localeCompare(list(b))).map(list))].filter(s=>s!==list(correct)).slice(0,3);
}
const QUAD_RULES:[string,'always'|'sometimes'|'never',string][]=[
 ['A rhombus ___ has four congruent angles.','sometimes','Only a rhombus that is also a square has four congruent (right) angles.'],
 ['Trapezoids are ___ parallelograms.','never','A trapezoid has exactly one pair of parallel sides, and a parallelogram has two pairs.'],
 ['The opposite sides of a parallelogram are ___ congruent.','always','Every parallelogram has two pairs of congruent opposite sides.'],
 ['A square is ___ a rhombus.','always','A square has four congruent sides, which is what a rhombus needs.'],
 ['A rectangle is ___ a square.','sometimes','Only a rectangle whose four sides are congruent is a square.'],
 ['A parallelogram ___ has four right angles.','sometimes','Rectangles and squares have four right angles; other parallelograms do not.'],
 ['A square is ___ a rectangle.','always','A square has two pairs of parallel sides and four right angles.'],
 ['A trapezoid ___ has three right angles.','never','If three angles are right angles, the fourth one is too, so both pairs of sides are parallel. That is a rectangle, not a trapezoid.'],
 ['A rectangle ___ has two pairs of parallel sides.','always','Every rectangle is a parallelogram.'],
 ['A quadrilateral is ___ a parallelogram.','sometimes','Some quadrilaterals have two pairs of parallel sides; trapezoids and many others do not.'],
 ['A square is ___ a regular quadrilateral.','always','A square has four congruent sides and four congruent angles.'],
 ['A rhombus ___ has four congruent sides.','always','Four congruent sides is what makes a quadrilateral a rhombus.'],
 ['A rectangle is ___ a trapezoid.','never','A rectangle has two pairs of parallel sides; a trapezoid has exactly one pair.'],
 ['A trapezoid ___ has two right angles.','sometimes','A right trapezoid has two right angles; other trapezoids have none.'],
 ['A parallelogram ___ has exactly one pair of parallel sides.','never','A parallelogram always has two pairs of parallel sides.'],
 ['A rhombus is ___ a parallelogram.','always','Both pairs of opposite sides of a rhombus are parallel.'],
];
const WORDS=['always','sometimes','never'] as const;
const fill=(s:string,word:string)=>s.replace('___',word);
type Claim={text:string;answer:string;wrong:string[]};
const QUAD_CLAIMS:Claim[]=[
 {text:'Kevin claims he can draw a trapezoid with three right angles. Is this possible?',answer:'No. If three angles are right angles, the fourth is too, so both pairs of sides are parallel. That makes a rectangle, not a trapezoid.',wrong:['Yes. A trapezoid can have any number of right angles.','Yes. A trapezoid only needs one pair of parallel sides.','No. A trapezoid can never have a right angle.']},
 {text:'Sam says, “If a figure is a square, then it is a regular quadrilateral.” Is Sam correct?',answer:'Yes. A square has four congruent sides and four congruent angles.',wrong:['No. Only triangles can be regular polygons.','No. A square is a rectangle, so it cannot be regular.','Yes. Every quadrilateral is a regular quadrilateral.']},
 {text:'Lena says every rectangle is a parallelogram. Is Lena correct?',answer:'Yes. A rectangle has two pairs of parallel sides.',wrong:['No. A parallelogram cannot have right angles.','No. A rectangle has only one pair of parallel sides.','Yes, but only when the rectangle is a square.']},
 {text:'Omar says a rhombus can have four right angles. Is this possible?',answer:'Yes. A rhombus with four right angles is a square.',wrong:['No. A rhombus never has right angles.','No. Only rectangles have right angles.','Yes. Every rhombus has four right angles.']},
 {text:'Priya says a trapezoid can also be a parallelogram. Is Priya correct?',answer:'No. A trapezoid has exactly one pair of parallel sides, and a parallelogram has two pairs.',wrong:['Yes. Both figures have parallel sides.','Yes, when the trapezoid has four right angles.','No. A trapezoid has no parallel sides.']},
 {text:'Jon says every rhombus is a square. Is Jon correct?',answer:'No. A rhombus has four congruent sides, but its angles do not have to be right angles.',wrong:['Yes. Both have four congruent sides.','Yes. Both are parallelograms.','No. A rhombus does not have four congruent sides.']},
];
const TRIANGLE_CLAIMS:Claim[]=[
 {text:'Mary says the pen for her horse is an acute right triangle. Is this possible?',answer:'No. A right triangle has a 90° angle, but every angle of an acute triangle is less than 90°.',wrong:['Yes. A triangle can have one acute angle and one right angle.','Yes, if the sides are all different lengths.','No. A triangle can never have a right angle.']},
 {text:'Karen says every equilateral triangle is acute. Is this true?',answer:'Yes. Each angle of an equilateral triangle measures 60°, which is less than 90°.',wrong:['No. An equilateral triangle is always a right triangle.','No. Some equilateral triangles are obtuse.','Yes, because all of its sides are short.']},
 {text:'Leo says a triangle can have only one acute angle. Is Leo correct?',answer:'No. Every triangle has at least two acute angles, because the three angles add to 180°.',wrong:['Yes. A right triangle has only one acute angle.','Yes. An obtuse triangle has only one acute angle.','No. Every triangle has exactly three acute angles.']},
 {text:'Ava says a triangle can have two right angles. Is Ava correct?',answer:'No. Two right angles already add to 180°, so there is nothing left for the third angle.',wrong:['Yes. A right isosceles triangle has two right angles.','Yes, if the third angle is very small.','No. A triangle cannot have any right angles.']},
 {text:'Ben says an isosceles triangle can be obtuse. Is Ben correct?',answer:'Yes. A triangle with angles of 30°, 30°, and 120° is isosceles and obtuse.',wrong:['No. Isosceles triangles are always acute.','No. Isosceles triangles are always right triangles.','Yes, but only if all three sides are congruent.']},
 {text:'Mia says a right triangle can be scalene. Is Mia correct?',answer:'Yes. A triangle with sides of 3, 4, and 5 inches has a right angle and no congruent sides.',wrong:['No. Every right triangle is isosceles.','No. A right triangle must have three congruent sides.','Yes, but only if it also has an obtuse angle.']},
];

// Solid figures.
type SolidInfo={cat:'prism'|'pyramid'|'cone'|'cylinder'|'sphere';n:number;desc:string;alt:string};
const SOLIDS:Record<SolidName,SolidInfo>={
 'cube':{cat:'prism',n:4,desc:'It has 6 congruent square faces.',alt:'A box-shaped solid whose faces are all the same size square (hidden edges dashed)'},
 'rectangular prism':{cat:'prism',n:4,desc:'It has 2 congruent rectangle bases and 4 rectangle lateral faces, and its faces are not all squares.',alt:'A box-shaped solid with rectangle faces (hidden edges dashed)'},
 'triangular prism':{cat:'prism',n:3,desc:'It has 2 congruent triangle bases and 3 rectangle lateral faces.',alt:'A solid with a triangle at each end joined by rectangles (hidden edges dashed)'},
 'pentagonal prism':{cat:'prism',n:5,desc:'It has 2 congruent pentagon bases and 5 rectangle lateral faces.',alt:'A solid with a five-sided figure at each end joined by rectangles (hidden edges dashed)'},
 'hexagonal prism':{cat:'prism',n:6,desc:'It has 2 congruent hexagon bases and 6 rectangle lateral faces.',alt:'A solid with a six-sided figure at each end joined by rectangles (hidden edges dashed)'},
 'triangular pyramid':{cat:'pyramid',n:3,desc:'It has 4 faces, and all of them are triangles.',alt:'A solid with a triangle base and triangle faces meeting at a point (hidden edges dashed)'},
 'square pyramid':{cat:'pyramid',n:4,desc:'It has 1 square base and 4 triangle lateral faces that meet at a vertex.',alt:'A solid with a square base and triangle faces meeting at a point (hidden edges dashed)'},
 'pentagonal pyramid':{cat:'pyramid',n:5,desc:'It has 1 pentagon base and 5 triangle lateral faces that meet at a vertex.',alt:'A solid with a five-sided base and triangle faces meeting at a point (hidden edges dashed)'},
 'hexagonal pyramid':{cat:'pyramid',n:6,desc:'It has 1 hexagon base and 6 triangle lateral faces that meet at a vertex.',alt:'A solid with a six-sided base and triangle faces meeting at a point (hidden edges dashed)'},
 'cone':{cat:'cone',n:0,desc:'It has 1 circular base and 1 curved surface that comes to a point.',alt:'A solid with one flat circle and a curved surface that narrows to a point'},
 'cylinder':{cat:'cylinder',n:0,desc:'It has 2 congruent circular bases and 1 curved surface.',alt:'A solid with a flat circle at each end joined by a curved surface'},
 'sphere':{cat:'sphere',n:0,desc:'It has no bases and 1 curved surface. Every point on it is the same distance from the center.',alt:'A round solid shaped like a ball'},
};
const SOLID_LIST=Object.keys(SOLIDS) as SolidName[];
const POLYHEDRA=SOLID_LIST.filter(s=>SOLIDS[s].n>0);
const BASE_ADJ=['','','','triangular','rectangular','pentagonal','hexagonal','heptagonal','octagonal'];
const BASE_NOUN=['','','','triangle','rectangle','pentagon','hexagon'];
const solidName=(cat:'prism'|'pyramid',n:number)=>`${cat==='pyramid'&&n===4?'square':BASE_ADJ[n]} ${cat}`;
function nearSolids(s:SolidName):string[]{
 const {cat,n}=SOLIDS[s];
 if(s==='cube')return ['Square pyramid','Rectangular pyramid','Triangular prism'];
 if(cat==='prism'||cat==='pyramid'){const other=cat==='prism'?'pyramid':'prism';const [m1,m2]=n===6?[5,4]:n===3?[4,5]:[n+1,n-1];return [solidName(other,n),solidName(cat,m1),solidName(cat,m2)].map(cap);}
 return ['Cone','Cylinder','Sphere','Square pyramid'].filter(x=>x.toLowerCase()!==s).slice(0,3);
}
function counts(s:SolidName){const {cat,n}=SOLIDS[s];return cat==='prism'?{faces:n+2,'lateral faces':n,bases:2,edges:3*n,vertices:2*n}:{faces:n+1,'lateral faces':n,bases:1,edges:2*n,vertices:n+1};}
function countWhy(s:SolidName){const {cat,n}=SOLIDS[s];const base=s==='cube'||s==='square pyramid'?'square':BASE_NOUN[n];
 return cat==='prism'?`A ${s} has 2 ${base} bases and ${n} ${s==='cube'?'square':'rectangle'} lateral faces, so ${n+2} faces. Each base has ${n} edges and ${n} more edges join the bases: ${n} + ${n} + ${n} = ${3*n} edges. Each base has ${n} vertices: ${2*n} vertices.`
 :`A ${s} has 1 ${base} base and ${n} triangle lateral faces, so ${n+1} faces. The base has ${n} edges and ${n} more edges rise to the top: ${2*n} edges. The base has ${n} vertices plus 1 at the top: ${n+1} vertices.`;}
const SOLID_CLAIMS:Claim[]=[
 {text:'Nanako said she drew a square pyramid and that all of its faces are triangles. Is this possible?',answer:'No. A square pyramid has a square base. Only its 4 lateral faces are triangles.',wrong:['Yes. Every face of a pyramid is a triangle.','Yes, if the pyramid is very tall.','No. A square pyramid has no triangle faces.']},
 {text:'Eli says a cylinder is a prism because it has two congruent bases. Is Eli correct?',answer:'No. A prism’s bases are polygons and its other faces are rectangles. A cylinder has circular bases and a curved surface.',wrong:['Yes. Any solid with two congruent bases is a prism.','Yes. A cylinder is a circular prism, so it is a polyhedron.','No. A cylinder has only one base.']},
 {text:'Zoe says a cube is a rectangular prism. Is Zoe correct?',answer:'Yes. A cube has two congruent square bases and rectangle lateral faces, because a square is a rectangle.',wrong:['No. A cube has only square faces, so it cannot be a prism.','No. A cube is a square pyramid.','Yes, but only if it is not a polyhedron.']},
 {text:'Max says a cone is a pyramid because it comes to a point. Is Max correct?',answer:'No. A pyramid’s base is a polygon and its lateral faces are triangles. A cone has a circular base and a curved surface.',wrong:['Yes. Every solid that comes to a point is a pyramid.','Yes. A cone is a circular pyramid with triangle faces.','No. A cone does not come to a point.']},
];
const FACE_SHAPES=['Triangles','Rectangles','Squares','Circles','Hexagons','Pentagons'];
const FACE_QUESTIONS:[string,string,string][]=[
 ['In what shape are the lateral faces of a pyramid?','Triangles','A pyramid’s lateral faces are triangles that meet at one vertex.'],
 ['In what shape are the lateral faces of a prism?','Rectangles','A prism’s lateral faces are rectangles that join its two bases.'],
 ['What shape are the bases of a hexagonal prism?','Hexagons','A prism is named for its bases, so a hexagonal prism has 2 hexagon bases.'],
 ['What shape is the base of a cone?','Circles','A cone has 1 circular base and a curved surface.'],
 ['What shape are the bases of a triangular prism?','Triangles','A triangular prism has 2 triangle bases joined by 3 rectangle faces.'],
 ['What shape are all six faces of a cube?','Squares','A cube has 6 congruent square faces.'],
 ['What shape are the bases of a cylinder?','Circles','A cylinder has 2 congruent circular bases.'],
 ['What shape is the base of a pentagonal pyramid?','Pentagons','A pyramid is named for its base, so a pentagonal pyramid has a pentagon base.'],
];
const FACE_TRICKS:[string,number,string][]=[
 ['How many rectangular faces does a hexagonal pyramid have?',0,'A hexagonal pyramid has 1 hexagon base and 6 triangle lateral faces. None of its faces are rectangles, so the answer is 0.'],
 ['How many triangular faces does a triangular prism have?',2,'Only the 2 bases of a triangular prism are triangles; its 3 lateral faces are rectangles. So it has 2 triangular faces.'],
 ['How many rectangular faces does a pentagonal prism have?',5,'A pentagonal prism has 2 pentagon bases and 5 rectangle lateral faces, so 5 rectangular faces.'],
 ['How many triangular faces does a square pyramid have?',4,'A square pyramid has 1 square base and 4 triangle lateral faces, so 4 triangular faces.'],
 ['How many circular bases does a cylinder have?',2,'A cylinder has 2 congruent circular bases joined by a curved surface: 2 bases.'],
 ['How many triangular faces does a pentagonal pyramid have?',5,'A pentagonal pyramid has 1 pentagon base and 5 triangle lateral faces, so 5 triangular faces.'],
 ['How many rectangular faces does a triangular prism have?',3,'A triangular prism has 2 triangle bases and 3 rectangle lateral faces, so 3 rectangular faces.'],
 ['How many faces of a triangular pyramid are triangles?',4,'A triangular pyramid has a triangle base and 3 triangle lateral faces. All 4 faces are triangles.'],
];

// Unit cubes and volume.
const STACKS=[[2,1,1],[1,2,3,1],[3,2,1],[1,3,1,2],[2,2,1,1],[1,1,3],[2,3,2],[1,2,2,3,1],[3,1,2],[1,2,1,3]];
const stack=(heights:number[]):[number,number,number][]=>heights.flatMap((h,x)=>Array.from({length:h},(_,z)=>[x,0,z] as [number,number,number]));
const block=(l:number,w:number,h:number):[number,number,number][]=>Array.from({length:l*w*h},(_,i)=>[i%l,Math.floor(i/l)%w,Math.floor(i/(l*w))] as [number,number,number]);
function prismBuilds(n:number):string[]{const out:string[]=[];for(let a=1;a*a*a<=n;a++)for(let b=a;a*b*b<=n;b++)if(n%(a*b)===0)out.push(`${a} × ${b} × ${n/(a*b)}`);return out;}
const UNIT_WORD:Record<string,string>={'cm':'centimeters','in.':'inches','ft':'feet','m':'meters'};
const PACKAGES:[string,string,number,string][]=[
 ['paper','Paper',200,'in.'],['rice','Rice',500,'cm'],['tea','Tea',40,'in.'],['DVDs','DVD',20,'in.'],['staples','Staples',120,'cm'],
 ['pudding','Pudding',150,'in.'],['envelopes','Envelopes',1200,'cm'],['greeting cards','Cards',90,'in.'],['cereal','Cereal',300,'in.'],['crayons','Crayons',60,'cm'],
];
const NAMES_PEOPLE=['Elena','Theo','Lisa','Calvin','Melanie','Juan','Rosa','Darrien'];

// Vocabulary (Mid-Chapter Checkpoint and lesson terms).
const TERMS:[string,string][]=[
 ['congruent','Having the same length (line segments) or the same measure (angles)'],
 ['polygon','A closed plane figure formed by three or more line segments that meet only at their endpoints'],
 ['regular polygon','A polygon with all sides congruent and all angles congruent'],
 ['polyhedron','A solid figure whose faces are all polygons'],
 ['vertex','A point where two sides of a polygon, or three or more edges of a solid, meet'],
 ['base','A face that names a prism or pyramid; a prism has two congruent, parallel ones'],
 ['lateral face','A face of a prism or pyramid that is not a base'],
 ['unit cube','A cube with a length, width, and height of 1 unit'],
 ['volume','The measure of the space a solid figure takes up, in cubic units'],
 ['parallel lines','Lines in a plane that never meet and stay the same distance apart'],
 ['edge','A line segment where two faces of a solid figure meet'],
];
const TERM_EXAMPLES:[string,string][]=[
 ['A stop sign has 8 sides of the same length and 8 angles of the same size. It is a ___.','regular polygon'],
 ['Prisms and pyramids have only flat polygon faces. Each one is a ___.','polyhedron'],
 ['Two sides marked with the same number of tick marks are ___.','congruent'],
 ['Each triangle that meets at the top of a square pyramid is a ___.','lateral face'],
 ['Filling a box with 1-centimeter cubes and counting them finds the box’s ___.','volume'],
 ['A cube that is 1 inch long, 1 inch wide, and 1 inch tall is a ___.','unit cube'],
 ['The corner where three edges of a cube meet is a ___.','vertex'],
 ['Each hexagon at the end of a hexagonal prism is a ___.','base'],
];
const VOLUME_UNITS:[string,string,string[]][]=[
 ['the volume of a cereal box','cubic inches (cu in.)',['square inches (sq in.)','inches (in.)','pounds (lb)']],
 ['the space inside a shipping carton','cubic feet (cu ft)',['square feet (sq ft)','feet (ft)','tons (T)']],
 ['the volume of a jewelry box','cubic centimeters (cu cm)',['square centimeters (sq cm)','centimeters (cm)','grams (g)']],
 ['the space inside a moving truck','cubic meters (cu m)',['square meters (sq m)','meters (m)','kilograms (kg)']],
];

export function geometryQuestion(skill:string,seed:number):Question {
 if(!geometrySkills.some(s=>s.id===skill)||!Number.isSafeInteger(seed)||seed<0||seed>1000000)throw new Error('Invalid geometry parameters');
 const v=seed%4,k=Math.floor(seed/4)%997;
 let text='',answer='',solution='',hint='',choices:string[]|undefined,figure:FigureSpec|undefined;
 let difficulty:Question['difficulty']=2;
 let format='classify';
 const choose=(correct:string,others:string[])=>{answer=correct;const all=[correct,...others];const shift=seed%all.length;choices=[...all.slice(shift),...all.slice(0,shift)];};
 const numeric=(n:number)=>{answer=String(n);};
 switch(skill){
 case 'geo-polygons': {
  hint='A polygon is named by its number of sides: 3 triangle, 4 quadrilateral, 5 pentagon, 6 hexagon, 7 heptagon, 8 octagon, 9 nonagon, 10 decagon. Sides, vertices, and angles always match.';
  format=['figure','count','sketch','definition'][v];difficulty=v===0?1:2;
  if(v===0){const n=3+(k*3)%8,name=NAMES[n],style=n>=5&&k%3===2?'concave':k%2?'irregular':'regular';
   figure={kind:'ngon',alt:`A closed figure with ${n} straight sides`,n,style,variant:k};
   text='Name the polygon.';choose(cap(name),near(n).map(m=>cap(NAMES[m])));
   solution=`Count the sides: there are ${n} sides, ${n} vertices, and ${n} angles. A polygon with ${n} sides is ${an(name)}. ${answer}.`;}
  else if(v===1){const n=3+(k*5+2)%8,name=NAMES[n],part=at(['vertices','sides','angles'],k);
   text=`How many ${part} does ${an(name)} have?`;numeric(n);
   solution=`${cap(an(name))} has ${n} sides, ${n} vertices, and ${n} angles. In every polygon those three numbers match, so the answer is ${n}.`;}
  else if(v===2){const n=3+(k*7+4)%8,name=NAMES[n];
   text=`Sketch ${n} points. Then connect them in order to form a closed plane figure, using every point as a vertex. What kind of polygon did you draw?`;
   choose(cap(name),near(n).map(m=>cap(NAMES[m])));
   solution=`Each point becomes a vertex, so the figure has ${n} vertices and ${n} sides. A polygon with ${n} sides is ${an(name)}. ${answer}.`;}
  else {const yes=['A closed figure made of 5 line segments that meet only at their endpoints','A closed figure with 3 straight sides','A closed figure made of 8 line segments that meet only at their endpoints','A closed figure with 4 straight sides and 4 vertices'];
   const no=['A circle','A figure made of 4 line segments with a gap, so it is not closed','A closed figure with 3 straight sides and 1 curved side','Two line segments that cross like an X','A half circle with one straight side','A figure made of 6 line segments that does not close'];
   text='Which of these is a polygon?';choose(at(yes,k),[at(no,k),at(no,k+2),at(no,k+4)]);
   solution=`A polygon is a closed plane figure formed by three or more line segments that meet only at their endpoints. “${answer}” fits. Curved sides, gaps, and crossing segments do not.`;}
  break;}
 case 'geo-regular': {
  hint='Regular means ALL sides congruent AND ALL angles congruent. Matching tick marks show congruent sides; matching arcs or right-angle marks show congruent angles.';
  format=['figure','figure','description','choose'][v];difficulty=v===1?3:2;
  const ask='Name the polygon. Then tell whether it is a regular polygon or not a regular polygon.';
  if(v===0){const n=3+(k*3+1)%8,name=NAMES[n],m=near(n)[0];
   figure={kind:'ngon',alt:`A ${n}-sided figure with one tick mark on every side and ${n===4?'a right-angle mark':'one arc'} at every angle`,n,style:'regular',variant:k};
   text=ask;choose(`Regular ${name}`,[`${cap(name)}, not regular`,`Regular ${NAMES[m]}`,`${cap(NAMES[m])}, not regular`]);
   solution=`It has ${n} sides, so it is ${an(name)}. The tick marks show all sides are congruent, and the ${n===4?'right-angle marks':'angle marks'} show all angles are congruent. Both are true, so it is regular. ${answer}.`;}
  else if(v===1){const style=at(['equilateral','equiangular','irregular'] as const,k),n=style==='irregular'?3+(k*5+3)%8:at([4,6,8],k),name=NAMES[n],m=near(n)[0];
   const alt=style==='equilateral'?`A ${n}-sided figure; every side has one tick mark, but the angle marks alternate between one arc and two arcs`:style==='equiangular'?(n===4?'A four-sided figure with a right-angle mark at every corner; the long sides and short sides have different tick marks':`A ${n}-sided figure with one arc at every angle; the sides alternate between one tick mark and two tick marks`):`A ${n}-sided figure whose sides have different lengths and no matching marks`;
   figure={kind:'ngon',alt,n,style,variant:k};
   text=ask;choose(`${cap(name)}, not regular`,[`Regular ${name}`,`${cap(NAMES[m])}, not regular`,`Regular ${NAMES[m]}`]);
   solution=`It has ${n} sides, so it is ${an(name)}. ${style==='equilateral'?'All sides are marked congruent, but the angle marks are not all the same, so the angles are not all congruent':style==='equiangular'?'All angles are marked congruent, but the sides have different tick marks, so the sides are not all congruent':'Its sides are different lengths and its angles are different sizes'}. A regular polygon needs both, so it is not regular. ${answer}.`;}
  else if(v===2){const c=k%4,n=c===3?3:at([5,6,8,10,4],k),name=NAMES[n],len=3+k%6,interior=(n-2)*180/n;
   const opts=['Regular: all sides and all angles are congruent','Not regular: its sides are not all congruent','Not regular: its angles are not all congruent'];
   if(c===0){text=`Every side of ${an(name)} is ${len} cm long, but its angles are not all the same size. Is it a regular polygon?`;choose(opts[2],[opts[0],opts[1],'Regular: congruent sides are enough']);}
   else if(c===1){text=`All the angles of ${an(name)} are congruent, but some of its sides are longer than others. Is it a regular polygon?`;choose(opts[1],[opts[0],opts[2],'Regular: congruent angles are enough']);}
   else{text=c===3?`A triangle has three ${len}-inch sides and three 60° angles. Is it a regular polygon?`:`Every side of ${an(name)} is ${len} in. long, and every angle measures ${interior}°. Is it a regular polygon?`;choose(opts[0],[opts[1],opts[2],'Not regular: only squares are regular']);}
   solution=`A regular polygon has all sides congruent AND all angles congruent. ${c===0?'The sides match, but the angles do not':c===1?'The angles match, but the sides do not':'Both the sides and the angles match'}. ${answer}.`;}
  else {const yes=['A square','An equilateral triangle','A hexagon with 6 congruent sides and 6 congruent angles','An octagon like a stop sign, with all sides and all angles congruent'];
   const no=['A rectangle that is 4 cm long and 7 cm wide','A rhombus with two 60° angles and two 120° angles','A right triangle with sides of 3, 4, and 5 inches','A trapezoid','A pentagon with 2-cm sides but angles of different sizes','An isosceles triangle with angles of 40°, 70°, and 70°'];
   text='Which of these is a regular polygon?';choose(at(yes,k),[at(no,k),at(no,k+2),at(no,k+4)]);
   solution=`A regular polygon has all sides congruent and all angles congruent. ${answer} has both. Each other choice is missing congruent sides, congruent angles, or both.`;}
  break;}
 case 'geo-tri-sides': {
  hint='Compare the three sides. No congruent sides: scalene. Two congruent sides: isosceles. Three congruent sides: equilateral.';
  format=['figure','lengths','tick-marks','choose-lengths'][v];difficulty=v===3?3:v===2?2:1;
  const cls=at(SIDE_CLASSES,k+v),set=at(SIDE_SETS[cls],k+v),u=at(LENGTH_UNITS,k+v),say=(s:number[])=>s.map(x=>`${x} ${u}`).join(', ');
  const names=SIDE_CLASSES.map(cap);
  if(v===0){figure={kind:'triangle',alt:`A triangle with sides labeled ${say(set)}`,sides:set,unit:u};text='Classify the triangle by the lengths of its sides. Write scalene, isosceles, or equilateral.';choose(cap(cls),names.filter(n=>n!==cap(cls)));
   solution=`The sides measure ${say(set)}. ${sideReason(set,u)}, so the triangle is ${cls}. ${answer}.`;}
  else if(v===1){const shown=[...set.slice(k%3),...set.slice(0,k%3)];text=`A triangle has sides that measure ${shown[0]} ${u}, ${shown[1]} ${u}, and ${shown[2]} ${u}. Classify the triangle by its sides.`;choose(cap(cls),names.filter(n=>n!==cap(cls)));
   solution=`${sideReason(set,u)}, so the triangle is ${cls}. ${answer}.`;}
  else if(v===2){const marks=cls==='equilateral'?'one tick mark on every side':cls==='isosceles'?'one tick mark on two sides and two tick marks on the third side':'one, two, and three tick marks on its three sides';
   figure={kind:'triangle',alt:`A triangle with ${marks}`,sides:set,ticks:true};text='Matching tick marks show congruent sides. Classify the triangle by its sides.';choose(cap(cls),names.filter(n=>n!==cap(cls)));
   solution=`${cls==='equilateral'?'All three sides have the same tick mark, so all three are congruent':cls==='isosceles'?'Two sides have the same tick mark, so exactly two sides are congruent':'Each side has a different number of tick marks, so no sides are congruent'}. The triangle is ${cls}. ${answer}.`;}
  else {const others=SIDE_CLASSES.filter(c=>c!==cls);const pick=[at(SIDE_SETS[others[0]],k),at(SIDE_SETS[others[1]],k),at(SIDE_SETS[others[0]],k+3)];
   text=`Which set of side lengths makes ${an(cls)} triangle?`;choose(say(set),pick.map(say));
   solution=`${cls==='scalene'?'A scalene triangle has no congruent sides':cls==='isosceles'?'An isosceles triangle has two congruent sides':'An equilateral triangle has three congruent sides'}. ${answer}: ${sideReason(set,u).toLowerCase()}.`;}
  break;}
 case 'geo-tri-angles': {
  hint='The three angles of a triangle add to 180°. Look at the largest angle: less than 90° is acute, exactly 90° is right, more than 90° is obtuse.';
  format=['figure','two-angles','missing-angle','claim'][v];difficulty=v===1?3:2;
  const cls=at(ANGLE_CLASSES,k+v),set=at(ANGLE_SETS[cls],k),max=set[2];
  if(v===0){figure={kind:'triangle',alt:max===90?`A triangle with angles labeled ${set[0]}° and ${set[1]}° and a right-angle mark`:`A triangle with angles labeled ${set[0]}°, ${set[1]}°, and ${set[2]}°`,angles:set};
   text='Classify the triangle by the measures of its angles. Write acute, right, or obtuse.';choose(cap(cls),ANGLE_CLASSES.filter(c=>c!==cls).map(cap));
   solution=`${angleReason(max)}, so the triangle is ${cls}. ${answer}.`;}
  else if(v===1){const [x,y]=k%2?[set[2],set[0]]:[set[0],set[1]],z=180-x-y;
   text=`Two angles of a triangle measure ${x}° and ${y}°. Classify the triangle by its angles.`;choose(cap(cls),[...ANGLE_CLASSES.filter(c=>c!==cls).map(cap),'Not enough information to tell']);
   solution=`The angles of a triangle add to 180°, so the third angle is 180° − ${x}° − ${y}° = ${z}°. ${angleReason(max)}, so it is ${cls}. ${answer}.`;}
  else if(v===2){const [x,y]=k%2?[set[1],set[2]]:[set[0],set[2]],z=180-x-y;
   text=`A triangle has angles that measure ${x}° and ${y}°. What is the measure of the third angle, in degrees?`;numeric(z);
   solution=`The three angles add to 180°: 180 − ${x} − ${y} = ${z}. The third angle measures ${z}°.`;}
  else {const c=at(TRIANGLE_CLAIMS,k);text=c.text;choose(c.answer,c.wrong);solution=`${answer} Remember: the angles of a triangle add to 180°.`;difficulty=3;}
  break;}
 case 'geo-quads': {
  hint='Arrow marks show parallel sides. Count the pairs of parallel sides first, then look for right angles and congruent sides. List every name that fits.';
  format=['figure','description','turned','best-name'][v];difficulty=v===2?3:2;
  const ask='Classify the quadrilateral in as many ways as possible.';
  if(v===0||v===2){const type=at(QUADS,v===0?k:k+3),turn=v===2?at([45,30,-25,60,-40],k):0;
   figure={kind:'quad',alt:QUAD_ALT[type]+(turn?', turned at an angle':''),type,variant:k,turn};text=ask+(turn?' (The figure is turned. Turning does not change its name.)':'');
   choose(list(QUAD_NAMES[type]),quadChoices(type));solution=`${QUAD_WHY[type]} ${answer}.`;}
  else if(v===1){const type=at(QUADS,k+1);text=`${QUAD_TEXT[type]} ${ask}`;choose(list(QUAD_NAMES[type]),quadChoices(type));solution=`${QUAD_WHY[type]} ${answer}.`;}
  else {const type=at(['square','rectangle','rhombus','trapezoid','parallelogram'] as QuadType[],k);
   const others:Record<string,string[]>={square:['Rectangle','Rhombus','Parallelogram'],rectangle:['Parallelogram','Quadrilateral','Square'],rhombus:['Parallelogram','Square','Quadrilateral'],trapezoid:['Quadrilateral','Parallelogram','Rectangle'],parallelogram:['Quadrilateral','Rhombus','Trapezoid']};
   figure={kind:'quad',alt:QUAD_ALT[type],type,variant:k+1,turn:0};text='Which is the most exact name for this quadrilateral?';choose(cap(type),others[type]);
   solution=`Names that fit: ${QUAD_NAMES[type].join(', ')}. The most exact (most specific) one is ${type}. ${QUAD_WHY[type]} ${answer}.`;}
  break;}
 case 'geo-quad-rules': {
  hint='Picture every kind of quadrilateral. If the statement fits all of them it is always; some of them, sometimes; none of them, never. In this book a trapezoid has exactly one pair of parallel sides.';
  format=['always-sometimes-never','claim','which-true','which-false'][v];difficulty=v===0?2:3;
  if(v===0){const [s,truth,why]=at(QUAD_RULES,k*5);text=`Complete the statement. Write always, sometimes, or never: “${s.replace('___','______')}”`;choose(cap(truth),WORDS.filter(w=>w!==truth).map(cap));
   solution=`${fill(s,truth)} ${why} ${answer}.`;}
  else if(v===1){const c=at(QUAD_CLAIMS,k);text=c.text;choose(c.answer,c.wrong);solution=`${answer} In this book, a trapezoid has exactly one pair of parallel sides, and a square is both a rectangle and a rhombus.`;}
  else {const ids=[k*3,k*3+5,k*3+9,k*3+13].map(i=>at(QUAD_RULES,i));const wrongWord=(truth:string,i:number)=>WORDS.filter(w=>w!==truth)[i%2];
   const sentences=ids.map(([s,truth],i)=>(v===2?i===0:i!==0)?fill(s,truth):fill(s,wrongWord(truth,k+i)));
   text=v===2?'Which statement is true?':'Which statement is false?';choose(sentences[0],sentences.slice(1));
   const [s,truth,why]=ids[0];solution=v===2?`${answer} ${why}`:`“${answer}” is false. The true statement is “${fill(s,truth)}” ${why}`;}
  break;}
 case 'geo-solids': {
  hint='Prisms have 2 congruent polygon bases; pyramids have 1 polygon base and triangle faces meeting at a point. Cylinders, cones, and spheres have curved surfaces.';
  format=['classify','name','description','polyhedron'][v];difficulty=v===3?3:v===1?2:1;
  if(v===0){const s=at(SOLID_LIST,k*5+2),cat=SOLIDS[s].cat,all=['Prism','Pyramid','Cone','Cylinder','Sphere'],rest=all.filter(c=>c.toLowerCase()!==cat);
   figure={kind:'solid',alt:SOLIDS[s].alt,solid:s,pose:k%3};text='Classify the solid figure. Write prism, pyramid, cone, cylinder, or sphere.';choose(cap(cat),rest.filter((_,i)=>i!==k%4));
   solution=`${cat==='prism'?'It has 2 congruent polygon bases joined by rectangle faces':cat==='pyramid'?'It has 1 polygon base, and its triangle faces meet at a point':SOLIDS[s].desc}. It is a ${cat}${cat==='prism'||cat==='pyramid'?` (a ${s})`:''}. ${answer}.`;}
  else if(v===1){const s=at(SOLID_LIST,k*7+1);figure={kind:'solid',alt:SOLIDS[s].alt,solid:s,pose:(k+1)%3};text='Name the solid figure.';choose(cap(s),nearSolids(s));
   solution=`${SOLIDS[s].desc} So it is ${an(s)}. ${SOLIDS[s].cat==='prism'||SOLIDS[s].cat==='pyramid'?'Prisms and pyramids are named for the shape of their bases. ':''}${answer}.`;}
  else if(v===2){const s=at(SOLID_LIST,k*3+4),who=at(NAMES_PEOPLE,k);text=`${who} made a model of a solid figure. ${SOLIDS[s].desc} What solid figure is it?`;choose(cap(s),nearSolids(s));
   solution=`${SOLIDS[s].desc} That describes ${an(s)}. ${answer}.`;}
  else if(k%2===0){const curved=at(['Cylinder','Cone','Sphere'],k/2),poly=[at(POLYHEDRA,k),at(POLYHEDRA,k+3),at(POLYHEDRA,k+6)].map(cap);
   text='Which solid figure is NOT a polyhedron?';choose(curved,poly);
   solution=`A polyhedron is a solid figure whose faces are all polygons. Prisms and pyramids are polyhedrons. A ${answer.toLowerCase()} has a curved surface, so it is not a polyhedron. ${answer}.`;}
  else {const c=at(SOLID_CLAIMS,(k-1)/2);text=c.text;choose(c.answer,c.wrong);solution=`${answer}`;}
  break;}
 case 'geo-solid-parts': {
  hint='A prism with n-sided bases has n + 2 faces, 3 × n edges, and 2 × n vertices. A pyramid with an n-sided base has n + 1 faces, 2 × n edges, and n + 1 vertices.';
  format=['figure-count','count','face-shape','which-faces'][v];difficulty=v===1?3:2;
  if(v===0){const s=at(POLYHEDRA,k*3),part=at(['faces','lateral faces','vertices','edges'] as const,k);
   figure={kind:'solid',alt:SOLIDS[s].alt,solid:s,pose:k%3};text=`How many ${part} does this ${s} have?`;numeric(counts(s)[part]);
   solution=`${countWhy(s)} So it has ${answer} ${part}.`;}
  else if(v===1){const s=at(POLYHEDRA,k*2+1),part=at(['edges','vertices','faces'] as const,k+1);text=`How many ${part} does ${an(s)} have?`;numeric(counts(s)[part]);
   solution=`${countWhy(s)} So it has ${answer} ${part}.`;}
  else if(v===2){const [q,shape,why]=at(FACE_QUESTIONS,k);text=q;const others=FACE_SHAPES.filter(s=>s!==shape);choose(shape,[at(others,k),at(others,k+1),at(others,k+2)]);solution=`${why} ${answer}.`;}
  else {const [q,n,why]=at(FACE_TRICKS,k);text=q;numeric(n);solution=why;difficulty=3;}
  break;}
 case 'geo-cubes': {
  hint='Count in an organized way: column by column, or one layer at a time. In a rectangular prism, cubes in one layer × number of layers = total.';
  format=['prism','stack','compare','builds'][v];difficulty=v===3?3:v===2?2:1;
  if(v===0){const l=2+(k*3)%5,w=1+(k*2)%3,h=1+(k+1)%3,N=l*w*h;
   figure={kind:'cubes',alt:`A rectangular prism of unit cubes, ${l} cubes long, ${w} cube${w>1?'s':''} deep, and ${h} cube${h>1?'s':''} high`,cubes:block(l,w,h)};
   text='This rectangular prism is built from unit cubes with no gaps. How many unit cubes were used to build it?';numeric(N);
   solution=`Each layer is ${l} × ${w} = ${l*w} cubes, and there ${h===1?'is 1 layer':`are ${h} layers`}: ${l*w} × ${h} = ${N} unit cubes.`;}
  else if(v===1){const hs=at(STACKS,k),N=sum(hs);figure={kind:'cubes',alt:`Columns of unit cubes, one cube deep, with heights ${hs.join(', ')} from left to right`,cubes:stack(hs)};
   text='Count the unit cubes used to build this solid figure. It is one cube deep, so you can see every cube.';numeric(N);
   solution=`Count column by column, left to right: ${hs.join(' + ')} = ${N} unit cubes.`;}
  else if(v===2){const A=at(STACKS,k),B=k%3===2?[...A.slice(1),A[0]]:at(STACKS,k+3),a=sum(A),b=sum(B),sym=a<b?'<':a>b?'>':'=';
   figure={kind:'group',alt:'Two figures built from unit cubes, one cube deep',items:[{label:'Figure A',figure:{kind:'cubes',alt:`Figure A: columns of heights ${A.join(', ')}`,cubes:stack(A)}},{label:'Figure B',figure:{kind:'cubes',alt:`Figure B: columns of heights ${B.join(', ')}`,cubes:stack(B)}}]};
   text='Compare the number of unit cubes in each solid figure. Which is true?';choose(`Figure A ${sym} Figure B`,(['<','>','='].filter(x=>x!==sym)).map(x=>`Figure A ${x} Figure B`));
   solution=`Figure A: ${A.join(' + ')} = ${a} cubes. Figure B: ${B.join(' + ')} = ${b} cubes. ${a} ${sym} ${b}, so ${answer}.`;}
  else {const N=at([18,16,12,8,24,20,10,30],k),builds=prismBuilds(N),who=at(NAMES_PEOPLE,k+3);
   text=`${who} has ${N} unit cubes. How many different rectangular prisms can be built using all ${N} cubes? (Turning a prism does not make a new one.)`;numeric(builds.length);
   solution=`List the length × width × height choices whose product is ${N}: ${builds.join('; ')}. That makes ${builds.length} different prisms.`;}
  break;}
 case 'geo-volume': {
  hint='Volume is the number of unit cubes that fill a solid. Find the cubes in one layer (length × width), then multiply by the number of layers (height).';
  format=['figure','compare','layers','units'][v];difficulty=v===0?1:v===3?3:2;
  if(v===0){const l=at([5,8,7,4,6,3],k),w=at([3,2,4,3,2,5],k+1),h=at([2,3,2,5,4,2],k+2),u=at(['cm','in.','ft','m'],k),V=l*w*h;
   figure={kind:'box',alt:`A rectangular prism of unit cubes labeled ${l} ${u} long, ${w} ${u} wide, and ${h} ${u} high`,l,w,h,dims:[`${l} ${u}`,`${w} ${u}`,`${h} ${u}`],note:`Each cube = 1 cu ${u}`};
   text=`Use the unit given. Find the volume of the rectangular prism in cubic ${UNIT_WORD[u]}.`;numeric(V);
   solution=`Each layer has ${l} × ${w} = ${l*w} cubes, and there are ${h} layers: ${l*w} × ${h} = ${V}. The volume is ${V} cu ${u}.`;}
  else if(v===1){const [A,B]=at([[[5,3,4],[6,5,2]],[[4,3,2],[5,2,3]],[[6,2,3],[4,4,2]],[[3,3,3],[4,3,2]],[[5,2,2],[4,5,1]]] as [number,number,number][][],k);
   const VA=A[0]*A[1]*A[2],VB=B[0]*B[1]*B[2],box=(d:number[]):FigureSpec=>({kind:'box',alt:`A prism of unit cubes labeled ${d[0]} ft long, ${d[1]} ft wide, ${d[2]} ft high`,l:d[0],w:d[1],h:d[2],dims:[`${d[0]} ft`,`${d[1]} ft`,`${d[2]} ft`]});
   figure={kind:'group',alt:'Two rectangular prisms of unit cubes. Each cube is 1 cubic foot.',items:[{label:'Box A',figure:box(A)},{label:'Box B',figure:box(B)}]};
   text='Compare the volumes. Each cube = 1 cu ft.';choose(VA>VB?'Box A has the greater volume':VA<VB?'Box B has the greater volume':'The volumes are equal',['Box A has the greater volume','Box B has the greater volume','The volumes are equal'].filter(c=>c!==(VA>VB?'Box A has the greater volume':VA<VB?'Box B has the greater volume':'The volumes are equal')));
   solution=`Box A: ${A.join(' × ')} = ${VA} cu ft. Box B: ${B.join(' × ')} = ${VB} cu ft. ${VA} ${VA<VB?'<':VA>VB?'>':'='} ${VB}, so: ${answer}.`;}
  else if(v===2&&k%2===0){const [l,w,h]=at([[8,2,3],[6,3,4],[5,4,2],[4,4,3]],k/2),T=l*w*h,who=at(NAMES_PEOPLE,k);
   figure={kind:'box',alt:`A box ${l} cm long and ${w} cm wide; only the bottom layer of cubes is drawn`,l,w,h,dims:[`${l} cm`,`${w} cm`,''],layers:1};
   text=`${who} packed ${T} cubes into this box. Each cube has edges of 1 centimeter. The bottom layer is shown. How many layers of cubes did ${who} make?`;numeric(h);
   solution=`One layer holds ${l} × ${w} = ${l*w} cubes. ${T} ÷ ${l*w} = ${h}, so there are ${h} layers.`;}
  else if(v===2){const e=at([4,3,2,5],k),n=at([12,10,8,6],k),V=n*e*e*e;
   text=`A company ships its product in cube-shaped boxes with edges of ${e} inches. ${n} of these boxes completely fill a carton. What is the volume of the carton in cubic inches?`;numeric(V);
   solution=`One box: ${e} × ${e} × ${e} = ${e*e*e} cu in. ${n} boxes fill the carton: ${n} × ${e*e*e} = ${V} cu in.`;}
  else {const [p1,p2]=at([['Matt','Mindy'],['Rosa','Theo'],['Ana','Ben'],['Kai','Lily']],k),[l,w,h]=at([[5,2,4],[3,3,2],[6,2,2],[4,3,3]],k),V=l*w*h;
   text=`${p1} and ${p2} each built a rectangular prism ${l} units long, ${w} units wide, and ${h} units high. ${p1} used cubes that are 1 cm on each side. ${p2} used cubes that are 1 in. on each side. What is the volume of each prism?`;
   choose(`${p1}: ${V} cu cm; ${p2}: ${V} cu in.`,[`${p1}: ${V} cu in.; ${p2}: ${V} cu cm`,`Both: ${V} cu cm`,`${p1}: ${l+w+h} cu cm; ${p2}: ${l+w+h} cu in.`]);
   solution=`Both prisms use ${l} × ${w} × ${h} = ${V} cubes. The unit is different: ${p1}’s cubes are cubic centimeters and ${p2}’s are cubic inches. ${p2}’s prism is bigger, because an inch is longer than a centimeter. ${answer}.`;}
  break;}
 case 'geo-estimate': {
  hint='Count the small boxes: boxes across the front × boxes up × rows deep. Then multiply by the volume of one small box.';
  format=['figure','count-boxes','reasonable','story'][v];difficulty=v===3?3:2;
  const [item,label,V,u]=at(PACKAGES,k*3+v),l=at([2,3,2,4,3],k+v),h=at([2,2,4,1,3],k+v+1),w=at([2,4,5,3,2],k+2*v),N=l*w*h,E=N*V;
  const fig:FigureSpec={kind:'box',alt:`A large box filled with boxes of ${item}: ${l} across and ${h} high on the front, and ${w} rows deep`,l,w,h,label};
  const how=`The large box holds ${l} × ${h} = ${l*h} boxes on the front, and it is ${w} rows deep: ${l*h} × ${w} = ${N} boxes of ${item}.`;
  if(v===0){figure=fig;text=`The volume of one box of ${item} is ${V} cu ${u}. Estimate the volume of the large box, in cubic ${UNIT_WORD[u]}.`;numeric(E);solution=`${how} Volume ≈ ${N} × ${V} = ${E} cu ${u}.`;}
  else if(v===1){figure=fig;text=`The large box is completely filled with boxes of ${item}. How many boxes of ${item} fill the large box?`;numeric(N);solution=how;difficulty=1;}
  else if(v===2){figure=fig;text=`Each box of ${item} has a volume of ${V} cu ${u}. Which is the best estimate of the volume of the large box?`;
   choose(`${E} cu ${u}`,[`${E*10} cu ${u}`,`${l*h*V} cu ${u}`,`${(l+w+h)*V} cu ${u}`]);
   solution=`${how} ${N} × ${V} = ${E}, so about ${answer}. ${l*h*V} counts only the ${l*h} boxes on the front, ${(l+w+h)*V} adds ${l} + ${w} + ${h} instead of multiplying, and ${E*10} is 10 times too large.`;}
  else {const who=at(NAMES_PEOPLE,k+5);text=`${who} fills a large box with boxes of ${item}. The bottom layer is ${l} boxes long and ${w} boxes wide, and there are ${h} layers. Each box of ${item} has a volume of ${V} cu ${u}. Estimate the volume of the large box, in cubic ${UNIT_WORD[u]}.`;numeric(E);
   solution=`Boxes: ${l} × ${w} = ${l*w} in a layer, × ${h} layers = ${N} boxes. Volume ≈ ${N} × ${V} = ${E} cu ${u}.`;}
  break;}
 case 'geo-vocab': {
  hint='Think about where you saw the word: polygons (flat figures), solid figures, or volume.';
  format=['definition','meaning','example','units'][v];difficulty=v===2?2:1;
  if(v===0){const [term,def]=at(TERMS,k*3);text=`Choose the best term. ${def}.`;choose(term,[1,4,7].map(o=>at(TERMS,k*3+o)[0]));solution=`“${answer}” is the term for this: ${def.toLowerCase()}.`;}
  else if(v===1){const [term,def]=at(TERMS,k*3+1);text=`What does “${term}” mean?`;choose(def,[2,5,8].map(o=>at(TERMS,k*3+1+o)[1]));solution=`${cap(term)}: ${answer}.`;}
  else if(v===2){const [sentence,term]=at(TERM_EXAMPLES,k),others=TERMS.map(t=>t[0]).filter(t=>t!==term);text=`Choose the term that completes the sentence: ${sentence}`;choose(term,[at(others,k),at(others,k+3),at(others,k+6)]);
   solution=`${sentence.replace('___',term)} ${cap(term)}: ${TERMS.find(t=>t[0]===term)![1].toLowerCase()}.`;}
  else {const [ctx,unit,wrong]=at(VOLUME_UNITS,k);text=`Which unit could you use to measure ${ctx}?`;choose(unit,wrong);
   solution=`Volume is measured in cubic units, such as ${answer}. Square units measure area, plain units such as ${wrong[1]} measure length, and ${wrong[2]} measure weight or mass.`;}
  break;}
 }
 // Lengths such as “4 in.” can end a sentence; keep one period, not two.
 const single=(t:string)=>t.replace(/(?<!\.)\.\.(?!\.)/g,'.');text=single(text);solution=single(solution);
 const q:Question={id:`${skill}:${seed}`,skill,difficulty,kind:choices?'choice':'numeric',family:`${skill}-${v}`,format,text,answer,equivalents:[],choices,solution,hint,misconceptions:{},estimatedSeconds:difficulty>=3?90:60,source:'Family-supplied Go Math! Grade 5 Chapter 11 pages: Lessons 11.1–11.7 and the Mid-Chapter Checkpoint (5.G.3, 5.G.4, 5.MD.3, 5.MD.4). Original practice questions.',...(figure?{figure}:{}),proof:{op:'geometry',values:[],result:0}};
 if(!text||!answer||!solution||!hint||choices&&(new Set(choices).size!==choices.length||choices.length<3||!choices.includes(answer))||!choices&&!/^\d+$/.test(answer))throw new Error(`Invalid geometry question ${q.id}`);
 return q;
}
// 16 seeds × 12 skills: 192 seeded prompts; four task families per skill, plus deterministic generation.
export const geometryBank=geometrySkills.flatMap(s=>Array.from({length:16},(_,i)=>geometryQuestion(s.id,i)));
export const geometryUnit:Unit={id:'geometry',subject:'Math',title:'Geometry & Volume',zone:'Cube Canyon',subtitle:'Name every shape. Stack every cube. Measure the space.',standard:'5.G.3 · 5.G.4 · 5.MD.3 · 5.MD.4',source:'Based on 16 family-supplied Go Math! Grade 5 Chapter 11 pages (December 13, 2026): Lessons 11.1–11.7 practice and Lesson Check pages and the Mid-Chapter Checkpoint. App skill labels are not official lesson titles.',verified:true,rarity:'LEGENDARY',accent:'#ff9ecb',intel:[
 {title:'Polygon names',text:'A polygon is a closed plane figure made of 3 or more line segments that meet only at their endpoints. 3 sides triangle, 4 quadrilateral, 5 pentagon, 6 hexagon, 7 heptagon, 8 octagon, 9 nonagon, 10 decagon. A heptagon has 7 sides, 7 vertices, and 7 angles.'},
 {title:'Regular or not regular',text:'Congruent means same length (sides) or same measure (angles). Matching tick marks show congruent sides; matching arcs show congruent angles. A regular polygon needs BOTH. A rhombus has congruent sides but not always congruent angles, so it is usually not regular.'},
 {title:'Triangles by sides',text:'Scalene: no congruent sides (8, 10, 6). Isosceles: two congruent sides. Equilateral: three congruent sides. Check the lengths or the tick marks.'},
 {title:'Triangles by angles',text:'The three angles add to 180°. Acute: every angle less than 90°. Right: one 90° angle (a small square mark). Obtuse: one angle more than 90°. Angles of 42° and 48° leave 90°, so that triangle is right.'},
 {title:'Always two acute angles',text:'Every triangle has at least two acute angles. A triangle cannot be acute and right at the same time, and every equilateral triangle is acute (60°, 60°, 60°).'},
 {title:'Quadrilateral family',text:'Trapezoid: exactly one pair of parallel sides. Parallelogram: two pairs. Rectangle: parallelogram with four right angles. Rhombus: parallelogram with four congruent sides. Square: both a rectangle and a rhombus. Arrow marks show parallel sides.'},
 {title:'Always, sometimes, never',text:'A square is always a rectangle and always a rhombus. A rectangle is sometimes a square. Trapezoids are never parallelograms in this book. Opposite sides of a parallelogram are always congruent. A trapezoid can never have three right angles.'},
 {title:'Solid figures',text:'Prism: 2 congruent polygon bases, rectangle lateral faces. Pyramid: 1 polygon base, triangle lateral faces meeting at a vertex. Both are named for their bases (hexagonal prism, square pyramid). Cylinder: 2 circular bases. Cone: 1 circular base. Sphere: no bases. A cube has 6 congruent squares.'},
 {title:'Faces, edges, vertices',text:'A hexagonal prism has 8 faces, 18 edges, and 12 vertices. A hexagonal pyramid has 7 faces, 12 edges, and 7 vertices, and 0 rectangular faces. A polyhedron has only polygon faces, so cylinders, cones, and spheres are not polyhedrons.'},
 {title:'Count unit cubes',text:'A unit cube is 1 unit on each edge. Count column by column or layer by layer. 18 cubes can make 4 different rectangular prisms: 1 × 1 × 18, 1 × 2 × 9, 1 × 3 × 6, 2 × 3 × 3.'},
 {title:'Volume with cubes',text:'Volume is the space a solid takes up, in cubic units. 7 cm × 5 cm with 3 layers: 35 × 3 = 105 cu cm. 48 cubes with 16 in a layer make 3 layers. Same number of cubes, different cube sizes: 40 cu cm is smaller than 40 cu in.'},
 {title:'Estimate volume',text:'Fill a big box with small boxes. 2 across × 5 up on the front and 5 rows deep is 50 boxes. If each holds 40 cu in., the big box is about 50 × 40 = 2,000 cu in.'},
]};
