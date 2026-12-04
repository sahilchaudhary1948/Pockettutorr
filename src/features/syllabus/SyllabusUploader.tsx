import {useEffect,useRef,useState,type ChangeEvent} from 'react';import {Upload,X} from 'lucide-react';
import {validateFile,MAX_MB} from '../../utils/validateFile';
export default function SyllabusUploader(){
const [file,setFile]=useState<File|null>(null);const [url,setUrl]=useState('');const [err,setErr]=useState('');
const seq=useRef(0);
useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url]);
const pick=async(e:ChangeEvent<HTMLInputElement>)=>{
const f=e.target.files?.[0];e.target.value='';if(!f)return;
const id=++seq.current;
let m:string|null;try{m=await validateFile(f)}catch{m='This file could not be read.'}
if(id!==seq.current)return;
if(m){setErr(m);return}
setErr('');setFile(f);setUrl(URL.createObjectURL(f))};
const remove=()=>{seq.current++;setFile(null);setUrl('');setErr('')};
return <section className="card"><h3>Upload syllabus</h3>
<label className="drop"><Upload/><span>Choose PDF, JPG, JPEG or PNG (max {MAX_MB} MB)</span><input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={e=>void pick(e)} hidden/></label>
{err&&<div className="note err" role="alert">{err}</div>}
{file&&<><div className="row between"><span><b>{file.name}</b> · {(file.size/1024).toFixed(0)} KB</span><button className="btn" onClick={remove}><X size={16}/> Remove</button></div>
{file.type.startsWith('image/')||/\.(png|jpe?g)$/i.test(file.name)?<img className="preview" src={url} alt="Syllabus preview"/>:<object className="preview" data={url} type="application/pdf" aria-label="PDF preview">PDF preview unavailable in this browser.</object>}
<div className="note">Preview only: the file stays on this device and is not saved or sent anywhere. Automatic extraction of subjects, units and topics is not available yet, so add them manually below. The AI features use the topics you enter.</div></>}</section>}
