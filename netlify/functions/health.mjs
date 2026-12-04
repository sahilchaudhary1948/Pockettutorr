// Netlify Function: GET /api/health. Confirms the functions are reachable and whether the AI key is configured.
import {getAnthropicApiKey} from '../lib/anthropic.mjs';
export default async ()=>new Response(JSON.stringify({ok:true,configured:!!getAnthropicApiKey(),runtime:'netlify-functions'}),{status:200,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
