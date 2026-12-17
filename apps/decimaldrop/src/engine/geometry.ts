import type { FigureSpec, Question, QuadType, Skill, SolidName } from './types';
import type { Unit } from './units';
// Scope: family-supplied Go Math! Grade 5 Chapter 11 pages: Lessons 11.1–11.7 practice and Lesson
// Check pages plus the Mid-Chapter Checkpoint (December 13, 2026), and the Chapter 11 Review/Test
// (pp. 511–516, December 16, 2026). Spiral Review items belong to other chapters and are not
// practiced here. Questions are original.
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
 ['tri-both','Triangles','Triangles by sides & angles','Name a triangle both ways: check side lengths or tick marks (scalene, isosceles, equilateral) AND the largest angle (acute, right, obtuse).'],
 ['quad-tree','Quadrilaterals','Quadrilateral hierarchy','In a hierarchy, each shape below can also be called by every name above it. A trapezoid sits off to the side, not on the parallelogram chain.'],
 ['formula','Volume','Volume formulas','Multiply all three dimensions: V = l × w × h (or V = B × h). For a cube, multiply the edge by itself three times—never add the sides.'],
 ['compare-dims','Volume','Match dimensions & volume','Multiply each choice’s length × width × height to test it against the target volume. Divide volume by the base layer to find missing layers or height.'],
 ['composite','Volume','Composite figure volume','Split the figure into non-overlapping rectangular prisms. Find each prism’s volume with l × w × h, then add the volumes together.'],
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

const REVIEW_SOURCE='Family-supplied Go Math! Grade 5 Chapter 11 Review/Test (pp. 511–516; 5.G.3, 5.G.4, 5.MD.3, 5.MD.4, 5.MD.5). Original practice questions.';
const UNIT_SING:Record<string,string>={'cm':'centimeter','in.':'inch','ft':'foot','m':'meter'};
const fmt=(n:number)=>n.toLocaleString('en-US');

// Chapter 11 Review/Test additions (original items; existing 12 skills stay byte-identical).
const TRI_BOTH_DESC:[SideClass,AngleClass,string][]=[
 ['scalene','right','no congruent sides and 1 right angle'],
 ['scalene','obtuse','no congruent sides and 1 obtuse angle'],
 ['scalene','acute','no congruent sides and 3 acute angles'],
 ['isosceles','right','exactly 2 congruent sides and 1 right angle'],
 ['isosceles','obtuse','exactly 2 congruent sides and 1 obtuse angle'],
 ['isosceles','acute','exactly 2 congruent sides and 3 acute angles'],
 ['equilateral','acute','3 congruent sides and 3 acute angles'],
];
const TRI_BOTH_ANGLES:[[number,number,number],SideClass,AngleClass][]=[
 [[28,62,90],'scalene','right'],[[45,45,90],'isosceles','right'],[[25,40,115],'scalene','obtuse'],
 [[32,32,116],'isosceles','obtuse'],[[48,58,74],'scalene','acute'],[[60,60,60],'equilateral','acute'],[[42,69,69],'isosceles','acute'],
];
const TRI_PICK_SETS:[SideClass,AngleClass,[number,number,number],[number,number,number][]][]=[
 ['scalene','obtuse',[22,38,120],[[30,60,90],[30,30,120]]],
 ['isosceles','obtuse',[30,30,120],[[24,36,120],[45,45,90]]],
 ['scalene','right',[35,55,90],[[45,45,90],[25,35,120]]],
 ['isosceles','right',[45,45,90],[[32,58,90],[40,70,70]]],
 ['isosceles','acute',[40,70,70],[[60,60,60],[30,30,120]]],
];
const TRI_TWO_ANGLE:[number,number,SideClass,AngleClass,string][]=[
 [35,55,'scalene','right','none of its sides are congruent'],
 [25,25,'isosceles','obtuse','exactly two of its sides are congruent'],
 [60,60,'equilateral','acute','all three of its sides are congruent'],
 [22,38,'scalene','obtuse','none of its sides are congruent'],
 [45,45,'isosceles','right','exactly two of its sides are congruent'],
 [48,62,'scalene','acute','none of its sides are congruent'],
];
type HierarchyNode=Extract<FigureSpec,{kind:'hierarchy'}>['nodes'][number];
const hNode=(label:string):HierarchyNode=>({label});
const hBlank=(label:string):HierarchyNode=>({label,blank:true});
const QUAD_CHAINS:{nodes:HierarchyNode[];prompt:string;answer:string;wrong:string[];why:string}[]=[
 {nodes:[hNode('Quadrilateral'),hBlank('Box A'),hBlank('Box B'),hNode('Square')],prompt:'Each shape below can also be described by every shape above it. Using tiles from trapezoid, triangle, rhombus, and parallelogram, which pair completes the diagram?',answer:'Box A: Parallelogram · Box B: Rhombus',wrong:['Box A: Trapezoid · Box B: Rhombus','Box A: Rhombus · Box B: Parallelogram','Box A: Parallelogram · Box B: Trapezoid'],why:'Every square is a rhombus, every rhombus is a parallelogram, and every parallelogram is a quadrilateral. A trapezoid has only 1 pair of parallel sides and a triangle has only 3 sides.'},
 {nodes:[hNode('Quadrilateral'),hBlank('Box A'),hBlank('Box B'),hNode('Square')],prompt:'Each shape below can also be described by every shape above it. Using tiles from trapezoid, triangle, rectangle, and parallelogram, which pair completes the diagram?',answer:'Box A: Parallelogram · Box B: Rectangle',wrong:['Box A: Rectangle · Box B: Parallelogram','Box A: Trapezoid · Box B: Rectangle','Box A: Parallelogram · Box B: Trapezoid'],why:'Every square is a rectangle, every rectangle is a parallelogram, and every parallelogram is a quadrilateral. Going downward goes from broader to more specific.'},
 {nodes:[hNode('Quadrilateral'),hBlank('Missing shape'),hNode('Rectangle'),hNode('Square')],prompt:'Each shape below can also be called by every name above it. Which shape fills the missing box?',answer:'Parallelogram',wrong:['Trapezoid','Rhombus','Triangle'],why:'Every rectangle is a parallelogram (2 pairs of parallel sides), and every parallelogram is a quadrilateral.'},
 {nodes:[hNode('Quadrilateral'),hBlank('Missing shape'),hNode('Rhombus'),hNode('Square')],prompt:'Each shape below can also be called by every name above it. Which shape fills the missing box?',answer:'Parallelogram',wrong:['Trapezoid','Rectangle','Triangle'],why:'Every rhombus is a parallelogram (2 pairs of parallel sides), and every parallelogram is a quadrilateral.'},
 {nodes:[hNode('Quadrilateral'),hNode('Parallelogram'),hBlank('Missing shape'),hNode('Square')],prompt:'Each shape below can also be called by every name above it. Which shape fills the missing box?',answer:'Rhombus',wrong:['Trapezoid','Triangle','Pentagon'],why:'Every square is a rhombus (4 congruent sides), and every rhombus is a parallelogram.'},
 {nodes:[hNode('Quadrilateral'),hNode('Parallelogram'),hBlank('Missing shape'),hNode('Square')],prompt:'Each shape below can also be called by every name above it. Which shape fills the missing box?',answer:'Rectangle',wrong:['Trapezoid','Triangle','Hexagon'],why:'Every square is a rectangle (4 right angles), and every rectangle is a parallelogram.'},
];
const QUAD_TREE_RULES:{text:string;answer:string;wrong:string[];why:string}[]=[
 {text:'In a quadrilateral hierarchy, each lower shape can also be called by every name above it. Which shape sits directly above both rectangle and rhombus?',answer:'Parallelogram',wrong:['Square','Trapezoid','Triangle'],why:'Both rectangles and rhombuses are parallelograms, because both have 2 pairs of parallel sides.'},
 {text:'In a quadrilateral hierarchy, which shape sits directly below both rectangle and rhombus?',answer:'Square',wrong:['Parallelogram','Trapezoid','Quadrilateral'],why:'A square has 4 right angles (so it is a rectangle) and 4 congruent sides (so it is a rhombus).'},
 {text:'Which quadrilateral does NOT sit on the chain from quadrilateral down to square? (In this book, a trapezoid has exactly 1 pair of parallel sides.)',answer:'Trapezoid',wrong:['Parallelogram','Rectangle','Rhombus'],why:'Parallelograms, rectangles, rhombuses, and squares all have 2 pairs of parallel sides. A trapezoid has only 1 pair, so it branches off separately.'},
 {text:'Which shape belongs at the very top of a hierarchy that contains all four-sided polygons?',answer:'Quadrilateral',wrong:['Parallelogram','Rectangle','Square'],why:'Every four-sided polygon is a quadrilateral, so it is the broadest category at the top.'},
 {text:'In the chain Quadrilateral → Parallelogram → Rectangle → Square, which statement is true?',answer:'Every square is also a parallelogram',wrong:['Every parallelogram is also a square','Every rectangle is also a square','Every quadrilateral is also a rectangle'],why:'A lower shape always belongs to every category above it. Square is below parallelogram, so every square is a parallelogram.'},
];
const QUAD_FILLS:[string,string,string[],string][]=[
 ['A ______ is never a parallelogram.','Trapezoid',['Rectangle','Square','Rhombus'],'A trapezoid has exactly 1 pair of parallel sides, while every parallelogram has 2 pairs.'],
 ['A ______ is always a rhombus.','Square',['Rectangle','Parallelogram','Trapezoid'],'Every square has 4 congruent sides, so every square is also a rhombus.'],
 ['A ______ is always a parallelogram.','Rectangle',['Trapezoid','Quadrilateral','Triangle'],'Every rectangle has 2 pairs of parallel sides, so it is always a parallelogram.'],
 ['A ______ is always a rectangle.','Square',['Rhombus','Parallelogram','Trapezoid'],'Every square has 4 right angles and 2 pairs of parallel sides, so it is always a rectangle.'],
 ['A ______ is always both a rectangle and a rhombus.','Square',['Parallelogram','Rectangle','Rhombus'],'Only a square is guaranteed to have both 4 right angles (rectangle) and 4 congruent sides (rhombus).'],
 ['A ______ is never a rectangle.','Trapezoid',['Square','Parallelogram','Rhombus'],'A rectangle has 2 pairs of parallel sides, while a trapezoid has only 1 pair.'],
];
const QUAD_PAIRED_CLAIMS:Claim[]=[
 {text:'Elena claims a rhombus is sometimes a square, and a square is always a rhombus. Is she correct, and why?',answer:'Yes. Every square has 4 congruent sides, while a rhombus does not have to have 4 right angles.',wrong:['Yes. A rhombus has 4 right angles and a square does not.','No. A rhombus is always a square, and a square is sometimes a rhombus.','No. Squares and rhombuses have nothing in common.']},
 {text:'Theo claims a rectangle is sometimes a square, and a square is always a rectangle. Is he correct, and why?',answer:'Yes. Every square has 4 right angles and 2 pairs of parallel sides, while a rectangle does not need 4 congruent sides.',wrong:['No. A rectangle is always a square.','No. A square is never a rectangle because its sides are equal.','Yes. A square is only a rectangle when its sides are different lengths.']},
 {text:'Rosa claims a parallelogram is sometimes a rectangle, and a rectangle is always a parallelogram. Is she correct, and why?',answer:'Yes. Every rectangle has 2 pairs of parallel sides, while a parallelogram does not have to have 4 right angles.',wrong:['No. Every parallelogram is a rectangle.','No. A rectangle is never a parallelogram.','Yes. A rectangle has only 1 pair of parallel sides.']},
 {text:'Juan claims a trapezoid is sometimes a parallelogram. Is he correct, and why?',answer:'No. A trapezoid has exactly 1 pair of parallel sides, while a parallelogram has 2 pairs.',wrong:['Yes. Both have parallel sides, so some trapezoids are parallelograms.','Yes, whenever a trapezoid has two right angles.','No. A trapezoid has no parallel sides at all.']},
 {text:'Maya claims a square is sometimes a parallelogram, and a parallelogram is always a square. Is she correct, and why?',answer:'No, she flipped them. Every square is a parallelogram, while a parallelogram is only sometimes a square.',wrong:['Yes. Every parallelogram has 4 equal sides and 4 right angles.','No. Neither shape is ever the other.','Yes. A square is only a parallelogram when turned sideways.']},
];
const PLAIN_PRISMS:[number,number,number][]=[[9,6,4],[11,5,3],[7,12,4],[6,14,5],[10,4,7],[8,12,5]];
const PRISM_VOL_SETS:[number,number,number][]=[[9,5,4],[11,6,3],[12,5,7],[8,9,5],[14,4,6],[7,10,5]];
const BASE_AREA_SETS:[number,number][]=[[32,6],[45,8],[54,7],[28,9],[64,4],[48,5]];
const CUBE_ITEMS=['gift box','storage bin','jewelry box','wooden block','pencil holder','shipping box','display cube'];
const CRATE_SETS:[number,number,number,number,string][]=[
 [5,4,10,15,'boot'],[8,3,10,24,'cereal'],[6,5,8,18,'cracker'],[5,3,12,25,'tissue'],[7,4,10,16,'snack'],
];
const DIM_SINGLE:{V:number;ok:[number,number,number];bad:[number,number,number][]}[]=[
 {V:1800,ok:[10,12,15],bad:[[10,14,15],[12,12,12],[8,15,16]]},
 {V:2400,ok:[10,12,20],bad:[[12,14,15],[8,15,18],[10,15,15]]},
 {V:3600,ok:[12,15,20],bad:[[10,16,20],[12,12,24],[15,15,15]]},
 {V:1440,ok:[8,12,15],bad:[[9,10,15],[8,14,14],[6,15,18]]},
 {V:2880,ok:[12,12,20],bad:[[10,16,16],[8,18,22],[12,15,15]]},
 {V:960,ok:[8,10,12],bad:[[6,12,12],[8,8,14],[10,10,10]]},
];
const DIM_PAIRS:{V:number;ok:[[number,number,number],[number,number,number]];bad:[[number,number,number],[number,number,number]]}[]=[
 {V:3600,ok:[[12,15,20],[10,18,20]],bad:[[14,15,18],[12,16,20]]},
 {V:2400,ok:[[8,15,20],[10,12,20]],bad:[[10,14,18],[12,12,16]]},
 {V:2160,ok:[[9,12,20],[10,12,18]],bad:[[8,15,16],[12,12,14]]},
 {V:1800,ok:[[9,10,20],[10,12,15]],bad:[[8,12,20],[12,12,12]]},
 {V:2880,ok:[[8,15,24],[10,16,18]],bad:[[12,14,18],[9,16,18]]},
];
const L_ALL:{tiers:[[number,number],[number,number]];d:number;u:string}[]=[
 {tiers:[[9,4],[3,3]],d:5,u:'cm'},{tiers:[[12,3],[5,4]],d:4,u:'in.'},{tiers:[[11,5],[4,3]],d:4,u:'ft'},
 {tiers:[[8,4],[3,5]],d:6,u:'cm'},{tiers:[[10,5],[4,2]],d:5,u:'m'},{tiers:[[12,4],[5,3]],d:6,u:'in.'},
];
const L_MISS:{tiers:[[number,number],[number,number]];d:number;u:string}[]=[
 {tiers:[[10,3],[4,5]],d:5,u:'cm'},{tiers:[[12,5],[5,4]],d:3,u:'ft'},{tiers:[[9,3],[4,4]],d:6,u:'in.'},
 {tiers:[[11,4],[3,4]],d:5,u:'cm'},{tiers:[[10,6],[4,3]],d:4,u:'in.'},{tiers:[[8,5],[3,3]],d:7,u:'ft'},
];
const STAIRS:{tiers:[number,number][];d:number;u:string}[]=[
 {tiers:[[9,2],[6,2],[3,2]],d:4,u:'ft'},{tiers:[[12,2],[8,2],[4,2]],d:5,u:'ft'},{tiers:[[9,3],[6,2],[3,2]],d:3,u:'cm'},
 {tiers:[[10,2],[7,2],[3,2]],d:4,u:'in.'},{tiers:[[12,2],[8,3],[4,2]],d:4,u:'ft'},{tiers:[[8,2],[5,2],[2,2]],d:5,u:'cm'},
];
const NOTCHED_CUBES:{l:number;w:number;h:number;rm:[number,number,number][]}[]=[
 {l:4,w:2,h:2,rm:[[3,0,1],[2,0,1]]},
 {l:4,w:2,h:2,rm:[[3,0,1],[3,1,1],[2,0,1]]},
 {l:3,w:2,h:2,rm:[[2,0,1]]},
 {l:4,w:2,h:3,rm:[[3,0,2],[2,0,2],[3,1,2]]},
 {l:3,w:3,h:2,rm:[[2,0,1],[2,1,1]]},
];
// All 6 unordered pairs of {0,1,2,3} as [okPos0, okPos1, badPos0, badPos1], with okPos0 < okPos1.
const PAIR_PERMS:[number,number,number,number][]=[[0,1,2,3],[0,2,1,3],[0,3,1,2],[1,2,0,3],[1,3,0,2],[2,3,0,1]];
const compVol=(tiers:[number,number][],d:number)=>d*tiers.reduce((s,[w,h])=>s+w*h,0);
const triAlt=(angles:[number,number,number],s:SideClass,showAngles:boolean)=>{
 const marks=s==='equilateral'?'one tick mark on every side':s==='isosceles'?'one tick mark on two sides and two tick marks on the third side':'one, two, and three tick marks on its three sides';
 const max=Math.max(...angles);
 const ang=showAngles?(max===90?`angles of ${angles.filter(a=>a!==90).join('° and ')}° and a right-angle square`:`angles of ${angles.join('°, ')}°`):(max===90?'a right-angle square at one corner':max>90?'one wide corner and two narrow corners':'three narrow corners');
 return `A triangle with ${marks}, and ${ang}`;
};

export function geometryQuestion(skill:string,seed:number):Question {
 if(!geometrySkills.some(s=>s.id===skill)||!Number.isSafeInteger(seed)||seed<0||seed>1000000)throw new Error('Invalid geometry parameters');
 const v=seed%4,k=Math.floor(seed/4)%997;
 let text='',answer='',solution='',hint='',choices:string[]|undefined,figure:FigureSpec|undefined;
 let difficulty:Question['difficulty']=2;
 let format='classify';
 let source='Family-supplied Go Math! Grade 5 Chapter 11 pages: Lessons 11.1–11.7 and the Mid-Chapter Checkpoint (5.G.3, 5.G.4, 5.MD.3, 5.MD.4). Original practice questions.';
 const choose=(correct:string,others:string[])=>{answer=correct;const all=[correct,...others];const shift=seed%all.length;choices=[...all.slice(shift),...all.slice(0,shift)];};
 // Rotate by (seed + step) for new skills so neither v = seed % 4 nor a k % 2 split pins the answer button.
 const chooseNew=(correct:string,others:string[],step=k)=>{answer=correct;const all=[correct,...others];const shift=(seed+step)%all.length;choices=[...all.slice(shift),...all.slice(0,shift)];};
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
 case 'geo-tri-both': {
  source=REVIEW_SOURCE;hint='Check sides first (0 equal: scalene, 2 equal: isosceles, 3 equal: equilateral), then the largest angle (under 90°: acute, 90°: right, over 90°: obtuse).';
  format=['describe','both-figure','pick-figure','two-angles-or-impossible'][v];difficulty=v===0?2:3;
  const pair=(s:SideClass,a:AngleClass)=>`${cap(s)} and ${a}`;
  const otherPairs=(s:SideClass,a:AngleClass)=>TRI_BOTH_DESC.map(([x,y])=>pair(x,y)).filter(p=>p!==pair(s,a));
  if(v===0){const [s,a,desc]=at(TRI_BOTH_DESC,k*3),who=at(NAMES_PEOPLE,k),opts=otherPairs(s,a);
   text=`${who} drew a triangle with ${desc}. Which two terms accurately describe the triangle?`;
   chooseNew(pair(s,a),[at(opts,k),at(opts,k+2),at(opts,k+4)]);
   solution=`By sides, it is ${s}. By angles, it is ${a}. Together, it is ${answer}.`;}
  else if(v===1){const [angles,s,a]=at(TRI_BOTH_ANGLES,k*2+1),opts=otherPairs(s,a),max=Math.max(...angles);
   figure={kind:'triangle',alt:triAlt(angles,s,true),angles,ticks:true,turn:at([0,18,-16,30,-24,12],k)};
   text='Classify the triangle by both its sides (tick marks) and its angles.';
   chooseNew(pair(s,a),[at(opts,k),at(opts,k+2),at(opts,k+4)]);
   solution=`The tick marks show it is ${s}. ${angleReason(max)}, so it is ${a}. Together: ${answer}.`;}
  else if(v===2){const [s,a,good,bads]=at(TRI_PICK_SETS,k),turns=[at([0,20,-18],k),at([-25,15,32],k),at([28,-12,0],k)];
   const all:{angles:[number,number,number];ok:boolean}[]=[{angles:good,ok:true},{angles:bads[0],ok:false},{angles:bads[1],ok:false}];
   const shift=k%3,ordered=[...all.slice(shift),...all.slice(0,shift)],labels=['Triangle A','Triangle B','Triangle C'];
   const okIdx=ordered.findIndex(x=>x.ok);
   // Equal angles sit opposite equal sides (Law of Sines), so sideClass classifies angle triples too.
   figure={kind:'group',alt:'Three triangles labeled A, B, and C with side tick marks and any right angle marked',items:ordered.map((x,i)=>({label:labels[i],figure:{kind:'triangle',alt:triAlt(x.angles,sideClass(x.angles),false),angles:x.angles,ticks:true,hideAngles:true,turn:turns[i]}}))};
   text=`Which triangle is ${s} and ${a}?`;chooseNew(labels[okIdx],labels.filter((_,i)=>i!==okIdx));
   solution=ordered.map((x,i)=>`${labels[i]} is ${sideClass(x.angles)} and ${angleClass(Math.max(...x.angles))}`).join('; ')+`. So ${answer} is ${s} and ${a}.`;}
  else if(k%2===0){const imp=at(['Equilateral and right','Equilateral and obtuse'],k/2),valid=TRI_BOTH_DESC.map(([x,y])=>pair(x,y));
   text='Which kind of triangle is NOT possible to draw?';
   chooseNew(imp,[at(valid,k),at(valid,k+2),at(valid,k+4)],k/2);
   solution=`Every equilateral triangle has three 60° angles, so it can only be acute—never right or obtuse. ${answer} is not possible.`;}
  else {const [x,y,s,a,desc]=at(TRI_TWO_ANGLE,(k-1)/2),z=180-x-y,opts=otherPairs(s,a);
   text=`Two angles of a triangle measure ${x}° and ${y}°, and ${desc}. Classify the triangle by both its sides and its angles.`;
   chooseNew(pair(s,a),[at(opts,k),at(opts,k+2),at(opts,k+4)],(k-1)/2);
   solution=`The third angle is 180° − ${x}° − ${y}° = ${z}°. ${angleReason(Math.max(x,y,z))}, so it is ${a}, and by sides it is ${s}. ${answer}.`;}
  break;}
 case 'geo-quad-tree': {
  source=REVIEW_SOURCE;hint='In a hierarchy, each shape below can also be called by every name above it. In this book, a trapezoid has exactly 1 pair of parallel sides, so it is never a parallelogram.';
  format=['hierarchy-blank','hierarchy-rule','fill-quad','paired-claim'][v];difficulty=v===2?2:3;
  if(v===0){const item=at(QUAD_CHAINS,k);
   figure={kind:'hierarchy',alt:`Vertical hierarchy from top to bottom: ${item.nodes.map(n=>n.blank?`blank ${n.label}`:n.label).join(', then ')}`,nodes:item.nodes};
   text=item.prompt;chooseNew(item.answer,item.wrong);solution=`${item.why} ${answer}.`;}
  else if(v===1){const item=at(QUAD_TREE_RULES,k);text=item.text;chooseNew(item.answer,item.wrong);solution=`${item.why} ${answer}.`;}
  else if(v===2){const [stmt,ans,wrong,why]=at(QUAD_FILLS,k);text=`Choose the quadrilateral that makes the statement true: “${stmt}”`;chooseNew(ans,wrong);solution=`${stmt.replace('______',ans.toLowerCase())} ${why} ${answer}.`;}
  else {const c=at(QUAD_PAIRED_CLAIMS,k);text=c.text;chooseNew(c.answer,c.wrong);solution=`${answer} Check the exact definitions (parallel sides, right angles, and congruent sides).`;}
  break;}
 case 'geo-formula': {
  source=REVIEW_SOURCE;hint='Use V = l × w × h (or V = B × h, where B is the base area). Always multiply the dimensions—do not add them.';
  format=['formula','plain-prism','cube-or-layers','crate'][v];difficulty=v===0?1:v===3?3:2;
  if(v===0){const [l,w,h]=at(PLAIN_PRISMS,k),u=at(['in.','cm','ft'],k),V=l*w*h,who=at(NAMES_PEOPLE,k);
   figure={kind:'box',alt:`A rectangular prism labeled ${l} ${u} long, ${w} ${u} wide, and ${h} ${u} high`,l,w,h,dims:[`${l} ${u}`,`${w} ${u}`,`${h} ${u}`],plain:true};
   text=`${who} stores trading cards in a box like the one shown. Which equation represents the volume V of the box?`;
   chooseNew(`V = ${l} × ${w} × ${h}`,[`V = ${l} + ${w} + ${h}`,`V = ${l} × ${w} + ${h}`,`V = (${l} + ${w}) × ${h}`]);
   solution=`Volume of a rectangular prism is length × width × height: ${answer} (which equals ${fmt(V)} cu ${u}). Adding dimensions does not give volume.`;}
  else if(v===1&&k%2===0){const [l,w,h]=at(PRISM_VOL_SETS,k/2),u=at(['in.','cm','ft','m'],k/2),V=l*w*h;
   figure={kind:'box',alt:`A rectangular prism labeled ${l} ${u} long, ${w} ${u} wide, and ${h} ${u} high`,l,w,h,dims:[`${l} ${u}`,`${w} ${u}`,`${h} ${u}`],plain:true};
   text=`What is the volume of this rectangular prism, in cubic ${UNIT_WORD[u]}?`;numeric(V);
   solution=`Multiply length × width × height: ${l} × ${w} × ${h} = ${l*w} × ${h} = ${V}. The volume is ${V} cu ${u}.`;}
  else if(v===1){const [B,h]=at(BASE_AREA_SETS,(k-1)/2),u=at(['cm','in.','ft'],(k-1)/2),V=B*h;
   text=`A rectangular prism has a base area B of ${B} square ${UNIT_WORD[u]} and a height h of ${h} ${u}. What is its volume, in cubic ${UNIT_WORD[u]}?`;numeric(V);
   solution=`Use V = B × h: ${B} × ${h} = ${V}. The volume is ${V} cu ${u}.`;}
  else if(v===2&&k%2===0){const e=at([4,5,6,7,8,9,10],k/2),item=at(CUBE_ITEMS,k/2),u=at(['in.','cm','ft'],k/2),V=e*e*e,who=at(NAMES_PEOPLE,k/2);
   text=`${who} has a cube-shaped ${item}. Each edge of the cube is ${e} ${UNIT_WORD[u]}. What is the volume of the ${item}, in cubic ${UNIT_WORD[u]}?`;numeric(V);
   solution=`A cube has equal length, width, and height: ${e} × ${e} × ${e} = ${e*e} × ${e} = ${V} (not ${e} × 3 = ${e*3}). The volume is ${V} cu ${u}.`;}
  else if(v===2){const idx=(k-1)/2,[l,w,h]=at([[6,4,3],[5,4,2],[7,3,4],[6,3,5],[4,4,3],[8,3,2]] as [number,number,number][],idx),u=at(['in.','cm','ft'],idx),who=at(NAMES_PEOPLE,idx+2),askLayers=idx%2===1;
   figure={kind:'box',alt:`A rectangular prism of 1-${UNIT_SING[u]} cubes labeled ${l} ${u} long, ${w} ${u} wide, and ${h} ${u} high`,l,w,h,dims:[`${l} ${u}`,`${w} ${u}`,`${h} ${u}`]};
   if(askLayers){text=`${who} built this rectangular prism using 1-${UNIT_SING[u]} cubes. Each cube has a volume of 1 cu ${u}. How many horizontal layers of cubes are in the prism?`;numeric(h);
    solution=`The height is ${h} ${u}, so there are ${h} layers of cubes (each layer has ${l} × ${w} = ${l*w} cubes, for ${l*w*h} total).`;}
   else {text=`${who} built this rectangular prism using 1-${UNIT_SING[u]} cubes. How many cubes make up one horizontal layer?`;numeric(l*w);
    solution=`One layer is ${l} cubes long by ${w} cubes wide: ${l} × ${w} = ${l*w} cubes per layer (with ${h} layers, the total volume is ${l*w*h} cu ${u}).`;}}
  else if(k%2===0){const [l,w,h,n,item]=at(CRATE_SETS,k/2),V1=l*w*h,Vt=V1*n;
   text=`A shipping crate holds ${n} ${item} boxes. Each ${item} box measures ${l} inches by ${w} inches by ${h} inches. What is the approximate volume of the crate, in cubic inches?`;numeric(Vt);
   solution=`First find one box: ${l} × ${w} × ${h} = ${V1} cu in. (not ${l} + ${w} + ${h} = ${l+w+h}). Then multiply by ${n} boxes: ${V1} × ${n} = ${Vt} (${fmt(Vt)} cu in.).`;}
  else {const idx=(k-1)/2,[l,w,h,n,item]=at(CRATE_SETS,idx),V1=l*w*h,Vt=V1*n,s1=l+w+h,st=s1*n,who=at(NAMES_PEOPLE,idx+1);
   text=`A ${item} box measures ${l} in. by ${w} in. by ${h} in., and ${n} of them fill a crate. ${who} says each box has a volume of ${s1} cu in., so the crate is about ${fmt(st)} cu in. What mistake did ${who} make, and what is the crate’s true volume?`;
   chooseNew(`${who} added instead of multiplying; the crate is about ${fmt(Vt)} cu in.`,[`${who} is correct; the crate is about ${fmt(st)} cu in.`,`${who} added instead of multiplying; the crate is about ${fmt(V1)} cu in.`,`${who} multiplied by ${n} instead of dividing; the crate is about ${fmt(V1*n+s1)} cu in.`],idx);
   solution=`${answer} One box is ${l} × ${w} × ${h} = ${V1} cu in., and ${n} × ${V1} = ${fmt(Vt)} cu in.`;}
  break;}
 case 'geo-compare-dims': {
  source=REVIEW_SOURCE;hint='Multiply length × width × height to test each set of dimensions. To find a missing height or layer count, divide volume by the base layer (l × w).';
  format=['match-dims','match-pair','unlabeled-layers','missing-dim'][v];difficulty=v===1?3:2;
  const say=(d:[number,number,number],u:string)=>`${d[0]} ${u} by ${d[1]} ${u} by ${d[2]} ${u}`;
  if(v===0){const item=at(DIM_SINGLE,k),u=at(['in.','cm'],k+Math.floor(k/DIM_SINGLE.length));
   text=`A storage tank has a volume of ${fmt(item.V)} cubic ${UNIT_WORD[u]}. Which could be the dimensions of the tank?`;
   chooseNew(say(item.ok,u),item.bad.map(b=>say(b,u)));
   solution=`${answer}: ${item.ok.join(' × ')} = ${fmt(item.V)} cu ${u}. ` + item.bad.map(b=>`${b.join(' × ')} = ${fmt(b[0]*b[1]*b[2])}`).join('; ')+'.';}
  else if(v===1){const item=at(DIM_PAIRS,k),u=at(['in.','cm'],k);
   const [p0,p1,b0,b1]=at(PAIR_PERMS,k),letters=['A','B','C','D'];
   const ord=new Array<{d:[number,number,number];ok:boolean}>(4);
   ord[p0]={d:item.ok[0],ok:true};ord[p1]={d:item.ok[1],ok:true};ord[b0]={d:item.bad[0],ok:false};ord[b1]={d:item.bad[1],ok:false};
   const ans=`${letters[p0]} and ${letters[p1]}`;
   const allPairs=['A and B','A and C','A and D','B and C','B and D','C and D'].filter(p=>p!==ans);
   text=`A planter box has a volume of ${fmt(item.V)} cubic ${UNIT_WORD[u]}. Test all four: ` + ord.map((e,i)=>`(${letters[i]}) ${say(e.d,u)}`).join(', ') + `. Which two both give ${fmt(item.V)} cubic ${UNIT_WORD[u]}?`;
   chooseNew(ans,[at(allPairs,k),at(allPairs,k+2),at(allPairs,k+4)]);
   solution=ord.map((e,i)=>`(${letters[i]}) ${e.d.join(' × ')} = ${fmt(e.d[0]*e.d[1]*e.d[2])}`).join('; ')+`. So ${answer} both equal ${fmt(item.V)} cu ${u}.`;}
  else if(v===2){const boxes:[number,number,number][]=[[7,3,4],[6,4,3],[5,3,6],[7,4,5],[8,4,3],[5,4,4]];const [l,w,h]=at(boxes,k),T=l*w*h,u=at(['in.','cm'],k+Math.floor(k/boxes.length)),who=at(NAMES_PEOPLE,k+3);
   figure={kind:'box',alt:`An unlabeled wireframe box showing only the bottom layer of unit cubes: ${l} cubes along the front and ${w} cubes deep`,l,w,h,layers:1};
   text=`${who} packed 1-${UNIT_SING[u]} cubes into a box with a volume of ${T} cubic ${UNIT_WORD[u]}. The bottom layer is shown. How many layers of cubes did ${who} pack?`;numeric(h);
   solution=`Count the bottom layer: ${l} cubes long × ${w} cubes deep = ${l*w} cubes per layer. Divide the total volume: ${T} ÷ ${l*w} = ${h} layers.`;}
  else {const [l,w,h]=at([[12,5,7],[15,4,8],[14,5,9],[16,5,7],[11,8,6],[12,9,5]] as [number,number,number][],k),V=l*w*h,u=at(['in.','cm','ft'],k);
   text=`A rectangular prism has a volume of ${V} cubic ${UNIT_WORD[u]}. Its length is ${l} ${u} and its width is ${w} ${u}. What is its height, in ${UNIT_WORD[u]}?`;numeric(h);
   solution=`First multiply length × width: ${l} × ${w} = ${l*w} sq ${u}. Then divide the volume: ${V} ÷ ${l*w} = ${h} ${u}.`;}
  break;}
 case 'geo-composite': {
  source=REVIEW_SOURCE;hint='Break the figure into separate rectangular prisms with no overlap. Multiply length × width × height for each prism, then add them together.';
  format=['l-shape','l-shape-missing','staircase','missing-or-split'][v];difficulty=v===0?2:3;
  type CompositeShow=Extract<FigureSpec,{kind:'composite'}>['show'];
  const lAlt=(tiers:[[number,number],[number,number]],d:number,u:string,show:CompositeShow)=>{
   const [[w0,h0],[w1,h1]]=tiers,H=h0+h1,ledge=w0-w1;
   return `An L-shaped composite prism, ${w0} ${u} wide on the bottom, ${H} ${u} tall on the left, ${d} ${u} deep, ${w1} ${u} wide on the top, ${h0} ${u} tall on the right${show==='missing-h'?'':`, inner riser ${h1} ${u}`}${show==='missing-w'?'':`, right step ${ledge} ${u}`}`;
  };
  if(v===0){const {tiers,d,u}=at(L_ALL,k),[[w0,h0],[w1,h1]]=tiers,Vb=w0*h0*d,Vt=w1*h1*d,V=Vb+Vt;
   figure={kind:'composite',alt:lAlt(tiers,d,u,'all'),d,tiers,unit:u,show:'all'};
   text=`What is the volume of this composite figure, in cubic ${UNIT_WORD[u]}?`;numeric(V);
   solution=`Split horizontally into bottom and top prisms. Bottom: ${w0} × ${h0} × ${d} = ${Vb}. Top: ${w1} × ${h1} × ${d} = ${Vt}. Total: ${Vb} + ${Vt} = ${V} cu ${u}.`;}
  else if(v===1){const {tiers,d,u}=at(L_MISS,k),[[w0,h0],[w1,h1]]=tiers,show:CompositeShow=(k+Math.floor(k/L_MISS.length))%2===0?'missing-h':'missing-w',H=h0+h1,ledge=w0-w1;
   const Vb=w0*h0*d,Vt=w1*h1*d,V=Vb+Vt;
   figure={kind:'composite',alt:lAlt(tiers,d,u,show),d,tiers,unit:u,show};
   text=`Find any unlabeled edge first, then find the volume of this composite figure, in cubic ${UNIT_WORD[u]}.`;numeric(V);
   solution=show==='missing-h'?`Missing top height: ${H} − ${h0} = ${h1} ${u}. Bottom prism: ${w0} × ${h0} × ${d} = ${Vb}. Top prism: ${w1} × ${h1} × ${d} = ${Vt}. Total: ${Vb} + ${Vt} = ${V} cu ${u}.`
    :`Missing right width: ${w0} − ${w1} = ${ledge} ${u}. Left prism: ${w1} × ${H} × ${d} = ${w1*H*d}. Right prism: ${ledge} × ${h0} × ${d} = ${ledge*h0*d}. Total: ${w1*H*d} + ${ledge*h0*d} = ${V} cu ${u}.`;}
  else if(v===2){const {tiers,d,u}=at(STAIRS,k),[[w0,h0],[w1,h1],[w2,h2]]=tiers,H=h0+h1+h2,parts=tiers.map(([w,h])=>w*h*d),V=compVol(tiers,d);
   figure={kind:'composite',alt:`A 3-step staircase prism, ${w0} ${u} wide on the bottom, ${H} ${u} tall on the left, ${d} ${u} deep, ${w2} ${u} wide on the top; middle step ledge ${w1-w2} ${u}, lower step ledge ${w0-w1} ${u}; step risers from bottom to top are ${h0} ${u}, ${h1} ${u}, and ${h2} ${u}`,d,tiers,unit:u,show:'all'};
   text=`What is the volume of this stepped composite figure, in cubic ${UNIT_WORD[u]}?`;numeric(V);
   solution=`Add the three horizontal layers (each ${d} ${u} deep): bottom ${w0} × ${h0} × ${d} = ${parts[0]}, middle ${w1} × ${h1} × ${d} = ${parts[1]}, top ${w2} × ${h2} × ${d} = ${parts[2]}. Total: ${parts.join(' + ')} = ${V} cu ${u}.`;}
  else if(k%2===0){const item=at(NOTCHED_CUBES,k/2),rmSet=new Set(item.rm.map(c=>c.join(',')));
   const cubes=block(item.l,item.w,item.h).filter(c=>!rmSet.has(c.join(','))),N=cubes.length,full=item.l*item.w*item.h;
   figure={kind:'cubes',alt:`A rectangular prism of unit cubes, ${item.l} long, ${item.w} deep, and ${item.h} high, with ${item.rm.length} cube${item.rm.length>1?'s':''} removed from the top-right side`,cubes};
   text='How many unit cubes are needed to build this solid figure? (Only the top-right part of the top layer has cubes removed; there are no hidden gaps.)';numeric(N);
   solution=`A full ${item.l} × ${item.w} × ${item.h} prism holds ${full} cubes. Subtract the ${item.rm.length} missing cube${item.rm.length>1?'s':''}: ${full} − ${item.rm.length} = ${N} unit cubes.`;}
  else {const {tiers,d,u}=at(L_ALL,(k-1)/2),[[w0,h0],[w1,h1]]=tiers,H=h0+h1,V=compVol(tiers,d);
   figure={kind:'composite',alt:lAlt(tiers,d,u,'all'),d,tiers,unit:u,show:'all'};
   text='Which expression shows a correct way to find the volume of this composite figure?';
   const good=`(${w0} × ${h0} × ${d}) + (${w1} × ${h1} × ${d})`;
   chooseNew(good,[`(${w0} × ${H} × ${d}) + (${w1} × ${h1} × ${d})`,`(${w0} + ${h0} + ${d}) + (${w1} + ${h1} + ${d})`,`(${w0} × ${h0}) + (${w1} × ${h1})`],(k-1)/2);
   solution=`Split horizontally into two non-overlapping prisms and add their volumes: ${answer} = ${w0*h0*d} + ${w1*h1*d} = ${V} cu ${u}.`;}
  break;}
 }
 // Lengths such as “4 in.” can end a sentence; keep one period, not two.
 const single=(t:string)=>t.replace(/(?<!\.)\.\.(?!\.)/g,'.');text=single(text);solution=single(solution);
 const q:Question={id:`${skill}:${seed}`,skill,difficulty,kind:choices?'choice':'numeric',family:`${skill}-${v}`,format,text,answer,equivalents:[],choices,solution,hint,misconceptions:{},estimatedSeconds:difficulty>=3?90:60,source,...(figure?{figure}:{}),proof:{op:'geometry',values:[],result:0}};
 if(!text||!answer||!solution||!hint||choices&&(new Set(choices).size!==choices.length||choices.length<3||!choices.includes(answer))||!choices&&!/^\d+$/.test(answer))throw new Error(`Invalid geometry question ${q.id}`);
 return q;
}
// 16 seeds × 17 skills: 272 seeded prompts; four task families per skill, plus deterministic generation.
export const geometryBank=geometrySkills.flatMap(s=>Array.from({length:16},(_,i)=>geometryQuestion(s.id,i)));
export const geometryUnit:Unit={id:'geometry',subject:'Math',title:'Geometry & Volume',zone:'Cube Canyon',subtitle:'Name every shape. Stack every cube. Measure the space.',standard:'5.G.3 · 5.G.4 · 5.MD.3 · 5.MD.4 · 5.MD.5',source:'Based on 16 family-supplied Go Math! Grade 5 Chapter 11 pages (December 13, 2026: Lessons 11.1–11.7 and Mid-Chapter Checkpoint) plus the 6-page Chapter 11 Review/Test (December 16, 2026, pp. 511–516). App skill labels are not official lesson titles.',verified:true,rarity:'LEGENDARY',accent:'#ff9ecb',intel:[
 {title:'Polygon names',text:'A polygon is a closed plane figure made of 3 or more line segments that meet only at their endpoints. 3 sides triangle, 4 quadrilateral, 5 pentagon, 6 hexagon, 7 heptagon, 8 octagon, 9 nonagon, 10 decagon. A heptagon has 7 sides, 7 vertices, and 7 angles.'},
 {title:'Regular or not regular',text:'Congruent means same length (sides) or same measure (angles). Matching tick marks show congruent sides; matching arcs show congruent angles. A regular polygon needs BOTH. A rhombus has congruent sides but not always congruent angles, so it is usually not regular.'},
 {title:'Triangles by sides',text:'Scalene: no congruent sides (8, 10, 6). Isosceles: two congruent sides. Equilateral: three congruent sides. Check the lengths or the tick marks.'},
 {title:'Triangles by angles',text:'The three angles add to 180°. Acute: every angle less than 90°. Right: one 90° angle (a small square mark). Obtuse: one angle more than 90°. Angles of 42° and 48° leave 90°, so that triangle is right.'},
 {title:'Always two acute angles',text:'Every triangle has at least two acute angles. A triangle can be classified both ways at once (such as scalene and right, or isosceles and obtuse). An equilateral triangle is always acute (60°, 60°, 60°), never right or obtuse.'},
 {title:'Quadrilateral family',text:'Trapezoid: exactly one pair of parallel sides. Parallelogram: two pairs. Rectangle: parallelogram with four right angles. Rhombus: parallelogram with four congruent sides. Square: both a rectangle and a rhombus. Arrow marks show parallel sides.'},
 {title:'Quadrilateral hierarchy',text:'In a hierarchy, each lower shape also belongs to every category above it: Quadrilateral → Parallelogram → Rectangle → Square (and → Rhombus → Square). A trapezoid branches off separately because it has only one pair of parallel sides.'},
 {title:'Always, sometimes, never',text:'A square is always a rectangle and always a rhombus; a rhombus is only sometimes a square. Trapezoids are never parallelograms in this book. Opposite sides of a parallelogram are always congruent. A trapezoid can never have three right angles.'},
 {title:'Solid figures',text:'Prism: 2 congruent polygon bases, rectangle lateral faces. Pyramid: 1 polygon base, triangle lateral faces meeting at a vertex. Both are named for their bases (hexagonal prism, square pyramid). Cylinder: 2 circular bases. Cone: 1 circular base. Sphere: no bases. A cube has 6 congruent squares.'},
 {title:'Faces, edges, vertices',text:'A hexagonal prism has 8 faces, 18 edges, and 12 vertices. A hexagonal pyramid has 7 faces, 12 edges, and 7 vertices, and 0 rectangular faces. A polyhedron has only polygon faces, so cylinders, cones, and spheres are not polyhedrons.'},
 {title:'Count unit cubes',text:'A unit cube is 1 unit on each edge. Count column by column or layer by layer. For a prism with a corner removed, start with the full prism and subtract the missing cubes. 18 cubes can make 4 different rectangular prisms: 1 × 1 × 18, 1 × 2 × 9, 1 × 3 × 6, 2 × 3 × 3.'},
 {title:'Volume with cubes',text:'Volume is the space a solid takes up, in cubic units. 7 cm × 5 cm with 3 layers: 35 × 3 = 105 cu cm. 48 cubes with 16 in a layer make 3 layers. Same number of cubes, different cube sizes: 40 cu cm is smaller than 40 cu in.'},
 {title:'Volume formulas & cubes',text:'For any rectangular prism, V = l × w × h, or V = B × h where B is the base area (l × w). For a cube, multiply the edge by itself three times: a 4-in. cube is 4 × 4 × 4 = 64 cu in. Never add the dimensions. To find missing height or layers, divide V by B.'},
 {title:'Estimate & match volume',text:'Fill a crate with smaller boxes: find one box’s volume (l × w × h), then multiply by how many boxes fit. To test which dimensions match a target volume, multiply each triple (more than one triple can give the same volume!).'},
 {title:'Composite figures',text:'Split an L-shaped or stepped figure into non-overlapping rectangular prisms (horizontally or vertically). Subtract to find any unlabeled edge first. Find each prism’s volume with l × w × h, then add them together.'},
]};
