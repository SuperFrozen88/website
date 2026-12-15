// Internal arithmetic uses integer thousandths. No binary floating-point calculations.
export function parseDecimal(raw:string):number|null {
 const value=raw.trim().replace(/^\$/,'');
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || value.length>40) return null;
 const negative=value.startsWith('-'); const unsigned=value.replace(/^[+-]/,'');
 const [whole='0',fraction='']=unsigned.split('.');
 if(fraction.slice(3).replace(/0/g,'')!=='') return null;
 const n=Number(whole||0)*1000+Number((fraction+'000').slice(0,3));
 return Number.isSafeInteger(n)? (negative?-n:n):null;
}
export function decimal(n:number,places?:number):string {
 if(!Number.isSafeInteger(n)) throw new Error('Expected safe integer thousandths');
 const abs=Math.abs(n); const fraction=String(abs%1000).padStart(3,'0');
 const out=`${n<0?'-':''}${Math.floor(abs/1000)}.${fraction}`;
 return places===undefined?out.replace(/\.?0+$/,''):out.slice(0,out.indexOf('.')+1+places).replace(/\.$/,'');
}
export function equivalent(a:string,b:string):boolean {const x=parseDecimal(a),y=parseDecimal(b);return x!==null&&y!==null&&x===y;}
export function validAnswer(raw:string,q:{kind:string;answer:string;equivalents:string[]}):boolean {return q.kind==='numeric'&&('proof' in q)&&(q as {proof:{op:string}}).proof.op==='geometry'?countWithOptionalUnit(raw)!==null&&countWithOptionalUnit(raw)===normalizeExact(q.answer):q.kind==='numeric'&&('proof' in q)&&['multiply','divide','testskills'].includes((q as {proof:{op:string}}).proof.op)?normalizeExact(raw)!==null&&normalizeExact(raw)===normalizeExact(q.answer):q.kind==='numeric'? [q.answer,...q.equivalents].some(a=>equivalent(raw,a)):[q.answer,...q.equivalents].includes(raw.trim());}
export function roundWhole(n:number):number { return Math.floor((n+500)/1000)*1000; }

// Arbitrary decimal places, bounded input, exact base-ten arithmetic for multiplication.
export function normalizeExact(raw:string):string|null {
 const s=raw.trim().replace(/^\$/,'');
 if(s.length>80||! /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))return null;
 const [w,f='']=s.replace(/^[+-]/,'').split('.');
 const whole=(w||'0').replace(/^0+(?=\d)/,'');const frac=f.replace(/0+$/,'');
 return (s.startsWith('-')&&(whole!=='0'||frac)?'-':'')+whole+(frac?'.'+frac:'');
}
export function multiplyExact(a:string,b:string):string {
 const parts=[a,b].map(raw=>{const s=normalizeExact(raw);if(s===null)throw new Error('Invalid decimal');return {n:BigInt(s.replace('.','')),places:s.split('.')[1]?.length||0};});
 const n=parts[0].n*parts[1].n, places=parts[0].places+parts[1].places;
 const digits=(n<0n?-n:n).toString().padStart(places+1,'0');
 return normalizeExact((n<0n?'-':'')+(places?digits.slice(0,-places)+'.'+digits.slice(-places):digits))!;
}
// Exact base-ten helpers for division. Returns null when the quotient does not terminate.
const readExact=(raw:string)=>{const s=normalizeExact(raw);if(s===null)throw new Error('Invalid decimal');const neg=s.startsWith('-');const [w,f='']=s.replace('-','').split('.');return {n:BigInt(w+f)*(neg?-1n:1n),places:f.length};};
const writeExact=(n:bigint,places:number)=>{const digits=(n<0n?-n:n).toString().padStart(places+1,'0');return normalizeExact((n<0n?'-':'')+(places?digits.slice(0,-places)+'.'+digits.slice(-places):digits))!;};
export function addExact(a:string,b:string,sign:1|-1=1):string {const x=readExact(a),y=readExact(b),places=Math.max(x.places,y.places);return writeExact(x.n*10n**BigInt(places-x.places)+BigInt(sign)*y.n*10n**BigInt(places-y.places),places);}
export function divideExact(a:string,b:string):string|null {
 const x=readExact(a),y=readExact(b);if(y.n===0n)return null;
 let num=x.n*10n**BigInt(y.places),den=y.n*10n**BigInt(x.places);if(den<0n){num=-num;den=-den;}
 for(let places=0;places<=20;places++){const scaled=num*10n**BigInt(places);if(scaled%den===0n)return writeExact(scaled/den,places);}
 return null;
}
export const decimalPlaces=(raw:string)=>normalizeExact(raw)?.split('.')[1]?.length||0;
// Geometry answers are whole-number counts and measures. Accept thousands commas and a trailing
// unit or word, so "24,000", "240 cu ft", "90°", and "3 layers" all parse. A square unit such as
// "sq cm" is rejected because it measures area; "6 square faces" is still a count.
export const hasSquareUnit=(t:string)=>/\bsq\b|\bsq(?:in|ft|cm|mm|m|yd|km|mi)s?\b|\bsquare\s+(?:units?|in(?:ch(?:es)?|s)?\.?|f(?:ee|oo)t|ft|yards?|yds?|mi(?:les?)?|(?:milli|centi|kilo)?met(?:er|re)s?|mm|cm|km|m)(?![a-z])/i.test(t);
export function countWithOptionalUnit(raw:string):string|null {
 const m=raw.trim().match(/^(\d{1,3}(?:,\d{3})+|\d{1,15})\s*(°|[a-z][a-z.]*(?:\s+[a-z][a-z.]*){0,3})?$/i);
 if(!m||hasSquareUnit(m[2]||''))return null;
 return normalizeExact(m[1].replace(/,/g,''));
}
