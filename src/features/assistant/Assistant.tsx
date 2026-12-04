import {useEffect,useRef,useState} from 'react';import {Send,Trash2,RotateCw,Loader2} from 'lucide-react';
import {useApp} from '../../context/AppContext';import {useLocalStorage} from '../../hooks/useLocalStorage';
import {callAI,AiError} from '../../services/ai';import {academicContext} from '../../services/context';import {toApiMessages} from '../../services/history';import {KEYS} from '../../services/storage';
import {validChat} from '../../utils/validators';import {LANGS,langInstruction,learningLang} from '../../services/language';import {makeItem} from '../../services/library';import {Bookmark} from 'lucide-react';
import AiStatus from '../../components/AiStatus';import Field from '../../components/Field';
import type {ChatMsg} from '../../types';
export default function Assistant(){
const {profile,syllabus,library,setLibrary}=useApp();
const [msgs,setMsgs]=useLocalStorage<ChatMsg[]>(KEYS.chat,[],validChat);
const [lang,setLang]=useState(learningLang(profile));
const [subject,setSubject]=useState('');const [input,setInput]=useState('');const [busy,setBusy]=useState(false);const [err,setErr]=useState('');
const lock=useRef(false);const end=useRef<HTMLDivElement>(null);
useEffect(()=>{end.current?.scrollIntoView?.({block:'end'})},[msgs,busy]);
const unanswered=msgs.length>0&&msgs[msgs.length-1].role==='user'&&!busy;
const ask=async(history:ChatMsg[])=>{
if(lock.current)return;lock.current=true;setBusy(true);setErr('');
const system=`You are PocketTutor's study assistant for students. ${langInstruction(lang)} Explain in simple language, step by step, with a relevant example, and welcome follow-up questions. Keep answers concise (under about 350 words) unless the student asks for more detail. Stay on academic topics. If you are not sure about something, say so; never invent facts, formulas or sources. Fit the depth to the student's level.\n\nStudent context:\n${academicContext(profile,syllabus,subject||undefined)}`;
try{const reply=await callAI({system,messages:toApiMessages(history),maxTokens:1000});setMsgs([...history,{role:'assistant',content:reply.trim()}])}
catch(e){setErr(e instanceof AiError?e.message:'Something went wrong. Please try again.')}
finally{lock.current=false;setBusy(false)}};
const send=()=>{const text=input.trim();if(!text||busy||lock.current)return;
const next:ChatMsg[]=[...msgs,{role:'user',content:text}];setMsgs(next);setInput('');void ask(next)};
return <div><h1>AI Study Assistant</h1><AiStatus/>
<section className="card"><div className="grid3"><Field label="Answer language"><select value={lang} onChange={e=>setLang(e.target.value)}>{LANGS.map(l=><option key={l}>{l}</option>)}</select></Field>
<Field label="Subject (optional)"><select value={subject} onChange={e=>setSubject(e.target.value)}><option value="">General</option>{profile.subjects.map(s=><option key={s}>{s}</option>)}</select></Field>
<div className="field"><span>&nbsp;</span><button className="btn" disabled={busy||!msgs.length} onClick={()=>{setMsgs([]);setErr('')}}><Trash2 size={16}/> Clear conversation</button></div></div></section>
<section className="card chat" aria-live="polite">
{!msgs.length&&<p className="muted">Ask any question about your subjects. Follow-up questions are supported.</p>}
{msgs.map((m,i)=>{const saved=library.some(x=>x.type==='explanation'&&x.body===m.content);return <div key={i} className={`bubble ${m.role}`}>{m.content}{m.role==='assistant'&&<div><button className="btn small" disabled={saved} onClick={()=>setLibrary(l=>[...l,makeItem(profile,{type:'explanation',subject:subject||'General',topic:'',title:(msgs[i-1]?.role==='user'?msgs[i-1].content:'Explanation').slice(0,80),body:m.content})])}><Bookmark size={14}/> {saved?'Saved to library':'Save to library'}</button></div>}</div>})}
{busy&&<div className="bubble assistant muted"><Loader2 size={16} className="spin"/> Thinking…</div>}<div ref={end}/></section>
{err&&<div className="note err" role="alert">{err}</div>}
{unanswered&&<div className="row"><button className="btn" onClick={()=>void ask(msgs)}><RotateCw size={16}/> Retry last question</button></div>}
<div className="row"><textarea className="ta" rows={2} maxLength={4000} value={input} placeholder="Type your question…" onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}}/>
<button className="btn primary" disabled={busy||!input.trim()} onClick={send} aria-label="Send"><Send size={18}/></button></div>
<p className="muted">AI answers can contain mistakes. Verify important facts with your textbook or teacher.</p></div>}
