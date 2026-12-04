import {EMPTY_PROFILE,type ChatMsg,type LibItem,type Profile,type RevisionData,type Syllabus,type TestResult,type Theme,type Unit} from '../types';
import {LANGS} from '../services/language';
import {LEVELS} from '../data/education';
const isStr=(x:unknown):x is string=>typeof x==='string';
const isObj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
// Each validator returns a safe value, or null when the stored data is unusable.
export function validProfile(x:unknown):Profile|null{
if(!isObj(x))return null;
const p:Record<string,unknown>={...EMPTY_PROFILE};
for(const k of ['name','email','level','course','stream','specialization','term','institution','uiLang','contentLang'])if(isStr(x[k]))p[k]=x[k];
p.subjects=Array.isArray(x.subjects)?x.subjects.filter(isStr):[];
if(p.level&&!LEVELS.some(l=>l.id===p.level))p.level='';
for(const k of ['uiLang','contentLang'])if(!LANGS.includes(p[k] as string))p[k]='English';
return p as unknown as Profile}
export const validTheme=(x:unknown):Theme|null=>x==='light'||x==='dark'?x:null;
export const validBool=(x:unknown):boolean|null=>typeof x==='boolean'?x:null;
export function validSyllabus(x:unknown):Syllabus|null{
if(!isObj(x))return null;
const out:Syllabus={};
for(const [s,units] of Object.entries(x)){if(!Array.isArray(units))continue;
out[s]=units.filter(isObj).filter(u=>isStr(u.name)).map((u):Unit=>({name:u.name as string,topics:(Array.isArray(u.topics)?u.topics:[]).filter(isObj).filter(t=>isStr(t.name)).map(t=>({name:t.name as string,done:t.done===true}))}))}
return out}
export function validChat(x:unknown):ChatMsg[]|null{
if(!Array.isArray(x))return null;
return x.filter(isObj).filter(m=>(m.role==='user'||m.role==='assistant')&&isStr(m.content)).map(m=>({role:m.role as ChatMsg['role'],content:m.content as string}))}

const num=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x);
export function validLibrary(x:unknown):LibItem[]|null{
if(!Array.isArray(x))return null;
const out:LibItem[]=[];
for(const i of x){
if(!isObj(i)||!isStr(i.id)||!(i.type==='note'||i.type==='card'||i.type==='explanation')||!isStr(i.title)||!isStr(i.body))continue;
const it:LibItem={id:i.id,type:i.type,course:isStr(i.course)?i.course:'',subject:isStr(i.subject)?i.subject:'General',topic:isStr(i.topic)?i.topic:'',title:i.title,body:i.body,createdAt:num(i.createdAt)?i.createdAt:0,updatedAt:num(i.updatedAt)?i.updatedAt:0};
if(i.rating==='easy'||i.rating==='medium'||i.rating==='difficult')it.rating=i.rating;
if(i.reviewed===true)it.reviewed=true;
out.push(it)}
return out}
export function validResults(x:unknown):TestResult[]|null{
if(!Array.isArray(x))return null;
return x.filter(isObj).filter(r=>isStr(r.id)&&(r.kind==='quiz'||r.kind==='mock')&&num(r.total)&&r.total>0&&num(r.correct)&&r.correct>=0&&r.correct<=r.total&&num(r.unanswered)&&r.unanswered>=0&&num(r.at))
.map(r=>({id:r.id as string,kind:r.kind as TestResult['kind'],subject:isStr(r.subject)?r.subject:'',topic:isStr(r.topic)?r.topic:'',total:r.total as number,correct:r.correct as number,unanswered:r.unanswered as number,at:r.at as number}))}
export function validRevision(x:unknown):RevisionData|null{
if(!isObj(x))return null;
const out:RevisionData={revised:{},due:{}};
if(isObj(x.revised))for(const [k,v] of Object.entries(x.revised))if(num(v))out.revised[k]=v;
if(isObj(x.due))for(const [k,v] of Object.entries(x.due))if(isStr(v)&&/^\d{4}-\d{2}-\d{2}$/.test(v))out.due[k]=v;
return out}
