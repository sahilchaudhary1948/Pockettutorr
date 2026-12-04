import {useRef,useState} from 'react';import {useSearchParams} from 'react-router-dom';
import {useApp} from '../context/AppContext';import Field from '../components/Field';import AiStatus from '../components/AiStatus';
import {AiError} from '../services/ai';import {ValidationError} from '../services/questions';
import {generateNotes,SECTIONS,STYLES,type NoteStyle,type SectionId} from '../services/learning';import {makeItem} from '../services/library';
import {TopicPicker,useTopicPick} from '../features/learning/TopicPicker';import LibraryList from '../features/learning/LibraryList';
export default function NotesPage(){
const {profile,syllabus,setLibrary}=useApp();const [sp]=useSearchParams();
const pick=useTopicPick({subject:sp.get('subject')??undefined,topic:sp.get('topic')??undefined});
const [style,setStyle]=useState<NoteStyle>(sp.get('mode')==='exam'?'exam':'detailed');
const [secs,setSecs]=useState<SectionId[]>(SECTIONS.map(s=>s.id));
const [draft,setDraft]=useState<{title:string;body:string;subject:string;topic:string}|null>(null);
const [busy,setBusy]=useState(false);const [err,setErr]=useState('');const [msg,setMsg]=useState('');const lock=useRef(false);
const go=async()=>{if(!pick.ok||busy||lock.current)return;lock.current=true;setBusy(true);setErr('');setMsg('');
try{const body=await generateNotes({profile,syllabus,subject:pick.subject,topic:pick.eff,style,sections:secs});
setDraft({title:`${pick.eff||pick.subject} — ${STYLES.find(s=>s.id===style)?.label??'Notes'}`,body,subject:pick.subject,topic:pick.eff})}
catch(e){setErr(e instanceof AiError||e instanceof ValidationError?e.message:'Could not create the notes. Please try again.')}
finally{lock.current=false;setBusy(false)}};
const save=()=>{if(!draft||!draft.body.trim())return;setLibrary(l=>[...l,makeItem(profile,{type:'note',subject:draft.subject,topic:draft.topic,title:draft.title.trim()||'Notes',body:draft.body.trim()})]);setDraft(null);setMsg('Saved to your library.')};
return <div><h1>Smart Notes</h1><AiStatus/>
<section className="card"><TopicPicker pick={pick}/>
<Field label="Note style"><select value={style} onChange={e=>setStyle(e.target.value as NoteStyle)}>{STYLES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></Field>
<fieldset className="fs"><legend>Include</legend>{SECTIONS.map(s=><label key={s.id} className="chk"><input type="checkbox" checked={secs.includes(s.id)} onChange={()=>setSecs(secs.includes(s.id)?secs.filter(x=>x!==s.id):[...secs,s.id])}/>{s.label}</label>)}</fieldset>
<div className="note">Notes are written in your learning-content language ({profile.contentLang}). Change it in Settings. AI notes can contain mistakes; check them against your textbook.</div>
{err&&<div className="note err" role="alert">{err}</div>}{msg&&<div className="note" role="status">{msg}</div>}
<button className="btn primary" disabled={!pick.ok||busy||!secs.length} onClick={()=>void go()}>{busy?'Generating notes…':'Generate notes'}</button></section>
{draft&&<section className="card"><h3>Review before saving</h3><Field label="Title"><input value={draft.title} maxLength={300} onChange={e=>setDraft({...draft,title:e.target.value})}/></Field>
<textarea className="ta" rows={14} maxLength={12000} aria-label="Notes content" value={draft.body} onChange={e=>setDraft({...draft,body:e.target.value})}/>
<div className="row"><button className="btn primary" onClick={save}>Save to library</button><button className="btn" onClick={()=>setDraft(null)}>Discard</button></div></section>}
<LibraryList types={['note']} heading="Saved notes"/></div>}
