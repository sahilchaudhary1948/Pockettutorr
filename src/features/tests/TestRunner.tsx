import {useCallback,useEffect,useRef,useState} from 'react';import {ChevronLeft,ChevronRight,Clock} from 'lucide-react';
import TestResult from './TestResult';import type {Question} from '../../types';
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
export default function TestRunner({questions:qs,minutes,title,onNew,onFinish}:{questions:Question[];minutes?:number;title:string;onNew:()=>void;onFinish?:(ans:(number|null)[],auto:boolean)=>void}){
const n=qs.length;
const [ans,setAns]=useState<(number|null)[]>(()=>Array<number|null>(n).fill(null));
const [i,setI]=useState(0);const [done,setDone]=useState(false);const [auto,setAuto]=useState(false);
const deadline=useRef(minutes?Date.now()+minutes*60000:0);const [left,setLeft]=useState((minutes??0)*60);
const sent=useRef(false);const ansRef=useRef(ans);ansRef.current=ans;const fin=useRef(onFinish);fin.current=onFinish;
const finish=useCallback((a:boolean)=>{if(sent.current)return;sent.current=true;fin.current?.(ansRef.current,a);setAuto(a);setDone(true)},[]);
useEffect(()=>{if(!minutes||done)return;
const t=setInterval(()=>{const s=Math.max(0,Math.round((deadline.current-Date.now())/1000));setLeft(s);if(s===0){clearInterval(t);finish(true)}},500);
return()=>clearInterval(t)},[minutes,done,finish]);
const answered=ans.filter(a=>a!==null).length;
const submit=()=>{if(sent.current)return;if(answered<n&&!confirm(`${n-answered} question(s) are unanswered. Submit anyway?`))return;finish(false)};
const retake=()=>{setAns(Array<number|null>(n).fill(null));setI(0);sent.current=false;setDone(false);setAuto(false);if(minutes){deadline.current=Date.now()+minutes*60000;setLeft(minutes*60)}};
if(done)return <TestResult qs={qs} ans={ans} auto={auto} onRetake={retake} onNew={onNew}/>;
const q=qs[i];
return <div><div className="row between"><h2>{title}</h2>{minutes!==undefined&&<span className={`timer${left<60?' low':''}`} role="timer"><Clock size={16}/>{fmt(left)}</span>}</div>
<div className="bar"><i style={{width:`${(i+1)/n*100}%`}}/></div>
<p className="muted">Question {i+1} of {n} · {answered} answered · {n-answered} unanswered</p>
<section className="card"><h3>{q.q}</h3><div className="opts">{q.options.map((o,k)=><button key={k} className={`opt${ans[i]===k?' sel':''}`} aria-pressed={ans[i]===k} onClick={()=>setAns(ans.map((a,j)=>j===i?k:a))}><b>{'ABCD'[k]}</b><span>{o}</span></button>)}</div></section>
<div className="palette">{qs.map((_,j)=><button key={j} aria-label={`Go to question ${j+1}`} className={`pal${ans[j]!==null?' ans':''}${j===i?' cur':''}`} onClick={()=>setI(j)}>{j+1}</button>)}</div>
<div className="row between"><button className="btn" disabled={i===0} onClick={()=>setI(i-1)}><ChevronLeft size={16}/> Previous</button>
{i<n-1?<button className="btn" onClick={()=>setI(i+1)}>Next <ChevronRight size={16}/></button>:<span/>}
<button className="btn primary" onClick={submit}>Submit</button></div></div>}
