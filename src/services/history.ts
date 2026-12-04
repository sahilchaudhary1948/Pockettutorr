import type {ChatMsg} from '../types';
// Prepares stored chat history for the API: recent turns only, must start with a user turn, bounded length.
export function toApiMessages(h:ChatMsg[],max=12):ChatMsg[]{
const m=h.filter(x=>x.content.trim()).slice(-max).map(x=>({role:x.role,content:x.content.slice(0,7000)}));
while(m.length&&m[0].role!=='user')m.shift();
return m}
