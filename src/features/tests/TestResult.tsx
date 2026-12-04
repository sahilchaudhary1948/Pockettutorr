import type {Question} from '../../types';
export default function TestResult({qs,ans,auto,onRetake,onNew}:{qs:Question[];ans:(number|null)[];auto:boolean;onRetake:()=>void;onNew:()=>void}){
const correct=qs.filter((q,i)=>ans[i]===q.answer).length;
const un=ans.filter(a=>a===null).length;const wrong=qs.length-correct-un;
const pct=qs.length?Math.round(correct/qs.length*100):0;
return <div><h1>Result</h1>{auto&&<div className="note warn">Time was up, so the test was submitted automatically.</div>}
<section className="card center"><div className="score">{pct}%</div>
<div className="stats"><div><b>{qs.length}</b><span>Total</span></div><div><b>{correct}</b><span>Correct</span></div><div><b>{wrong}</b><span>Incorrect</span></div><div><b>{un}</b><span>Unanswered</span></div></div>
<div className="row center-row"><button className="btn primary" onClick={onRetake}>Retry same questions</button><button className="btn" onClick={onNew}>Back to setup</button></div></section>
<h2>Review</h2>{qs.map((q,i)=><section className="card" key={i}><b>{i+1}. {q.q}</b>
<div className="opts">{q.options.map((o,k)=><div key={k} className={`opt static${k===q.answer?' right':ans[i]===k?' wrong':''}`}><b>{'ABCD'[k]}</b><span>{o}{k===q.answer?' ✓ correct':ans[i]===k?' ✗ your answer':''}</span></div>)}</div>
{ans[i]===null&&<p className="muted">Not answered.</p>}<p className="note"><b>Explanation:</b> {q.explanation}</p></section>)}</div>}
