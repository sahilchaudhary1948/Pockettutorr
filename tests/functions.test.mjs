// Tests the REAL Netlify function handlers (netlify/functions/*.mjs) against a fake AI upstream. No key or network needed.
import http from 'node:http';
import placeholderPlugin from '../netlify/plugins/public-placeholder/index.cjs';
const SECRET=['sk','ant','test','fixture'].join('-');let mode='ok',upCalls=0,last={h:{},b:null},pass=0,fail=0;
const up=http.createServer((req,res)=>{let body='';req.on('data',c=>body+=c);req.on('end',()=>{upCalls++;try{last={h:req.headers,b:JSON.parse(body)}}catch{}
const j=(c,o)=>{res.writeHead(c,{'content-type':'application/json'});res.end(JSON.stringify(o))};
if(mode==='ok')return j(200,{content:[{type:'text',text:'hello student'}]});
if(mode==='429')return j(429,{error:{message:'rate limit'}});
if(mode==='credit')return j(400,{error:{message:'Your credit balance is too low'}});
if(mode==='401')return j(401,{error:{message:'bad key '+SECRET}});
if(mode==='empty')return j(200,{content:[]});
if(mode==='500')return j(500,{error:{message:'boom internal stack'}});
if(mode==='slow')return setTimeout(()=>j(200,{content:[{type:'text',text:'late'}]}),4000)})}).listen(9912);
Object.assign(process.env,{ANTHROPIC_API_KEY:SECRET,AI_API_URL:'http://localhost:9912/',RATE_LIMIT_PER_MIN:'1000',DAILY_REQUEST_BUDGET:'1000',REQUEST_TIMEOUT_MS:'1500'});
const load=async()=>(await import(`../netlify/functions/ai.mjs?i=${Math.random()}`)).default;
const health=(await import('../netlify/functions/health.mjs')).default;
const bodies=[];
const call=async(h,payload,{ip='1.1.1.1',raw,method='POST',ct='application/json'}={})=>{const init={method,headers:ct?{'content-type':ct}:{}};if(method!=='GET')init.body=raw??JSON.stringify(payload);
const r=await h(new Request('http://x/api/ai',init),{ip});const t=await r.text();bodies.push(t);let c;try{c=JSON.parse(t).code}catch{}return{s:r.status,t,c,h:r.headers}};
const t=(n,c)=>{c?pass++:fail++;console.log(c?'PASS':'FAIL',n)};
const good={system:'sys',messages:[{role:'user',content:'hi'}]};
let h=await load();
let r=await call(h,good);t('ok -> 200 text',r.s===200&&JSON.parse(r.t).text==='hello student');
t('server sends key upstream, never in body',last.h['x-api-key']===SECRET&&!JSON.stringify(last.b).includes(SECRET));
r=await call(h,{...good,maxTokens:999999});t('huge maxTokens clamped to cap',last.b.max_tokens===4000);
for(const [m,s,c] of [['429',429,'rate_limited'],['credit',429,'quota'],['401',503,'not_configured'],['empty',502,'bad_response'],['500',502,'unavailable']]){mode=m;r=await call(h,good);t(`upstream ${m} -> ${s} ${c}`,r.s===s&&r.c===c&&!r.t.includes(SECRET)&&!/boom|stack/.test(r.t))}
mode='slow';const t0=Date.now();r=await call(h,good);t('slow upstream -> 504 timeout',r.s===504&&r.c==='timeout'&&Date.now()-t0<3500);
mode='slow';{const [a,b,c]=await Promise.all([call(h,good),new Promise(s=>setTimeout(s,200)).then(()=>call(h,good)),new Promise(s=>setTimeout(s,200)).then(()=>call(h,good,{ip:'2.2.2.2'}))]);t('same-IP overlapping request -> 409 busy',b.s===409&&b.c==='busy');t('different IP not blocked by busy',c.s!==409)}
mode='ok';upCalls=0;
for(const [n,p] of [['empty object',{}],['no system',{messages:good.messages}],['bad role',{system:'s',messages:[{role:'system',content:'x'}]}],['starts with assistant',{system:'s',messages:[{role:'assistant',content:'x'},{role:'user',content:'y'}]}],['content too long',{system:'s',messages:[{role:'user',content:'x'.repeat(8001)}]}],['non-string content',{system:'s',messages:[{role:'user',content:5}]}],['maxTokens string',{...good,maxTokens:'9'}],['31 messages',{system:'s',messages:Array(31).fill({role:'user',content:'x'})}]]){r=await call(h,p);t(`invalid: ${n} -> 400`,r.s===400&&r.c==='bad_response')}
r=await call(h,null,{raw:'{not json'});t('malformed JSON -> 400',r.s===400);
r=await call(h,null,{raw:JSON.stringify({...good,pad:'y'.repeat(120000)})});t('oversize body -> 413',r.s===413);
r=await call(h,good,{method:'GET'});t('GET -> 405',r.s===405);
r=await call(h,good,{ct:'text/plain'});t('wrong content-type -> 415',r.s===415);
t('invalid requests never reached upstream',upCalls===0);
{const h2=await load();process.env.RATE_LIMIT_PER_MIN='3';const s=[];for(let i=0;i<4;i++)s.push((await call(h2,good)).s);t(`per-IP rate limit (3/min): ${s}`,s.join()==='200,200,200,429');r=await call(h2,good);t('rate-limit code + Retry-After',r.c==='rate_limited'&&r.h.get('retry-after')==='60');const o=await call(h2,good,{ip:'9.9.9.9'});t('other IP unaffected',o.s===200);process.env.RATE_LIMIT_PER_MIN='1000'}
{const h3=await load();process.env.DAILY_REQUEST_BUDGET='2';upCalls=0;const s=[];for(let i=0;i<3;i++){const x=await call(h3,good);s.push(x.s+':'+(x.c||'ok'))}t(`daily budget (2): ${s}`,s[2]==='429:budget'&&upCalls===2);process.env.DAILY_REQUEST_BUDGET='1000'}
{const k=process.env.ANTHROPIC_API_KEY;delete process.env.ANTHROPIC_API_KEY;r=await call(await load(),good);t('no key -> 503 not_configured',r.s===503&&r.c==='not_configured');const hr=await health();const hj=await hr.json();t('health: ok but configured=false without key',hr.status===200&&hj.ok===true&&hj.configured===false);process.env.ANTHROPIC_API_KEY=k}
{const before=upCalls;process.env.ANTHROPIC_API_KEY='not a credential';r=await call(h,good);t('placeholder -> 503 without contacting upstream',r.s===503&&r.c==='not_configured'&&upCalls===before);t('health: placeholder is not configured',(await (await health()).json()).configured===false);process.env.ANTHROPIC_API_KEY=SECRET}
{const environment={ANTHROPIC_API_KEY:'title',OTHER_SECRET:SECRET};const netlifyConfig={build:{environment}};placeholderPlugin.onPreBuild({netlifyConfig});t('build ignores only the public placeholder',environment.ANTHROPIC_API_KEY===''&&environment.OTHER_SECRET===SECRET);environment.ANTHROPIC_API_KEY=SECRET;placeholderPlugin.onPreBuild({netlifyConfig});t('build keeps a credential visible to the scanner',environment.ANTHROPIC_API_KEY===SECRET)}
{const hr=await health();const txt=await hr.text();const hj=JSON.parse(txt);t('health: configured=true, key not leaked',hj.ok&&hj.configured===true&&!txt.includes(SECRET))}
t('SECRET never appears in any response body',!bodies.some(b=>b.includes(SECRET)));
console.log(`\nfunctions: ${pass} passed, ${fail} failed`);up.close();process.exit(fail?1:0)
