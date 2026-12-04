import {useState} from 'react';import {useNavigate} from 'react-router-dom';import {GraduationCap} from 'lucide-react';
import {useApp} from '../context/AppContext';import Field from '../components/Field';
export default function Welcome(){
const {profile,setProfile,setSignedIn}=useApp();const nav=useNavigate();
const [mode,setMode]=useState<'signup'|'login'>('signup');
const [name,setName]=useState(profile.name);const [email,setEmail]=useState(profile.email);
const go=()=>{setSignedIn(true);setProfile({...profile,name:name||profile.name,email});nav(profile.level&&profile.subjects.length?'/app':'/onboarding')};
return <main className="welcome"><section className="hero"><GraduationCap size={48}/><h1>PocketTutor</h1><p>Your all-in-one learning space for school, diploma, college and professional courses — notes, quizzes, mock tests and more, built around your own syllabus.</p></section>
<section className="card"><div className="tabs"><button className={mode==='signup'?'on':''} onClick={()=>setMode('signup')}>Sign up</button><button className={mode==='login'?'on':''} onClick={()=>setMode('login')}>Log in</button></div>
<div className="note warn">Demo interface only. No real account is created and nothing is sent to a server; data stays in this browser.</div>
{mode==='signup'&&<Field label="Your name"><input value={name} onChange={e=>setName(e.target.value)}/></Field>}
<Field label="Email (demo)"><input type="email" value={email} onChange={e=>setEmail(e.target.value)}/></Field>
<button className="btn primary" disabled={mode==='signup'&&!name.trim()} onClick={go}>{mode==='signup'?'Continue (demo)':'Log in (demo)'}</button></section></main>}
