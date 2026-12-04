import {useState} from 'react';import {Plus,X} from 'lucide-react';
import {suggestSubjects} from '../../data/education';
import type {Profile} from '../../types';
export default function SubjectEditor({value:p,onChange}:{value:Profile;onChange:(p:Profile)=>void}){
const [txt,setTxt]=useState('');
const sug=suggestSubjects(p.level,p.course,p.stream).filter(s=>!p.subjects.includes(s));
const add=(s:string)=>{const n=s.trim();if(n&&!p.subjects.some(x=>x.toLowerCase()===n.toLowerCase()))onChange({...p,subjects:[...p.subjects,n]});setTxt('')};
return <div>
<p className="note">Syllabi differ between universities, so add and edit your own subjects.</p>
<div className="chips">{p.subjects.map(s=><span className="chip" key={s}>{s}<button aria-label={`Remove ${s}`} onClick={()=>onChange({...p,subjects:p.subjects.filter(x=>x!==s)})}><X size={14}/></button></span>)}{!p.subjects.length&&<span className="muted">No subjects yet.</span>}</div>
{sug.length>0&&<><div className="muted">Suggestions</div><div className="chips">{sug.map(s=><button key={s} className="chip ghost" onClick={()=>add(s)}><Plus size={14}/>{s}</button>)}</div></>}
<div className="row"><input value={txt} onChange={e=>setTxt(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add(txt)} placeholder="Add custom subject"/><button className="btn" onClick={()=>add(txt)}>Add</button></div></div>}
