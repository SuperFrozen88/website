import plantItems from './plants-bank.json';
import foodWebItems from './foodwebs-bank.json';
import ecosystemItems from './ecosystems-bank.json';
import matterCycleItems from './mattercycles-bank.json';
import matterItems from './matter-bank.json';
import { mixtureItems } from './mixtures-bank';
import type { ScienceItem } from './mixtures-bank';
import type { Question } from './types';
export const scienceItems:ScienceItem[]=[...mixtureItems,...matterItems,...plantItems,...foodWebItems,...ecosystemItems,...matterCycleItems];
export const sciencePool=(skill:string)=>scienceItems.filter(q=>q.skill===skill);
export function scienceQuestion(skill:string,index:number):Question {
 const item=sciencePool(skill)[index];
 if(!item||!Number.isInteger(index)||index<0)throw new Error('Unknown science question');
 let state=Array.from(skill).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,index+71);
 const choices=[...item.answers];
 for(let i=choices.length-1;i>0;i--){state=(Math.imul(state,1664525)+1013904223)>>>0;const j=state%(i+1);[choices[i],choices[j]]=[choices[j],choices[i]];}
 return {id:`${skill}:${index}`,skill,difficulty:item.difficulty as Question['difficulty'],kind:'choice',family:item.format,text:item.text,answer:item.answers[0],equivalents:[],choices,solution:item.solution,hint:item.hint,misconceptions:Object.fromEntries(item.answers.slice(1).map(a=>[a,skill.startsWith('cyc-')?'Review how matter moves between plants, animals, decomposers, and soil':skill.startsWith('eco-')?'Review how living and nonliving parts of the ecosystem interact':skill.startsWith('web-')?'Review how energy and matter move through the food web':skill.startsWith('plant-')?'Review the plant matter and energy evidence':'Review the claim against the observed properties'])),estimatedSeconds:item.difficulty>=3?80:50,proof:{op:'science',values:[],result:0},format:item.format,source:skill.startsWith('cyc-')?'Family-provided Matter Cycles lesson pages (2026-12-10)':skill.startsWith('eco-')?'Family-provided Ecosystems lesson pages (2026-11-19)':skill.startsWith('web-')?'Family-provided Food Chains and Food Webs lesson pages (2026-11-12)':skill.startsWith('plant-')?'Family-provided Matter and Energy in Plants lesson photos (2026-11-05)':skill.startsWith('mix-')?'Family-provided Grade 5 Mixtures & Chemical Reactions review sheet':'Adapted from James’s TVA Properties of Matter quiz'};
}
export const scienceBank=scienceItems.map((item,i)=>scienceQuestion(item.skill,scienceItems.slice(0,i).filter(q=>q.skill===item.skill).length));
