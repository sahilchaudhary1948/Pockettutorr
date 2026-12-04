import {useState} from 'react';
import Field from '../../components/Field';
import {LEVELS,STREAMS,isSenior} from '../../data/education';
import type {LevelId,Profile} from '../../types';
export default function EducationForm({value:p,onChange}:{value:Profile;onChange:(p:Profile)=>void}){
const lvl=LEVELS.find(l=>l.id===p.level);
const [custom,setCustom]=useState(!!lvl&&!!p.course&&!lvl.courses.includes(p.course));
const set=(k:keyof Profile,v:string)=>onChange({...p,[k]:v});
const school=p.level==='school';
return <>
<Field label="Education level"><select value={p.level} onChange={e=>{setCustom(false);onChange({...p,level:e.target.value as LevelId,course:'',stream:'',specialization:'',term:'',subjects:[]})}}>
<option value="">Select level</option>{LEVELS.map(l=><option key={l.id} value={l.id}>{l.label}</option>)}</select></Field>
{lvl&&<Field label={school?'Class':'Course'}><select value={custom?'__other':p.course} onChange={e=>{if(e.target.value==='__other'){setCustom(true);onChange({...p,course:'',subjects:[]})}else{setCustom(false);onChange({...p,course:e.target.value,stream:'',subjects:[]})}}}>
<option value="">Select</option>{lvl.courses.map(c=><option key={c}>{c}</option>)}{!school&&<option value="__other">Other / custom…</option>}</select></Field>}
{custom&&<Field label="Custom course name"><input value={p.course} onChange={e=>set('course',e.target.value)} placeholder="Type your course"/></Field>}
{school&&isSenior(p.course)&&<Field label="Stream"><select value={p.stream} onChange={e=>onChange({...p,stream:e.target.value,subjects:[]})}><option value="">Select stream</option>{STREAMS.map(s=><option key={s}>{s}</option>)}</select></Field>}
{lvl&&!school&&<>
<Field label="Specialization (optional)"><input value={p.specialization} onChange={e=>set('specialization',e.target.value)} placeholder="e.g. Computer Science"/></Field>
<Field label="Year / semester"><input value={p.term} onChange={e=>set('term',e.target.value)} placeholder="e.g. Year 2 / Semester 3"/></Field>
<Field label="University / institution"><input value={p.institution} onChange={e=>set('institution',e.target.value)} placeholder="Your institution"/></Field></>}
</>}
