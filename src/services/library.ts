import type {LibItem,LibType,Profile} from '../types';
export const courseLabel=(p:Profile)=>[p.course,p.stream,p.specialization].filter(Boolean).join(' · ')||'My course';
export const newId=()=>`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;
export function makeItem(p:Profile,x:{type:LibType;subject:string;topic:string;title:string;body:string}):LibItem{
const now=Date.now();return {id:newId(),course:courseLabel(p),createdAt:now,updatedAt:now,...x}}
