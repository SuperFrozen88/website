import type { Skill } from './types';
import type { Unit } from './units';
const definitions=[
 ['vocab','Vocabulary','Matter cycle vocabulary','Match microbe, soil, humus, waste, decomposer, and environment to their meanings.'],
 ['cycle','The cycle','Following the Cycle of Matter','Trace matter around the loop: plants → animals → decomposers → soil → plants.'],
 ['plants','The cycle','Where plants get their matter','Plants build their bodies mostly from carbon dioxide and water; soil adds nutrients; sunlight is energy.'],
 ['animals','The cycle','How animals move matter','Animals get matter by eating and return it as carbon dioxide, waste, and eventually their bodies.'],
 ['decomposers','Decomposers','Decomposers & microbes','Explain how fungi and bacteria break remains down outside their bodies and what conditions help them.'],
 ['soil','Soil','Soil & humus','Name soil’s parts and explain how humus returns nutrients from remains to plants.'],
 ['conservation','Matter','Matter is not used up','Explain that matter changes form and moves, but is not created or destroyed.'],
 ['energy','Matter','Energy flows, matter cycles','Separate matter (recycled) from energy (enters as sunlight, leaves as heat).'],
 ['compost','Applying it','Composting','Explain what goes in compost, what decomposers need, and how compost returns matter to soil.'],
 ['breaks','Applying it','When the cycle breaks','Predict what happens when a stage is missing or waste cannot decompose.'],
] as const;
export const matterCycleSkills:Skill[]=definitions.map(([id,group,name,nextStep])=>({unit:'mattercycles',id:`cyc-${id}`,group,name,nextStep}));
export const matterCyclesUnit:Unit={id:'mattercycles',subject:'Science',title:'Matter Cycles',zone:'Recycle Ridge',subtitle:'Break it down. Build it back. Matter never disappears.',standard:'5-LS2-1 · 5-LS1-1',source:'Scope from 4 family-provided Matter Cycles pages (December 10, 2026): packet cover (compost bin), picture vocabulary (decomposer, environment, interactions, microbe, soil, waste), and the Cycle of Matter organizer. Because the supplied pages are short, some questions extend them with standard Grade 5 matter-cycle ideas (NGSS 5-LS2-1, 5-LS1-1). Questions are original; exact quiz coverage is unconfirmed.',verified:true,rarity:'RARE',accent:'#d2a86a',sources:[
 {title:'NGSS 5-LS2-1: Model the movement of matter among plants, animals, decomposers, and the environment',url:'https://www.nextgenscience.org/pe/5-ls2-1-ecosystems-interactions-energy-and-dynamics'},
 {title:'NGSS 5-LS1-1: Plants get the materials they need for growth chiefly from air and water',url:'https://www.nextgenscience.org/pe/5-ls1-1-molecules-organisms-structures-and-processes'},
],intel:[
 {title:'The Cycle of Matter',text:'Plants → animals → decomposers → soil → plants. Animals eat plants, decomposers break down remains and waste, nutrients go into the soil, and plant roots take them up again. The same matter is used over and over.'},
 {title:'Plants ↔ animals',text:'The organizer’s double arrow: matter moves from plants to animals when animals eat, and back toward plants when animals breathe out carbon dioxide and leave waste that enriches soil.'},
 {title:'Where plant matter comes from',text:'Plants build their bodies mostly from carbon dioxide in the air and water. Soil gives water and small amounts of nutrients. Sunlight gives energy, not matter. A tree grows huge, but the soil under it barely shrinks.'},
 {title:'Decomposer',text:'An organism that breaks down the remains of dead plants or animals without need for internal digestion. Mushrooms, molds, and many bacteria release substances that break food down outside their bodies, then absorb it.'},
 {title:'Microbe',text:'A very small life-form, especially a bacterium. Microbes are too small to see, but huge numbers of them do much of the work of decomposition in soil and compost.'},
 {title:'Soil and humus',text:'Soil is a mixture of sand, silt, clay, rock, and humus. Humus is the broken-down remains of plants and animals. It holds nutrients and water for plants. Particle size: sand > silt > clay.'},
 {title:'Waste',text:'Any unused and rejected materials seen as worthless or unwanted. Food scraps and yard waste can decompose and return to the cycle. Glass, metal, and most plastics cannot be broken down by decomposers.'},
 {title:'Matter is not used up',text:'Matter changes form and moves, but it is not created or destroyed. A rotting log becomes nutrients, water, and carbon dioxide. A sealed jar of rotting fruit weighs the same before and after.'},
 {title:'Energy flows, matter cycles',text:'Energy enters as sunlight, passes through food chains, and leaves as heat; it is not recycled, so the Sun must keep shining. Matter loops around and is reused. A warm compost pile shows decomposers releasing heat.'},
 {title:'Composting',text:'Compost is decomposed food and yard waste. Decomposers need moisture, air, and warmth, so keep the pile damp and turn it. Chopped scraps break down faster. Keep out plastic and meat. Finished compost adds humus and nutrients to soil.'},
]};
