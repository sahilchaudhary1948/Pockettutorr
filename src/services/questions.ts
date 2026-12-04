import {callAI,AiError} from './ai';import {academicContext} from './context';import {langInstruction,learningLang} from './language';
import type {Profile,Question,Syllabus} from '../types';
export interface GenOpts{profile:Profile;syllabus:Syllabus;subject:string;topic:string;difficulty:string;count:number;kind:'quiz'|'mock'}
export class ValidationError extends Error{}
const DIFFS=['Easy','Medium','Hard','Mixed'];
const clean=(s:string,max:number)=>s.replace(/\s+/g,' ').trim().slice(0,max);
export const norm=(s:string)=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const shuffle=(q:Question):Question=>{const idx=[0,1,2,3].sort(()=>Math.random()-.5);return {...q,options:idx.map(i=>q.options[i]),answer:idx.indexOf(q.answer)}};
export function validateOpts(o:GenOpts):void{
if(!o.subject||!o.profile.subjects.includes(o.subject))throw new ValidationError('Please choose one of your own subjects.');
if(o.topic.length>120)throw new ValidationError('The topic is too long (120 characters maximum).');
if(!DIFFS.includes(o.difficulty))throw new ValidationError('Please choose a valid difficulty level.');
if(!Number.isInteger(o.count)||o.count<1||o.count>20)throw new ValidationError('Choose between 1 and 20 questions.')}
export function parseJson(raw:string):unknown{
const s=raw.replace(/```(?:json)?/gi,'');
const a=s.indexOf('{'),b=s.lastIndexOf('}'),c=s.indexOf('['),d=s.lastIndexOf(']');
try{return JSON.parse(s.slice(a,b+1))}catch{try{return JSON.parse(s.slice(c,d+1))}catch{throw new AiError('bad_response')}}}
// Returns only fully valid, de-duplicated questions (may be fewer than requested, or none).
export function parseQuestions(raw:string,seen:string[]=[]):Question[]{
const data=parseJson(raw);
const list=Array.isArray(data)?data:(data as {questions?:unknown})?.questions;
if(!Array.isArray(list))throw new AiError('bad_response');
const used=new Set(seen.map(norm));const out:Question[]=[];
for(const x of list as Record<string,unknown>[]){
const o=x?.options;
if(typeof x?.q!=='string'||!x.q.trim()||x.q.length>600)continue;
if(!Array.isArray(o)||o.length!==4||!o.every(t=>typeof t==='string'&&t.trim()&&t.length<=300)||new Set(o.map(t=>norm(t as string))).size!==4)continue;
if(!Number.isInteger(x.answer)||(x.answer as number)<0||(x.answer as number)>3)continue;
if(typeof x.explanation!=='string'||!x.explanation.trim()||x.explanation.length>1200)continue;
const k=norm(x.q);if(!k||used.has(k))continue;used.add(k);
out.push(shuffle({q:x.q.trim(),options:(o as string[]).map(t=>t.trim()),answer:x.answer as number,explanation:x.explanation.trim()}))}
return out}
async function ask(o:GenOpts,subject:string,topic:string,n:number,avoid:string[]):Promise<Question[]>{
const system=`You write multiple-choice questions for students. Every question MUST be about the given subject${topic?' and topic':''} only; never ask about anything else. Match the student's course level. Each question has exactly 4 distinct options and exactly one correct answer. Facts must be accurate; skip any question you are unsure about. Reply with JSON only, no markdown fences: {"questions":[{"q":"...","options":["...","...","...","..."],"answer":0,"explanation":"why the answer is correct"}]} where answer is the 0-based index of the correct option.\n\nStudent context:\n${academicContext(o.profile,o.syllabus,subject,topic)}`;
const diff=o.difficulty==='Mixed'?'a mix of easy, medium and hard':o.difficulty.toLowerCase();
const user=`Create ${n} ${o.kind==='mock'?'mock-test':'quiz'} questions of ${diff} difficulty on subject "${subject}"${topic?`, topic "${topic}"`:''}. ${langInstruction(learningLang(o.profile))} Write the questions, options and explanations in that language.${avoid.length?` Do not repeat or rephrase these existing questions: ${avoid.map(q=>q.slice(0,80)).join(' | ').slice(0,2500)}`:''}`;
return parseQuestions(await callAI({system,messages:[{role:'user',content:user}],maxTokens:Math.min(6000,n*350+600)}),avoid)}
// Returns exactly o.count valid questions, or throws an explanation. Questions are requested in small batches
// (5 at a time) so each request stays within serverless time limits; a batch with nothing new/valid stops the loop.
const BATCH=5;
export async function generateQuestions(o:GenOpts):Promise<Question[]>{
validateOpts(o);
const subject=clean(o.subject,100),topic=clean(o.topic,120);
let qs:Question[]=[];
for(let call=0;call<Math.ceil(o.count/BATCH)+1&&qs.length<o.count;call++){
let batch:Question[];
try{batch=await ask(o,subject,topic,Math.min(BATCH,o.count-qs.length),qs.map(q=>q.q))}
catch(e){if(e instanceof AiError&&e.code==='bad_response')batch=[];else throw e}
if(!batch.length)break;
qs=[...qs,...batch].slice(0,o.count)}
if(!qs.length)throw new AiError('bad_response');
if(qs.length<o.count)throw new ValidationError(`Only ${qs.length} of ${o.count} valid questions could be created for this subject/topic. Try fewer questions, a broader topic, or try again.`);
return qs}
