import {useState,type ReactNode} from 'react';import {NavLink,Outlet,Navigate} from 'react-router-dom';import {Home,Settings,Moon,Sun,Menu} from 'lucide-react';
import {useApp} from '../context/AppContext';import {FEATURES} from '../data/features';
export default function AppLayout(){
const {signedIn,profile,theme,setTheme}=useApp();const [open,setOpen]=useState(false);
if(!signedIn)return <Navigate to="/" replace/>;
if(!profile.level||!profile.course)return <Navigate to="/onboarding" replace/>;
const L=({to,end,children}:{to:string;end?:boolean;children:ReactNode})=><NavLink to={to} end={end} onClick={()=>setOpen(false)} className={({isActive})=>isActive?'nav on':'nav'}>{children}</NavLink>;
return <div className="shell"><header><button className="icon menu" aria-label="Menu" onClick={()=>setOpen(!open)}><Menu/></button><b>PocketTutor</b><span className="grow"/><button className="icon" aria-label="Toggle theme" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun/>:<Moon/>}</button></header>
<aside className={open?'open':''}><L to="/app" end><Home size={18}/>My Learning Space</L>{FEATURES.map(f=><L key={f.id} to={`/app/${f.id}`}><f.icon size={18}/>{f.title}</L>)}<L to="/app/settings"><Settings size={18}/>Settings</L></aside>
<main className="content"><Outlet/></main></div>}
