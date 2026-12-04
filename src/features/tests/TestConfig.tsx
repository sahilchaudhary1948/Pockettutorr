import {useRef,useState} from 'react';
import {useApp} from '../../context/AppContext';import Field from '../../components/Field';
import {generateQuestions,ValidationError} from '../../services/questions';import {AiError} from '../../services/ai';
import {TopicPicker,useTopicPick} from '../learning/TopicPicker';
import type {TestRun} from '../../types';
export default function TestConfig({mode,onReady}:{mode:'quiz'|'mock';onReady:(r:TestRun)=>void}){
const {profile:p,syllabus}=useApp();const mock=mode==='mock';const pick=useTopicPick();
const [diff,setDiff]=useState('Mixed');const [count,setCount]=useState(mock?10:5);const [minutes,setMinutes]=useState(20);
const [busy,setBusy]=useState(false);const [err,setErr]=useState('');const lock=useRef(false);
const can=pick.ok&&!busy;
const go=async()=>{if(!can||lock.current)return;lock.current=true;setBusy(true);setErr('');
try{const qs=await generateQuestions({profile:p,syllabus,subject:pick.subject,topic:pick.eff,difficulty:mock?'Mixed':diff,count,kind:mode});
onReady({id:Date.now(),qs,minutes:mock?minutes:undefined,kind:mode,subject:pick.subject,topic:pick.eff,title:`${mock?'Mock test':'Quiz'}: ${pick.subject}${pick.eff?` — ${pick.eff}`:''}`})}
catch(e){setErr(e instanceof AiError||e instanceof ValidationError?e.message:'Could not create the questions. Please try again.')}
finally{lock.current=false;setBusy(false)}};
return <section className="card"><TopicPicker pick={pick}/>
{!mock&&<Field label="Difficulty"><select value={diff} onChange={e=>setDiff(e.target.value)}>{['Easy','Medium','Hard','Mixed'].map(d=><option key={d}>{d}</option>)}</select></Field>}
<Field label="Number of questions"><select value={count} onChange={e=>setCount(+e.target.value)}>{(mock?[10,15,20]:[5,10,15,20]).map(n=><option key={n}>{n}</option>)}</select></Field>
{mock&&<Field label="Time limit (minutes)"><select value={minutes} onChange={e=>setMinutes(+e.target.value)}>{[10,15,20,30,45,60].map(n=><option key={n}>{n}</option>)}</select></Field>}
{mock&&<div className="note">Questions are AI-generated practice material from your subject and syllabus. They are not guaranteed to appear in any real exam.</div>}
{err&&<div className="note err" role="alert">{err}</div>}
<button className="btn primary" disabled={!can} onClick={()=>void go()}>{busy?'Generating… this can take up to a minute':mock?'Start mock test':'Generate quiz'}</button></section>}
