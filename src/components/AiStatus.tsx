import {useEffect,useState} from 'react';import {aiHealth} from '../services/ai';
export default function AiStatus(){
const [s,setS]=useState<'ok'|'off'|'down'|'budget'>('ok');
useEffect(()=>{let live=true;aiHealth().then(r=>{if(live)setS(r)});return()=>{live=false}},[]);
if(s==='ok')return null;
return <div className="note warn" role="alert">{s==='budget'?"The daily AI usage limit for this app has been reached. AI features will work again when the limit resets.":s==='off'?"AI is not configured: ANTHROPIC_API_KEY is missing in the Netlify environment variables. AI features won't work until it is added and the site is redeployed (see README).":"The AI backend (Netlify Functions) isn't reachable right now. AI features are unavailable until it is."}</div>}
