import Field from './Field';import {LANGUAGES} from '../data/education';
import type {Profile} from '../types';
export default function LanguageSelect({value,onChange}:{value:Profile;onChange:(p:Profile)=>void}){
const sel=(k:'uiLang'|'contentLang',l:string)=><Field label={l}><select value={value[k]} onChange={e=>onChange({...value,[k]:e.target.value})}>{LANGUAGES.map(x=><option key={x}>{x}</option>)}</select></Field>;
return <><div className="note">Language choices are saved now; translated interface and content arrive in a future phase.</div>{sel('uiLang','Interface language')}{sel('contentLang','Learning-content language')}</>}
