export const ACCEPT=['application/pdf','image/jpeg','image/png'];
export const MAX_MB=10;
const SIG:Record<string,number[]>={pdf:[0x25,0x50,0x44,0x46],png:[0x89,0x50,0x4e,0x47],jpg:[0xff,0xd8,0xff],jpeg:[0xff,0xd8,0xff]};
// Checks extension, declared type, size AND the file's real signature (not just its name).
export async function validateFile(f:File):Promise<string|null>{
const ext=f.name.split('.').pop()?.toLowerCase()??'';
if(!SIG[ext])return 'Unsupported file type. Please upload a PDF, JPG, JPEG or PNG.';
if(f.type&&!ACCEPT.includes(f.type))return 'Unsupported file type. Please upload a PDF, JPG, JPEG or PNG.';
if(f.size===0)return 'This file is empty.';
if(f.size>MAX_MB*1024*1024)return `File is too large (${(f.size/1048576).toFixed(1)} MB). The maximum is ${MAX_MB} MB.`;
const head=new Uint8Array(await f.slice(0,8).arrayBuffer());
if(!SIG[ext].every((v,i)=>head[i]===v))return `This file isn't a valid .${ext} file (its contents don't match its type).`;
return null}
