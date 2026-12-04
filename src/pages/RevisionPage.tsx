import {useState} from 'react';import {Link} from 'react-router-dom';
import {useApp} from '../context/AppContext';import RichText from '../components/RichText';
import {matches,needsRevision,revisionItems,REFRESH_DAYS,type RItem} from '../services/revision';
export default function RevisionPage(){
const {profile,syllabus,library,revision,setRevision}=useApp();
const items=revisionItems(profile,syllabus);
const [view,setView]=useState<'needs'|'all'|'schedule'>('needs');const [openKey,setOpenKey]=useState<string|null>(null);
const now=Date.now();const today=new Date().toLocaleDateString('en-CA');
const toggle=(k:string)=>setRevision(r=>{const rv={...r.revised},du={...r.due};if(rv[k])delete rv[k];else{rv[k]=Date.now();delete du[k]}return {revised:rv,due:du}});
const setDue=(k:string,v:string)=>setRevision(r=>{const du={...r.due};if(v)du[k]=v;else delete du[k];return {...r,due:du}});
const list=view==='needs'?items.filter(i=>needsRevision(i,revision,now)):view==='schedule'?items.filter(i=>revision.due[i.key]).sort((a,b)=>revision.due[a.key].localeCompare(revision.due[b.key])):items;
const row=(i:RItem)=>{const notes=library.filter(x=>x.type==='note'&&matches(x,i)),cards=library.filter(x=>x.type==='card'&&matches(x,i));const rv=revision.revised[i.key];const due=revision.due[i.key];
const q=new URLSearchParams({subject:i.subject,topic:i.topic||i.unit,mode:'exam'}).toString();
return <div className="lib-item" key={i.key}><div className="row between"><span><b>{i.topic||i.unit}</b> <span className="muted">{i.subject}{i.topic?` › ${i.unit}`:''}</span></span>
<button className={`btn small ${rv?'primary':''}`} aria-pressed={!!rv} onClick={()=>toggle(i.key)}>{rv?`Revised ${new Date(rv).toLocaleDateString()}`:'Mark revised'}</button></div>
<div className="row"><label className="muted">Revise on <input type="date" value={due??''} min={today} onChange={e=>setDue(i.key,e.target.value)}/></label>
{due&&due<today&&<em className="tag" style={{color:'var(--er)'}}>Overdue</em>}
<button className="btn small" onClick={()=>setOpenKey(openKey===i.key?null:i.key)}>Quick notes ({notes.length})</button>
<span className="muted">{cards.length} flashcard(s)</span><Link className="btn small" to="/app/flashcards">Flashcards</Link></div>
{openKey===i.key&&(notes.length?notes.slice(0,2).map(n=><div key={n.id}><b>{n.title}</b><RichText text={n.body}/></div>):<div className="note">No saved notes for this topic yet. <Link to={`/app/notes?${q}`}>Generate exam-revision notes</Link></div>)}</div>};
if(!profile.subjects.length)return <div className="card"><h1>Revision Center</h1><p>Add subjects in <Link to="/app/settings">Settings</Link> first.</p></div>;
return <div><h1>Revision Center</h1>
<p className="muted">Built from the units and topics in your <Link to="/app/syllabus">Smart Syllabus</Link>. A topic needs revision when it is marked done and has not been revised in the last {REFRESH_DAYS} days.</p>
<div className="grid3">{profile.subjects.map(s=>{const it=items.filter(i=>i.subject===s);const r=it.filter(i=>revision.revised[i.key]).length;return <section className="card" key={s}><h3>{s}</h3>
{it.length?<><div className="bar"><i style={{width:`${r/it.length*100}%`}}/></div><p className="muted">{r} of {it.length} revised</p></>:<p className="muted">No units or topics added yet.</p>}</section>})}</div>
<div className="tabs" role="tablist">{([['needs','Needs revision'],['all','All topics'],['schedule','Schedule']] as const).map(([k,l])=><button key={k} role="tab" aria-selected={view===k} className={view===k?'on':''} onClick={()=>setView(k)}>{l}</button>)}</div>
{!items.length&&<div className="card"><p className="muted">Add units and topics in Smart Syllabus to start planning revision.</p></div>}
{items.length>0&&!list.length&&<div className="card"><p className="muted">{view==='needs'?'Nothing needs revision right now. Mark topics as done in Smart Syllabus and they will appear here.':view==='schedule'?'No revision dates set. Pick a date on any topic under All topics.':'No topics.'}</p></div>}
{list.length>0&&<div className="card">{list.map(row)}</div>}</div>}
