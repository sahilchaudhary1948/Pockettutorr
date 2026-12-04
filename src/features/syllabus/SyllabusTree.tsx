import {useState} from 'react';import {useApp} from '../../context/AppContext';import type {Unit} from '../../types';
export default function SyllabusTree(){
const {profile,syllabus,setSyllabus}=useApp();const [t,setT]=useState<Record<string,string>>({});
const upd=(s:string,u:Unit[])=>setSyllabus({...syllabus,[s]:u});
const addTopic=(s:string,units:Unit[],ui:number)=>{const k=`${s}#${ui}`;const v=(t[k]??'').trim();if(!v)return;upd(s,units.map((x,i)=>i===ui?{...x,topics:[...x.topics,{name:v,done:false}]}:x));setT({...t,[k]:''})};
const toggle=(s:string,units:Unit[],ui:number,ti:number)=>upd(s,units.map((x,i)=>i!==ui?x:{...x,topics:x.topics.map((y,j)=>j===ti?{...y,done:!y.done}:y)}));
if(!profile.subjects.length)return <div className="card"><p className="muted">Add subjects in Settings to build your syllabus.</p></div>;
return <div>{profile.subjects.map(s=>{const units=syllabus[s]??[];return <section className="card" key={s}><h3>{s}</h3>
{!units.length&&<p className="muted">No units yet.</p>}
{units.map((u,ui)=><div key={ui} className="unit"><b>{u.name}</b>
{u.topics.map((tp,ti)=><label key={ti} className="chk"><input type="checkbox" checked={tp.done} onChange={()=>toggle(s,units,ui,ti)}/>{tp.name}</label>)}
<div className="row"><input placeholder="Add topic (Enter)" value={t[`${s}#${ui}`]??''} onChange={e=>setT({...t,[`${s}#${ui}`]:e.target.value})} onKeyDown={e=>e.key==='Enter'&&addTopic(s,units,ui)}/></div></div>)}
<div className="row"><input placeholder="Add unit / chapter" value={t[s]??''} onChange={e=>setT({...t,[s]:e.target.value})}/><button className="btn" onClick={()=>{const v=(t[s]??'').trim();if(v){upd(s,[...units,{name:v,topics:[]}]);setT({...t,[s]:''})}}}>Add unit</button></div></section>})}</div>}
