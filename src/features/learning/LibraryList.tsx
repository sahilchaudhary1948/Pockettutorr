import {useState} from 'react';import {Pencil,Trash2} from 'lucide-react';
import {useApp} from '../../context/AppContext';import RichText from '../../components/RichText';
import type {LibItem,LibType} from '../../types';
const LABEL:Record<LibType,string>={note:'Note',card:'Flashcard',explanation:'Explanation'};
// The ONE place saved material is listed/searched/edited/deleted (Library page and Smart Notes both use it).
export default function LibraryList({types,heading}:{types?:LibType[];heading?:string}){
const {library,setLibrary}=useApp();
const [q,setQ]=useState('');const [type,setType]=useState<'all'|LibType>('all');const [course,setCourse]=useState('');const [subject,setSubject]=useState('');
const [open,setOpen]=useState<string|null>(null);const [edit,setEdit]=useState<{id:string;title:string;body:string}|null>(null);
const base=library.filter(i=>!types||types.includes(i.type));
const courses=Array.from(new Set(base.map(i=>i.course)));const subjects=Array.from(new Set(base.map(i=>i.subject)));
const needle=q.trim().toLowerCase();
const shown=base.filter(i=>(type==='all'||i.type===type)&&(!course||i.course===course)&&(!subject||i.subject===subject)&&(!needle||`${i.title} ${i.body} ${i.subject} ${i.topic} ${i.course}`.toLowerCase().includes(needle))).sort((a,b)=>b.updatedAt-a.updatedAt);
const groups=new Map<string,LibItem[]>();
for(const i of shown){const k=`${i.subject} › ${i.topic||'General'}`;groups.set(k,[...(groups.get(k)??[]),i])}
const save=()=>{if(!edit)return;setLibrary(l=>l.map(i=>i.id===edit.id?{...i,title:edit.title.trim()||i.title,body:edit.body.trim()||i.body,updatedAt:Date.now()}:i));setEdit(null)};
const del=(i:LibItem)=>{if(confirm(`Delete "${i.title.slice(0,50)}"?`))setLibrary(l=>l.filter(x=>x.id!==i.id))};
return <section>{heading&&<h2>{heading}</h2>}
{base.length>0&&<div className="card"><div className="grid3">
<input type="search" aria-label="Search saved material" placeholder="Search saved material" value={q} onChange={e=>setQ(e.target.value)}/>
{(!types||types.length>1)&&<select aria-label="Filter by type" value={type} onChange={e=>setType(e.target.value as 'all'|LibType)}><option value="all">All types</option><option value="note">Notes</option><option value="card">Flashcards</option><option value="explanation">Explanations</option></select>}
<select aria-label="Filter by subject" value={subject} onChange={e=>setSubject(e.target.value)}><option value="">All subjects</option>{subjects.map(s=><option key={s}>{s}</option>)}</select>
{courses.length>1&&<select aria-label="Filter by course" value={course} onChange={e=>setCourse(e.target.value)}><option value="">All courses</option>{courses.map(c=><option key={c}>{c}</option>)}</select>}</div>
<p className="muted">{shown.length} of {base.length} item(s)</p></div>}
{!base.length&&<div className="card"><p className="muted">Nothing saved yet.</p></div>}
{base.length>0&&!shown.length&&<div className="card"><p className="muted">No saved material matches your search or filters.</p></div>}
{Array.from(groups).map(([g,items])=><div className="card" key={g}><h3>{g}</h3>
{items.map(i=><div className="lib-item" key={i.id}>
<div className="row between"><span><em className="tag">{LABEL[i.type]}</em> <b>{i.title}</b></span>
<span className="row"><button className="btn small" aria-expanded={open===i.id} onClick={()=>setOpen(open===i.id?null:i.id)}>{open===i.id?'Close':'Open'}</button>
<button className="btn small" aria-label="Edit" onClick={()=>setEdit({id:i.id,title:i.title,body:i.body})}><Pencil size={14}/></button>
<button className="btn small danger" aria-label="Delete" onClick={()=>del(i)}><Trash2 size={14}/></button></span></div>
<div className="muted">{i.course} · saved {new Date(i.createdAt).toLocaleDateString()}</div>
{edit?.id===i.id&&<div><input value={edit.title} maxLength={300} aria-label={i.type==='card'?'Front':'Title'} onChange={e=>setEdit({...edit,title:e.target.value})}/>
<textarea className="ta" rows={i.type==='card'?3:10} maxLength={12000} aria-label={i.type==='card'?'Back':'Content'} value={edit.body} onChange={e=>setEdit({...edit,body:e.target.value})}/>
<div className="row"><button className="btn primary" onClick={save}>Save changes</button><button className="btn" onClick={()=>setEdit(null)}>Cancel</button></div></div>}
{open===i.id&&edit?.id!==i.id&&(i.type==='card'?<p><b>Answer:</b> {i.body}</p>:<RichText text={i.body}/>)}</div>)}</div>)}</section>}
