import {useState} from 'react';import FlashcardStudy from '../features/flashcards/FlashcardStudy';import FlashcardCreate from '../features/flashcards/FlashcardCreate';
export default function FlashcardsPage(){
const [tab,setTab]=useState<'study'|'create'>('study');
return <div><h1>Flashcards</h1><div className="tabs" role="tablist"><button role="tab" aria-selected={tab==='study'} className={tab==='study'?'on':''} onClick={()=>setTab('study')}>Study</button><button role="tab" aria-selected={tab==='create'} className={tab==='create'?'on':''} onClick={()=>setTab('create')}>Create</button></div>
{tab==='study'?<FlashcardStudy goCreate={()=>setTab('create')}/>:<FlashcardCreate/>}</div>}
