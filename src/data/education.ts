import type {LevelId} from '../types';
export interface Level{id:LevelId;label:string;courses:string[]}
export const STREAMS=['Science (PCB)','Science (PCM)','Commerce','Arts/Humanities'];
export const LEVELS:Level[]=[
{id:'school',label:'School',courses:[6,7,8,9,10,11,12].map(n=>`Class ${n}`)},
{id:'diploma',label:'Diploma',courses:['Diploma in Engineering','Diploma in Computer Science','Diploma in Electrical Engineering','Diploma in Mechanical Engineering','Diploma in Civil Engineering','Diploma in Pharmacy']},
{id:'ug',label:'Undergraduate',courses:['BA','BSc','BCom','BBA','BCA','BTech','BPharm','BSc Nursing','LLB']},
{id:'pg',label:'Postgraduate',courses:['MA','MSc','MCom','MBA','MCA','MTech']},
{id:'professional',label:'Professional Courses',courses:['CA','CS','CMA','ACCA']}];
export const SCHOOL_SUBJECTS:Record<string,string[]>={
'Science (PCB)':['Physics','Chemistry','Biology','English'],'Science (PCM)':['Physics','Chemistry','Mathematics','English'],
'Commerce':['Accountancy','Business Studies','Economics','English'],'Arts/Humanities':['History','Political Science','Geography','English']};
export const JUNIOR_SUBJECTS=['English','Mathematics','Science','Social Science'];
export {LANGS as LANGUAGES} from '../services/language';
export const isSenior=(c:string)=>c==='Class 11'||c==='Class 12';
export const suggestSubjects=(level:string,course:string,stream:string)=>level!=='school'?[]:isSenior(course)?(SCHOOL_SUBJECTS[stream]??[]):JUNIOR_SUBJECTS;
