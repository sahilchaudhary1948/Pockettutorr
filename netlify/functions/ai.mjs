// Netlify Function: POST /api/ai (routed by netlify.toml). Proxies to the Anthropic API.
// The API key is read ONLY from the server-side environment variable ANTHROPIC_API_KEY.
// NOTE: serverless instances are stateless. The rate limit, concurrency guard and daily budget below live in memory
// per warm instance, so they are best-effort protections. Also set a spend limit in your Anthropic console.
import {getAnthropicApiKey} from '../lib/anthropic.mjs';
const num=(k,d)=>{const v=Number(process.env[k]);return Number.isFinite(v)&&v>0?v:d};
const cfg=()=>({model:process.env.AI_MODEL||'claude-sonnet-4-6',upstream:process.env.AI_API_URL||'https://api.anthropic.com/v1/messages',
perIpPerMin:num('RATE_LIMIT_PER_MIN',20),dailyBudget:num('DAILY_REQUEST_BUDGET',300),maxConcurrent:num('MAX_CONCURRENT_REQUESTS',3),
maxOutTokens:num('MAX_OUTPUT_TOKENS',4000),timeoutMs:num('REQUEST_TIMEOUT_MS',24000),
maxBody:100000,maxMessages:30,maxMsgChars:8000,maxSystemChars:12000,maxTotalChars:40000});
const json=(c,o,h={})=>new Response(JSON.stringify(o),{status:c,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...h}});
const today=()=>new Date().toISOString().slice(0,10);
let usage={day:today(),count:0};const hits=new Map(),busyIps=new Set();let active=0;
function spend(limit){if(usage.day!==today())usage={day:today(),count:0};if(usage.count>=limit)return false;usage.count++;return true}
function rateLimited(ip,limit){const now=Date.now();const a=(hits.get(ip)||[]).filter(t=>now-t<60000);a.push(now);hits.set(ip,a);
if(hits.size>5000)for(const[k,v]of hits)if(!v.some(t=>now-t<60000))hits.delete(k);return a.length>limit}
async function readBody(req,max){
if(Number(req.headers.get('content-length')||0)>max)throw new Error('big');
if(!req.body)return '';
const reader=req.body.getReader(),dec=new TextDecoder();let out='',n=0;
for(;;){const{done,value}=await reader.read();if(done)break;n+=value.length;if(n>max){await reader.cancel();throw new Error('big')}out+=dec.decode(value,{stream:true})}
return out+dec.decode()}
function validate(b,C){
if(!b||typeof b!=='object')return null;
const{system,messages}=b;
if(typeof system!=='string'||!system.trim()||system.length>C.maxSystemChars)return null;
if(!Array.isArray(messages)||!messages.length||messages.length>C.maxMessages)return null;
let total=system.length;
for(const m of messages){if(!m||(m.role!=='user'&&m.role!=='assistant')||typeof m.content!=='string'||!m.content.trim()||m.content.length>C.maxMsgChars)return null;total+=m.content.length}
if(total>C.maxTotalChars||messages[0].role!=='user'||messages[messages.length-1].role!=='user')return null;
const mt=b.maxTokens===undefined?1500:b.maxTokens;
if(!Number.isInteger(mt)||mt<1)return null;
return{system,messages:messages.map(m=>({role:m.role,content:m.content})),maxTokens:Math.min(mt,C.maxOutTokens)}}
export default async (req,context)=>{
if(req.method!=='POST')return json(405,{code:'bad_response'},{Allow:'POST'});
const C=cfg(),key=getAnthropicApiKey();
if(!key)return json(503,{code:'not_configured'});
if(!(req.headers.get('content-type')||'').includes('application/json'))return json(415,{code:'bad_response'});
const ip=context?.ip||req.headers.get('x-nf-client-connection-ip')||'unknown';
if(rateLimited(ip,C.perIpPerMin))return json(429,{code:'rate_limited'},{'Retry-After':'60'});
if(busyIps.has(ip))return json(409,{code:'busy'});
if(active>=C.maxConcurrent)return json(503,{code:'server_busy'},{'Retry-After':'5'});
busyIps.add(ip);active++;
try{
let b;try{b=validate(JSON.parse(await readBody(req,C.maxBody)),C)}catch(e){return json(e&&e.message==='big'?413:400,{code:'bad_response'})}
if(!b)return json(400,{code:'bad_response'});
if(!spend(C.dailyBudget))return json(429,{code:'budget'});
const ctrl=new AbortController(),to=setTimeout(()=>ctrl.abort(),C.timeoutMs);
try{
const r=await fetch(C.upstream,{method:'POST',signal:ctrl.signal,headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:C.model,max_tokens:b.maxTokens,system:b.system,messages:b.messages})});
const d=await r.json().catch(()=>({}));
if(!r.ok){console.error('upstream status',r.status);const msg=String(d?.error?.message||'');
if(r.status===401||r.status===403)return json(503,{code:'not_configured'});
if(r.status===402||/credit|quota|billing/i.test(msg))return json(429,{code:'quota'});
if(r.status===429)return json(429,{code:'rate_limited'});
return json(502,{code:'unavailable'})}
const text=Array.isArray(d.content)?d.content.filter(c=>c&&c.type==='text'&&typeof c.text==='string').map(c=>c.text).join(''):'';
if(!text.trim())return json(502,{code:'bad_response'});
return json(200,{text})
}catch(e){const abort=e&&e.name==='AbortError';console.error('upstream failure',abort?'timeout':'error');return json(abort?504:502,{code:abort?'timeout':'unavailable'})}
finally{clearTimeout(to)}
}finally{busyIps.delete(ip);active--}}
