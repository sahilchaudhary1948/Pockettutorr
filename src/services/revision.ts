import {norm} from './questions';
import type {LibItem,Profile,RevisionData,Syllabus} from '../types';
export const REFRESH_DAYS=14;
export interface RItem{key:string;subject:string;unit:string;topic:string;done:boolean|null}
// Revision items come straight from the student's own syllabus entries (Smart Syllabus).
export function revisionItems(p:Profile,syl:Syllabus):RItem[]{
const out:RItem[]=[];
for(const s of p.subjects)for(const u of syl[s]??[]){
if(u.topics.length)for(const t of u.topics)out.push({key:`${s}|${u.name}|${t.name}`,subject:s,unit:u.name,topic:t.name,done:t.done});
else out.push({key:`${s}|${u.name}|`,subject:s,unit:u.name,topic:'',done:null})}
return out}
// Needs revision = marked done in the syllabus and never revised, or last revised more than REFRESH_DAYS ago.
export const needsRevision=(i:RItem,r:RevisionData,now:number)=>i.done===true&&(!r.revised[i.key]||now-r.revised[i.key]>REFRESH_DAYS*864e5);
export const matches=(x:LibItem,i:RItem)=>x.subject===i.subject&&[i.topic,i.unit].filter(Boolean).some(n=>norm(n)===norm(x.topic));
