import type {Profile,Syllabus} from '../types';
// Builds the academic context sent to the AI from the Phase 1 profile + syllabus data.
export function academicContext(p:Profile,syl:Syllabus,subject?:string,topic?:string):string{
const L=[`Education level: ${p.level||'unknown'}`,`Course/class: ${p.course||'unknown'}`];
if(p.stream)L.push(`Stream: ${p.stream}`);if(p.specialization)L.push(`Specialization: ${p.specialization}`);
if(p.term)L.push(`Year/semester: ${p.term}`);if(p.institution)L.push(`Institution: ${p.institution}`);
if(subject)L.push(`Subject: ${subject}`);if(topic)L.push(`Topic/chapter: ${topic}`);
const units=subject?syl[subject]??[]:[];
if(units.length)L.push('Student syllabus for this subject: '+units.slice(0,25).map(u=>`${u.name}${u.topics.length?` (${u.topics.slice(0,15).map(t=>t.name).join(', ')})`:''}`).join('; '));
else if(subject)L.push('No syllabus structure entered for this subject; use the standard curriculum for the course.');
return L.join('\n')}
