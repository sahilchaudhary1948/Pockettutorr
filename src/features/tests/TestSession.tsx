import {useState} from 'react';import TestConfig from './TestConfig';import TestRunner from './TestRunner';import AiStatus from '../../components/AiStatus';
import {useApp} from '../../context/AppContext';import {newId} from '../../services/library';
import type {TestRun} from '../../types';
export default function TestSession({mode}:{mode:'quiz'|'mock'}){
const {setResults}=useApp();const [run,setRun]=useState<TestRun|null>(null);
if(run){
const record=(ans:(number|null)[])=>{const correct=run.qs.filter((q,i)=>ans[i]===q.answer).length;
setResults(r=>[...r,{id:newId(),kind:run.kind,subject:run.subject,topic:run.topic,total:run.qs.length,correct,unanswered:ans.filter(a=>a===null).length,at:Date.now()}].slice(-300))};
return <TestRunner key={run.id} questions={run.qs} minutes={run.minutes} title={run.title} onNew={()=>setRun(null)} onFinish={record}/>}
return <div><h1>{mode==='mock'?'Mock Tests':'Quiz Zone'}</h1><AiStatus/><TestConfig mode={mode} onReady={setRun}/></div>}
