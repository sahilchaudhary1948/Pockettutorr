// Notes + flashcard generation. Uses the same centralized AI service (callAI) as every other feature.
import {callAI,AiError} from './ai';import {academicContext} from './context';import {langInstruction,learningLang} from './language';
import {ValidationError,norm,parseJson} from './questions';
import type {Profile,Syllabus} from '../types';
export type NoteStyle='short'|'detailed'|'exam';
export const STYLES:{id:NoteStyle;label:string;desc:string;tokens:number}[]=[
{id:'short',label:'Short notes',desc:'short (about 150-250 words)',tokens:1000},
{id:'detailed',label:'Detailed notes',desc:'detailed (about 350-500 words)',tokens:1800},
{id:'exam',label:'Exam-revision notes',desc:'concise exam-revision notes (definitions, formulas and key facts as bullet points, plus common mistakes to avoid)',tokens:1500}];
export const SECTIONS=[{id:'explanation',label:'Simple explanation'},{id:'definitions',label:'Important definitions'},{id:'points',label:'Key points'},{id:'examples',label:'Examples'},{id:'summary',label:'Summary'}] as const;
export type SectionId=typeof SECTIONS[number]['id'];
interface Base{profile:Profile;syllabus:Syllabus;subject:string;topic:string}
const one=(s:string,n:number)=>s.replace(/\s+/g,' ').trim().slice(0,n);
function check(o:Base){
if(!o.subject||!o.profile.subjects.includes(o.subject))throw new ValidationError('Please choose one of your own subjects.');
if(o.topic.length>120)throw new ValidationError('The topic is too long (120 characters maximum).')}
export async function generateNotes(o:Base&{style:NoteStyle;sections:SectionId[]}):Promise<string>{
check(o);
const st=STYLES.find(s=>s.id===o.style);const secs=SECTIONS.filter(s=>o.sections.includes(s.id));
if(!st)throw new ValidationError('Choose a note style.');
if(!secs.length)throw new ValidationError('Select at least one section.');
const subject=one(o.subject,100),topic=one(o.topic,120);
const system=`You are an expert teacher writing study notes. Write ONLY about the given subject and topic; do not drift to other topics. Be accurate; if you are unsure of a fact, leave it out rather than guess; never invent sources, statistics or quotes. Format as plain text: lines starting with "## " are section headings and lines starting with "- " are bullet points; use no other markdown. ${langInstruction(learningLang(o.profile))}\n\nStudent context:\n${academicContext(o.profile,o.syllabus,subject,topic)}`;
const user=`Write ${st.desc} on ${topic?`the topic "${topic}" in the subject "${subject}"`:`the subject "${subject}"`}. Include only these sections, in this order: ${secs.map(s=>s.label).join(', ')}.`;
const text=(await callAI({system,messages:[{role:'user',content:user}],maxTokens:st.tokens})).trim();
if(text.length<80||text.length>12000)throw new AiError('bad_response');
return text}
export interface Card{front:string;back:string}
export function parseCards(raw:string,seen:string[]=[]):Card[]{
const d=parseJson(raw);
const list=Array.isArray(d)?d:(d as {cards?:unknown})?.cards;
if(!Array.isArray(list))throw new AiError('bad_response');
const used=new Set(seen.map(norm));const out:Card[]=[];
for(const x of list as Record<string,unknown>[]){
if(typeof x?.front!=='string'||typeof x.back!=='string')continue;
const front=x.front.trim(),back=x.back.trim();
if(front.length<3||front.length>300||!back||back.length>800)continue;
const k=norm(front);if(!k||used.has(k))continue;used.add(k);out.push({front,back})}
return out}
export async function generateCards(o:Base&{count:number}):Promise<Card[]>{
check(o);
if(!Number.isInteger(o.count)||o.count<1||o.count>20)throw new ValidationError('Choose between 1 and 20 flashcards.');
const subject=one(o.subject,100),topic=one(o.topic,120);
const system=`You write flashcards for students. Every card MUST be about the given subject${topic?' and topic':''} only. "front" is a clear question or term; "back" is a short, accurate answer. If you are unsure of a fact, skip that card. ${langInstruction(learningLang(o.profile))} Reply with JSON only, no markdown fences: {"cards":[{"front":"...","back":"..."}]}\n\nStudent context:\n${academicContext(o.profile,o.syllabus,subject,topic)}`;
const BATCH=10;let out:Card[]=[];
for(let call=0;call<Math.ceil(o.count/BATCH)+1&&out.length<o.count;call++){
const need=Math.min(BATCH,o.count-out.length);
const user=`Create ${need} flashcards on ${topic?`the topic "${topic}" in the subject "${subject}"`:`the subject "${subject}"`}.${out.length?` Do not repeat these: ${out.map(c=>c.front.slice(0,60)).join(' | ').slice(0,1500)}`:''}`;
let b:Card[];
try{b=parseCards(await callAI({system,messages:[{role:'user',content:user}],maxTokens:Math.min(4000,need*220+400)}),out.map(c=>c.front))}
catch(e){if(e instanceof AiError&&e.code==='bad_response')b=[];else throw e}
if(!b.length)break;
out=[...out,...b].slice(0,o.count)}
if(!out.length)throw new AiError('bad_response');
return out}
