import {useState} from 'react';import {useNavigate} from 'react-router-dom';
import {useApp} from '../context/AppContext';import Field from '../components/Field';
import EducationForm from '../features/education/EducationForm';import SubjectEditor from '../features/education/SubjectEditor';import LanguageSelect from '../components/LanguageSelect';
import type {Profile} from '../types';
const STEPS=['Profile','Education','Subjects','Languages'];
export default function Onboarding(){
const {profile,setProfile}=useApp();const nav=useNavigate();
const [p,setP]=useState<Profile>(profile);const [s,setS]=useState(0);
const senior=p.course==='Class 11'||p.course==='Class 12';
const ok=[p.name.trim().length>0,!!p.level&&!!p.course.trim()&&(!senior||!!p.stream),p.subjects.length>0,true][s];
const next=()=>{if(s<3)setS(s+1);else{setProfile(p);nav('/app')}};
return <main className="narrow"><div className="card"><div className="steps">{STEPS.map((x,i)=><span key={x} className={i<=s?'on':''}>{i+1}. {x}</span>)}</div>
{s===0&&<Field label="Student name"><input value={p.name} onChange={e=>setP({...p,name:e.target.value})}/></Field>}
{s===1&&<EducationForm value={p} onChange={setP}/>}
{s===2&&<SubjectEditor value={p} onChange={setP}/>}
{s===3&&<LanguageSelect value={p} onChange={setP}/>}
<div className="row">{s>0&&<button className="btn" onClick={()=>setS(s-1)}>Back</button>}<button className="btn primary" disabled={!ok} onClick={next}>{s<3?'Next':'Finish'}</button></div></div></main>}
