import {Link} from 'react-router-dom';import {useApp} from '../context/AppContext';import {FEATURES} from '../data/features';
export default function Dashboard(){
const {profile:p,syllabus}=useApp();
const all=Object.values(syllabus).flat().flatMap(u=>u.topics);const done=all.filter(t=>t.done).length;
const pct=all.length?Math.round(done/all.length*100):0;
return <div><h1>My Learning Space</h1>
<section className="card"><h2>Welcome, {p.name||'Student'}</h2><p className="muted">{[p.course,p.stream,p.specialization,p.term,p.institution].filter(Boolean).join(' · ')}</p>
<div className="chips">{p.subjects.map(s=><span className="chip" key={s}>{s}</span>)}</div></section>
<div className="grid3">
<section className="card"><h3>Today's study overview</h3><p className="muted">No study sessions yet. The Study Planner is coming in a later phase.</p></section>
<section className="card"><h3>Progress</h3><div className="bar"><i style={{width:`${pct}%`}}/></div><p className="muted">{all.length?`${done} of ${all.length} syllabus topics done (${pct}%)`:'Add topics in Smart Syllabus to track progress.'}</p></section>
<section className="card"><h3>Upcoming tasks / recent activity</h3><p className="muted">Nothing yet.</p></section></div>
<h2>Learning features</h2><div className="grid4">{FEATURES.map(f=><Link key={f.id} to={`/app/${f.id}`} className="card feat"><f.icon size={26}/><b>{f.title}</b><span className="muted">{f.desc}</span><em className={f.live?'tag live':'tag'}>{f.live?'Available':'Coming soon'}</em></Link>)}</div></div>}
