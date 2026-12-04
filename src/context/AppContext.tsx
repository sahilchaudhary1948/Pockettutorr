import {createContext,useContext,useEffect,type Dispatch,type ReactNode,type SetStateAction} from 'react';
import {EMPTY_PROFILE,type LibItem,type Profile,type RevisionData,type Syllabus,type TestResult,type Theme} from '../types';
import {useLocalStorage} from '../hooks/useLocalStorage';
import {KEYS,clearAll} from '../services/storage';import {validProfile,validTheme,validBool,validSyllabus,validLibrary,validResults,validRevision} from '../utils/validators';
interface Ctx{profile:Profile;setProfile:(p:Profile)=>void;theme:Theme;setTheme:(t:Theme)=>void;signedIn:boolean;setSignedIn:(b:boolean)=>void;syllabus:Syllabus;setSyllabus:(s:Syllabus)=>void;library:LibItem[];setLibrary:Dispatch<SetStateAction<LibItem[]>>;results:TestResult[];setResults:Dispatch<SetStateAction<TestResult[]>>;revision:RevisionData;setRevision:Dispatch<SetStateAction<RevisionData>>;reset:()=>void}
const C=createContext<Ctx|null>(null);
export function AppProvider({children}:{children:ReactNode}){
const [profile,setProfile]=useLocalStorage<Profile>(KEYS.profile,EMPTY_PROFILE,validProfile);
const [theme,setTheme]=useLocalStorage<Theme>(KEYS.theme,window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light',validTheme);
const [signedIn,setSignedIn]=useLocalStorage(KEYS.signedIn,false,validBool);
const [syllabus,setSyllabus]=useLocalStorage<Syllabus>(KEYS.syllabus,{},validSyllabus);
const [library,setLibrary]=useLocalStorage<LibItem[]>(KEYS.library,[],validLibrary);
const [results,setResults]=useLocalStorage<TestResult[]>(KEYS.results,[],validResults);
const [revision,setRevision]=useLocalStorage<RevisionData>(KEYS.revision,{revised:{},due:{}},validRevision);
useEffect(()=>{document.documentElement.dataset.theme=theme},[theme]);
const reset=()=>{clearAll();location.hash='#/';location.reload()};
return <C.Provider value={{profile,setProfile,theme,setTheme,signedIn,setSignedIn,syllabus,setSyllabus,library,setLibrary,results,setResults,revision,setRevision,reset}}>{children}</C.Provider>}
export function useApp(){const c=useContext(C);if(!c)throw new Error('useApp outside AppProvider');return c}
