import {useState,useEffect,useRef} from 'react';
// Loads safely: unusable stored data is copied to `<key>.corrupt` (never silently lost) and the default is used.
// Nothing is written back until the value actually changes.
export function useLocalStorage<T>(key:string,init:T,validate?:(x:unknown)=>T|null){
const loaded=useRef<T|null>(null);
const [v,setV]=useState<T>(()=>{
let raw:string|null=null;
try{raw=localStorage.getItem(key)}catch{return init}
if(raw===null)return init;
try{const p:unknown=JSON.parse(raw);const ok=validate?validate(p):(p as T);if(ok!==null&&ok!==undefined){loaded.current=ok;return ok}}catch{/* corrupted JSON */}
try{localStorage.setItem(`${key}.corrupt`,raw)}catch{/* ignore */}
return init});
useEffect(()=>{if(v===loaded.current)return;try{localStorage.setItem(key,JSON.stringify(v))}catch{/* storage full or blocked */}},[key,v]);
return [v,setV] as const}
