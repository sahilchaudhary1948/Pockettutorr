// Netlify Function: GET /api/health. Confirms the functions are reachable and whether the AI key is configured.
export default async ()=>new Response(JSON.stringify({ok:true,configured:!!process.env.ANTHROPIC_API_KEY,runtime:'netlify-functions'}),{status:200,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
