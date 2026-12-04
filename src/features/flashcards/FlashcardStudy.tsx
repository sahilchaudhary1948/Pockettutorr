import {useState} from 'react';import {ChevronLeft,ChevronRight} from 'lucide-react';
import {useApp} from '../../context/AppContext';import type {Rating} from '../../types';
export default function FlashcardStudy({goCreate}:{goCreate:()=>void}){
const {library,setLibrary}=useApp();
const cards=library.filter(i=>i.type==='card');
const decks=Array.from(new Set(cards.map(c=>`${c.subject}||${c.topic}`)));
const [deck,setDeck]=useState('');const [onlyOpen,setOnlyOpen]=useState(false);const [i,setI]=useState(0);const [flip,setFlip]=useState(false);
const inDeck=cards.filter(c=>!deck||`${c.subject}||${c.topic}`===deck);
const pool=onlyOpen?inDeck.filter(c=>!c.reviewed):inDeck;
const idx=Math.min(i,Math.max(pool.length-1,0));const card=pool[idx];
const done=inDeck.filter(c=>c.reviewed).length;
const cnt=(r:Rating)=>inDeck.filter(c=>c.reviewed&&c.rating===r).length;
const rate=(r:Rating)=>{if(!card)return;setLibrary(l=>l.map(x=>x.id===card.id?{...x,rating:r,reviewed:true,updatedAt:Date.now()}:x));setFlip(false);if(!onlyOpen&&idx<pool.length-1)setI(idx+1)};
const reset=()=>{const ids=new Set(inDeck.map(c=>c.id));setLibrary(l=>l.map(x=>ids.has(x.id)?{...x,rating:undefined,reviewed:undefined}:x));setI(0);setFlip(false)};
const go=(n:number)=>{setI(n);setFlip(false)};
if(!cards.length)return <div className="card center"><p className="muted">No flashcards saved yet.</p><button className="btn primary" onClick={goCreate}>Create flashcards</button></div>;
return <div><section className="card"><div className="grid3">
<select aria-label="Choose deck" value={deck} onChange={e=>{setDeck(e.target.value);go(0)}}><option value="">All flashcards</option>{decks.map(d=>{const[s,t]=d.split('||');return <option key={d} value={d}>{s} › {t||'General'}</option>})}</select>
<label className="chk"><input type="checkbox" checked={onlyOpen} onChange={e=>{setOnlyOpen(e.target.checked);go(0)}}/>Only cards not completed</label>
<button className="btn" onClick={reset}>Reset progress for this deck</button></div>
<div className="bar"><i style={{width:`${inDeck.length?done/inDeck.length*100:0}%`}}/></div>
<p className="muted">{done} of {inDeck.length} completed · Easy {cnt('easy')} · Medium {cnt('medium')} · Difficult {cnt('difficult')}</p></section>
{!card?<div className="card center"><p>All cards in this deck are completed.</p></div>:<>
<p className="muted">Card {idx+1} of {pool.length}{card.reviewed?` · marked ${card.rating}`:''}</p>
<button className="fc" onClick={()=>setFlip(!flip)} aria-label={flip?'Showing answer. Click to show question':'Showing question. Click to reveal answer'}><small>{flip?'Answer':'Question'}</small><span>{flip?card.body:card.title}</span></button>
<div className="row between"><button className="btn" disabled={idx===0} onClick={()=>go(idx-1)}><ChevronLeft size={16}/> Previous</button><button className="btn" onClick={()=>setFlip(!flip)}>{flip?'Show question':'Reveal answer'}</button><button className="btn" disabled={idx>=pool.length-1} onClick={()=>go(idx+1)}>Next <ChevronRight size={16}/></button></div>
{flip&&<div className="row center-row"><span className="muted">How was it?</span><button className="btn" onClick={()=>rate('easy')}>Easy</button><button className="btn" onClick={()=>rate('medium')}>Medium</button><button className="btn" onClick={()=>rate('difficult')}>Difficult</button></div>}</>}</div>}
