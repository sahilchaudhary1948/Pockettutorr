import {useState} from 'react';import {Link} from 'react-router-dom';
import {useApp} from '../../context/AppContext';import Field from '../../components/Field';
// Shared subject + topic selection (used by Quiz, Mock Tests, Notes and Flashcards) fed by the Smart Syllabus data.
export function useTopicPick(initial?:{subject?:string;topic?:string}){
const {profile,syllabus}=useApp();
const subj=initial?.subject&&profile.subjects.includes(initial.subject)?initial.subject:(profile.subjects[0]??'');
const names=new Set((syllabus[subj]??[]).flatMap(u=>[u.name,...u.topics.map(t=>t.name)]));
const it=initial?.topic??'';
const [subject,setSubject]=useState(subj);
const [topic,setTopic]=useState(it&&names.has(it)?it:(it?'__custom':''));
const [custom,setCustom]=useState(it&&!names.has(it)?it:'');
const eff=topic==='__custom'?custom.trim().slice(0,120):topic;
return {subject,setSubject,topic,setTopic,custom,setCustom,eff,ok:!!subject&&(topic!=='__custom'||!!custom.trim())}}
export type TopicPick=ReturnType<typeof useTopicPick>;
export function TopicPicker({pick}:{pick:TopicPick}){
const {profile:p,syllabus}=useApp();
if(!p.subjects.length)return <div className="note">Add your subjects first in <Link to="/app/settings">Settings</Link>.</div>;
const units=syllabus[pick.subject]??[];
return <>
<p className="muted">Course: {[p.course,p.stream,p.specialization,p.term].filter(Boolean).join(' · ')} (change in <Link to="/app/settings">Settings</Link>)</p>
<Field label="Subject"><select value={pick.subject} onChange={e=>{pick.setSubject(e.target.value);pick.setTopic('')}}>{p.subjects.map(s=><option key={s}>{s}</option>)}</select></Field>
<Field label="Topic / chapter"><select value={pick.topic} onChange={e=>pick.setTopic(e.target.value)}><option value="">Whole subject</option>
{units.length>0&&<optgroup label="From your syllabus">{units.map(u=><option key={u.name} value={u.name}>{u.name}</option>)}{units.flatMap(u=>u.topics.map(t=><option key={`${u.name}/${t.name}`} value={t.name}>{t.name}</option>))}</optgroup>}
<option value="__custom">Custom topic…</option></select></Field>
{pick.topic==='__custom'&&<Field label="Custom topic"><input value={pick.custom} maxLength={120} onChange={e=>pick.setCustom(e.target.value)}/></Field>}
{!units.length&&<div className="note">No units or topics saved for this subject. Add them in <Link to="/app/syllabus">Smart Syllabus</Link>, or use a custom topic. Uploaded syllabus files are not read automatically yet.</div>}</>}
