// The ONLY place the app talks to the AI backend (/api/ai). No automatic retries; one request in flight.
import type {ChatMsg} from '../types';
export type AiErrorCode='not_configured'|'rate_limited'|'quota'|'budget'|'unavailable'|'bad_response'|'busy'|'server_busy'|'timeout'|'network';
const MSG:Record<AiErrorCode,string>={
not_configured:"The AI service isn't set up yet. The site owner needs to add ANTHROPIC_API_KEY in the Netlify environment variables and redeploy (see README).",
rate_limited:'Too many requests in a short time. Please wait a minute, then try again.',
quota:"The AI provider's usage quota has run out. Try again later or check the API plan. Nothing is retried automatically.",
budget:"This app's daily AI usage limit has been reached. Please try again after it resets.",
unavailable:'The AI service is unavailable right now. Please try again later.',
bad_response:'The AI returned a response that could not be used. Please try again.',
busy:'Another AI request is still running. Please wait for it to finish.',
server_busy:'The AI service is handling many requests. Please try again in a few seconds.',
timeout:'The AI took too long to respond. Please try again.',
network:"Can't reach the PocketTutor AI service. Check your internet connection and try again."};
export class AiError extends Error{code:AiErrorCode;constructor(code:AiErrorCode){super(MSG[code]);this.code=code}}
let inflight=false;
export async function callAI(req:{system:string;messages:ChatMsg[];maxTokens?:number}):Promise<string>{
if(inflight)throw new AiError('busy');
inflight=true;
const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),100000);
try{
let r:Response;
try{r=await fetch('/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(req),signal:ctrl.signal})}
catch(e){throw new AiError((e as Error)?.name==='AbortError'?'timeout':'network')}
const d:unknown=await r.json().catch(()=>null);
const o=(d&&typeof d==='object'?d:{}) as {code?:string;text?:unknown};
if(!r.ok)throw new AiError(o.code&&o.code in MSG?o.code as AiErrorCode:(r.status===504?'timeout':'unavailable'));
if(typeof o.text!=='string'||!o.text.trim())throw new AiError('bad_response');
return o.text
}finally{clearTimeout(timer);inflight=false}}
export async function aiHealth():Promise<'ok'|'off'|'down'|'budget'>{
try{const r=await fetch('/api/health');const d=await r.json();return !d.configured?'off':d.budgetAvailable===false?'budget':'ok'}catch{return 'down'}}
