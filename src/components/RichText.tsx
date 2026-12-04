import type {ReactNode} from 'react';
// Renders the AI's plain-text notes ("## heading", "- bullet") safely, without raw HTML.
export default function RichText({text}:{text:string}){
const out:ReactNode[]=[];let list:string[]=[];
const flush=(k:number)=>{if(list.length){const items=list;out.push(<ul key={`u${k}`}>{items.map((l,i)=><li key={i}>{l}</li>)}</ul>);list=[]}};
text.split('\n').forEach((raw,i)=>{const l=raw.trimEnd();
if(/^\s*[-*•]\s+/.test(l)){list.push(l.replace(/^\s*[-*•]\s+/,''));return}
flush(i);
if(l.startsWith('## '))out.push(<h4 key={i}>{l.slice(3)}</h4>);else if(l.trim())out.push(<p key={i}>{l}</p>)});
flush(99999);
return <div className="rich">{out}</div>}
