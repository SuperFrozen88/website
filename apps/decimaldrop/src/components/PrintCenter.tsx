import { useState } from 'react';
import { createPortal } from 'react-dom';
import { HABITS, maxPoints, paperTest, practiceFor, type Habit, type PaperProblem } from '../engine/paper-test';
import { Icon } from './Icon';
type Style='coached'|'real';
const SPACE={1:'space-1',2:'space-2',3:'space-3'} as const;
// The same sheets render twice: as an on-screen preview, and in a body-level container that is
// the only thing shown when printing (see .print-root in styles.css).
export function PrintCenter(){
 const [versionText,setVersionText]=useState('1'),[version,setVersion]=useState(1),[style,setStyle]=useState<Style>('coached'),[guide,setGuide]=useState(true),[answerKey,setAnswerKey]=useState(false);
 const sheets=<Sheets version={version} style={style} guide={guide} answerKey={answerKey}/>;
 return <section className="panel print-center" id="print-center" aria-labelledby="print-title">
  <div className="section-heading"><div><p className="eyebrow">PAPER PRACTICE</p><h2 id="print-title">Print a practice test</h2><p>Ten problems in the style of the chapter test. The parent guide scores habits you can see on the paper, so it has no answers on it.</p></div><Icon name="Printer" size={24}/></div>
  <div className="print-controls">
   <label className="print-version">Version<input type="number" min={1} max={999} step={1} value={versionText} onChange={e=>{setVersionText(e.target.value);const n=Number(e.target.value);if(Number.isInteger(n)&&n>=1&&n<=999)setVersion(n);}} onBlur={()=>setVersionText(String(version))}/></label>
   <fieldset><legend>Student copy</legend>
    <label><input type="radio" name="print-style" checked={style==='coached'} onChange={()=>setStyle('coached')}/> Coached: habit reminders under each problem</label>
    <label><input type="radio" name="print-style" checked={style==='real'} onChange={()=>setStyle('real')}/> Like the real test: no reminders</label>
   </fieldset>
   <fieldset><legend>Parent pages</legend>
    <label><input type="checkbox" checked={guide} onChange={e=>setGuide(e.target.checked)}/> Scoring guide (no answers)</label>
    <label><input type="checkbox" checked={answerKey} onChange={e=>setAnswerKey(e.target.checked)}/> Answer key (separate last page)</label>
   </fieldset>
   <button className="primary" onClick={()=>window.print()}><Icon name="Printer" size={18}/> Print</button>
  </div>
  <p className="print-tip"><Icon name="Info" size={15}/> Start with a coached copy. Once the habits show up on their own, print a new version “like the real test” to see whether they stick. Each version number always prints the same problems.</p>
  <div className="print-preview" role="region" aria-label="Print preview">{sheets}</div>
  {createPortal(<div className="print-root">{sheets}</div>,document.body)}
 </section>;
}
function Sheets({version,style,guide,answerKey}:{version:number;style:Style;guide:boolean;answerKey:boolean}){
 const problems=paperTest(version);
 return <div className="paper-set">
  <StudentTest problems={problems} version={version} style={style}/>
  {guide&&<ParentGuide problems={problems} version={version}/>}
  {answerKey&&<AnswerKey problems={problems} version={version}/>}
 </div>;
}
function StudentTest({problems,version,style}:{problems:PaperProblem[];version:number;style:Style}){
 return <article className="paper student-test" aria-label="Student practice test">
  <header className="paper-head"><div><h3>Dividing Decimals · Practice Test</h3><p>Version {version}{style==='coached'?' · coached':''}</p></div><div className="paper-name"><span>Name</span><span>Date</span></div></header>
  {style==='coached'&&<div className="paper-routine"><strong>For every problem:</strong> Read it twice and underline the question → Estimate → Solve and show your work → Check that it makes sense, then check it backward → Explain with “because” and numbers.</div>}
  {problems.map(p=><section key={p.n} className="paper-problem">
   <Problem p={p}/>
   {style==='coached'&&<div className="paper-habits">{p.habits.map(h=><Reminder key={h} habit={h}/>)}</div>}
  </section>)}
 </article>;
}
const Work=({space}:{space:1|2|3})=><div className={`work-space ${SPACE[space]}`} aria-hidden="true"/>;
const AnswerLine=({line}:{line:string})=><p className="answer-line">{line==='$'?<>$<i/></>:<><i/>{line}</>}</p>;
function Problem({p}:{p:PaperProblem}){
 const head=<><p className="paper-q"><b>{p.n}.</b> {p.text}</p>{p.list&&<ul className="paper-list">{p.list.map(item=><li key={item}>{item}</li>)}</ul>}</>;
 if(p.table)return <>{head}<table className="paper-table"><thead><tr><th>{p.table.head[0]}</th><th>{p.table.head[1]}</th></tr></thead><tbody>{p.table.rows.map(r=><tr key={r}><td>{r}</td><td/></tr>)}</tbody></table><Work space={p.space}/></>;
 if(p.parts.every(x=>x.line==='yes-no'))return <>{head}<div className="circle-rows">{p.parts.map(x=><div key={x.label}><b>{x.label}.</b><span>{x.prompt}</span><span className="circle-choice">Yes</span><span className="circle-choice">No</span></div>)}</div><Work space={1}/></>;
 if(p.parts.length===1)return <>{head}<Work space={p.space}/>{p.parts[0].line!==undefined&&<AnswerLine line={p.parts[0].line}/>}</>;
 return <>{head}{p.parts.map(x=><div key={x.label} className="paper-part"><p><b>{x.label}.</b> {x.prompt}</p><Work space={x.line===undefined?2:1}/>{x.line!==undefined&&<AnswerLine line={x.line}/>}</div>)}</>;
}
function Reminder({habit}:{habit:Habit}){
 const h=HABITS.find(x=>x.id===habit)!;
 return habit==='estimate'||habit==='check'?<span className="habit-chip"><i className="box"/>{h.kid}<i className="blank"/></span>:<span className="habit-chip"><i className="box"/>{h.kid}</span>;
}
function ParentGuide({problems,version}:{problems:PaperProblem[];version:number}){
 const columns=HABITS.filter(h=>problems.some(p=>p.habits.includes(h.id)));
 return <article className="paper parent-guide" aria-label="Parent scoring guide">
  <header className="paper-head"><div><h3>Parent scoring guide · Version {version}</h3><p>No answers on this page. Score the habits you can see.</p></div></header>
  <p className="guide-intro">For each box, write <b>1</b> if you can see the habit on the paper and <b>0</b> if you can’t. Gray boxes don’t apply. Score the paper as it was turned in, before you talk about it. “Makes sense” compares the answer with the <i>student’s own</i> estimate, so you don’t need an answer key.</p>
  <table className="guide-table"><thead><tr><th>Problem</th>{columns.map(h=><th key={h.id} title={h.name}>{h.name}</th>)}<th>Score</th></tr></thead>
   <tbody>{problems.map(p=><tr key={p.n}><td><b>{p.n}.</b> {p.title}</td>{columns.map(h=><td key={h.id} className={p.habits.includes(h.id)?'score-box':'not-scored'}>{p.habits.includes(h.id)?'':'—'}</td>)}<td className="row-total">/ {p.habits.length}</td></tr>)}</tbody>
   <tfoot><tr><td><b>Total</b></td>{columns.map(h=><td key={h.id} className="row-total">/ {problems.filter(p=>p.habits.includes(h.id)).length}</td>)}<td className="row-total">/ {maxPoints(problems)}</td></tr></tfoot>
  </table>
  <h4>What to look for</h4>
  <dl className="guide-legend">{columns.map(h=><div key={h.id}><dt>{h.name}</dt><dd>{h.look} <span>Practice: Test Smarts → {practiceFor(h.id).name.replace(/[^?]$/,c=>c+".")}</span></dd></div>)}</dl>
  <h4>Afterward</h4>
  <ul className="guide-next"><li>Find the column with the lowest share of points. Practice that skill in the app for a few short sessions, then print a new version.</li><li>Ask your child to show you one estimate, one backward check, and one “because” from the paper. Praise the habit even when the arithmetic slipped.</li><li>When the habits stay strong on a coached copy, switch to “like the real test” and see whether they appear without reminders.</li></ul>
 </article>;
}
function AnswerKey({problems,version}:{problems:PaperProblem[];version:number}){
 return <article className="paper answer-key" aria-label="Answer key">
  <header className="paper-head"><div><h3>Answer key · Version {version}</h3><p>For the parent. Keep this page separate from the student copy.</p></div></header>
  <ol className="key-list">{problems.map(p=><li key={p.n}><b>{p.title}</b>{p.parts.map((part,i)=><div key={i}>{part.label&&<b>{part.label}: </b>}<span className="key-answer">{part.answer}</span></div>)}</li>)}</ol>
 </article>;
}
