import {useState} from 'react';import {useApp} from '../context/AppContext';import Field from '../components/Field';
import EducationForm from '../features/education/EducationForm';import SubjectEditor from '../features/education/SubjectEditor';import LanguageSelect from '../components/LanguageSelect';
import type {Profile} from '../types';
export default function Settings(){
const {profile,setProfile,theme,setTheme,reset}=useApp();const [saved,setSaved]=useState(false);
const ch=(p:Profile)=>{setProfile(p);setSaved(true);setTimeout(()=>setSaved(false),1200)};
return <div><h1>Profile &amp; Settings</h1>{saved&&<div className="note" role="status">Saved</div>}
<section className="card"><h3>Student profile</h3><Field label="Name"><input value={profile.name} onChange={e=>ch({...profile,name:e.target.value})}/></Field></section>
<section className="card"><h3>Education</h3><EducationForm value={profile} onChange={ch}/></section>
<section className="card"><h3>Subjects</h3><SubjectEditor value={profile} onChange={ch}/></section>
<section className="card"><h3>Languages</h3><LanguageSelect value={profile} onChange={ch}/></section>
<section className="card"><h3>Theme</h3><div className="row"><button className={`btn ${theme==='light'?'primary':''}`} onClick={()=>setTheme('light')}>Light</button><button className={`btn ${theme==='dark'?'primary':''}`} onClick={()=>setTheme('dark')}>Dark</button></div></section>
<section className="card"><h3>Data</h3><p className="muted">Clears all data stored in this browser.</p><button className="btn danger" onClick={()=>{if(confirm('Delete all local PocketTutor data?'))reset()}}>Reset local data</button></section></div>}
