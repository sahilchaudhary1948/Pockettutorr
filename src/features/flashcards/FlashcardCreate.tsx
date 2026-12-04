import {useRef,useState} from 'react';
import {useApp} from '../../context/AppContext';import Field from '../../components/Field';import AiStatus from '../../components/AiStatus';
import {AiError} from '../../services/ai';import {ValidationError,norm} from '../../services/questions';
import {generateCards,type Card} from '../../services/learning';import {makeItem} from '../../services/library';
import {TopicPicker,useTopicPick} from '../learning/TopicPicker';
export default function FlashcardCreate(){
const {profile,syllabus,library,setLibrary}=useApp();const pick=useTopicPick();
const [count,setCount]=useState(10);const [drafts,setDrafts]=useState<Card[]>([]);
const [busy,setBusy]=useState(false);const [err,setErr]=useState('');const [msg,setMsg]=useState('');const lock=useRef(false);
const [front,setFront]=useState('');const [back,setBack]=useState('');
const store=(cards:Card[]):string=>{
const have=new Set(library.filter(i=>i.type==='card'&&i.subject===pick.subject&&i.topic===pick.eff).map(i=>norm(i.title)));
const fresh=cards.filter(c=>!have.has(norm(c.front)));
if(fresh.length)setLibrary(l=>[...l,...fresh.map(c=>makeItem(profile,{type:'card',subject:pick.subject,topic:pick.eff,title:c.front,body:c.back}))]);
return `Saved ${fresh.length} flashcard(s)${cards.length-fresh.length?` (${cards.length-fresh.length} duplicate(s) skipped)`:''}.`};
const go=async()=>{if(!pick.ok||busy||lock.current)return;lock.current=true;setBusy(true);setErr('');setMsg('');setDrafts([]);
try{const c=await generateCards({profile,syllabus,subject:pick.subject,topic:pick.eff,count});setDrafts(c);
if(c.length<count)setMsg(`Only ${c.length} of ${count} valid flashcards could be created. You can save these or try again.`)}
catch(e){setErr(e instanceof AiError||e instanceof ValidationError?e.message:'Could not create flashcards. Please try again.')}
finally{lock.current=false;setBusy(false)}};
const add=()=>{if(!pick.ok||front.trim().length<3||!back.trim())return;setMsg(store([{front:front.trim().slice(0,300),back:back.trim().slice(0,800)}]));setFront('');setBack('')};
return <div><AiStatus/><section className="card"><TopicPicker pick={pick}/>
<h3>Generate with AI</h3>
<Field label="Number of flashcards"><select value={count} onChange={e=>setCount(+e.target.value)}>{[5,10,15,20].map(n=><option key={n}>{n}</option>)}</select></Field>
{err&&<div className="note err" role="alert">{err}</div>}
<button className="btn primary" disabled={!pick.ok||busy} onClick={()=>void go()}>{busy?'Generating…':'Generate flashcards'}</button>
{drafts.length>0&&<div><h4>Review ({drafts.length})</h4>{drafts.map((c,i)=><div className="lib-item" key={i}><div className="row between"><b>{c.front}</b><button className="btn small" onClick={()=>setDrafts(drafts.filter((_,j)=>j!==i))}>Remove</button></div><p className="muted">{c.back}</p></div>)}
<div className="row"><button className="btn primary" onClick={()=>{setMsg(store(drafts));setDrafts([])}}>Save {drafts.length} card(s)</button><button className="btn" onClick={()=>setDrafts([])}>Discard</button></div></div>}</section>
<section className="card"><h3>Create your own</h3><Field label="Front (question or term)"><input value={front} maxLength={300} onChange={e=>setFront(e.target.value)}/></Field>
<Field label="Back (answer)"><textarea className="ta" rows={3} maxLength={800} value={back} onChange={e=>setBack(e.target.value)}/></Field>
<button className="btn primary" disabled={!pick.ok||front.trim().length<3||!back.trim()} onClick={add}>Add flashcard</button>
<p className="muted">Saved under the subject and topic chosen above.</p></section>
{msg&&<div className="note" role="status">{msg}</div>}</div>}
