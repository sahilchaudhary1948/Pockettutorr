// Single source of truth for supported languages and how the AI is told to use them.
export const LANGS=['English','Hindi','Hinglish (Roman Hindi)','Marathi','Bengali','Tamil'];
export const learningLang=(p:{contentLang:string})=>LANGS.includes(p.contentLang)?p.contentLang:'English';
export function langInstruction(lang:string):string{
if(lang==='English')return 'Write in English.';
const script=lang.startsWith('Hinglish')?'Hindi written in Roman (English) letters':`${lang} in its native script`;
return `Write in ${lang} (${script}). Keep technical and scientific terms, formulas, symbols and proper names accurate: use the term textbooks commonly use for that language, and where a translation could change the meaning keep the standard English term (you may explain it in the chosen language beside it). Never invent translations of technical terms.`}
