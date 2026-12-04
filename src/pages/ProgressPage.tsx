import {Link} from 'react-router-dom';import {useApp} from '../context/AppContext';
import {revisionItems} from '../services/revision';import type {TestResult} from '../types';
const pct=(r:TestResult)=>Math.round(r.correct/r.total*100);
const sum=(rs:TestResult[])=>({n:rs.length,avg:rs.length?Math.round(rs.reduce((a,r)=>a+pct(r),0)/rs.length):null,best:rs.length?Math.max(...rs.map(pct)):null});
// Every number here is computed from data stored on this device. Nothing is estimated or invented.
export default function ProgressPage(){
const {profile,syllabus,library,results,revision}=useApp();
const quiz=sum(results.filter(r=>r.kind==='quiz')),mock=sum(results.filter(r=>r.kind==='mock'));
const subjects=Array.from(new Set(results.map(r=>r.subject)));
const cards=library.filter(i=>i.type==='card');const doneCards=cards.filter(c=>c.reviewed);
const topics=profile.subjects.flatMap(s=>(syllabus[s]??[]).flatMap(u=>u.topics));
const ritems=revisionItems(profile,syllabus);const revised=ritems.filter(i=>revision.revised[i.key]).length;
const stat=(label:string,value:string,sub?:string)=><div className="card" key={label}><div className="muted">{label}</div><div className="score small-score">{value}</div>{sub&&<div className="muted">{sub}</div>}</div>;
return <div><h1>Progress Tracker</h1><p className="muted">Calculated only from your own activity on this device.</p>
<div className="grid4">
{stat('Quizzes taken',String(quiz.n),quiz.n?`Average ${quiz.avg}% · best ${quiz.best}%`:'No quizzes yet')}
{stat('Mock tests taken',String(mock.n),mock.n?`Average ${mock.avg}% · best ${mock.best}%`:'No mock tests yet')}
{stat('Flashcards completed',`${doneCards.length}/${cards.length}`,cards.length?`Easy ${doneCards.filter(c=>c.rating==='easy').length} · Medium ${doneCards.filter(c=>c.rating==='medium').length} · Difficult ${doneCards.filter(c=>c.rating==='difficult').length}`:'No flashcards yet')}
{stat('Saved notes',String(library.filter(i=>i.type==='note').length),`${library.filter(i=>i.type==='explanation').length} saved explanation(s)`)}
{stat('Topics completed',topics.length?`${topics.filter(t=>t.done).length}/${topics.length}`:'0/0',topics.length?undefined:'Add topics in Smart Syllabus')}
{stat('Revised',ritems.length?`${revised}/${ritems.length}`:'0/0',ritems.length?'topics/units revised':'Nothing to revise yet')}</div>
<section className="card"><h3>Scores by subject</h3>{subjects.length?<table className="tbl"><thead><tr><th>Subject</th><th>Attempts</th><th>Average</th></tr></thead><tbody>{subjects.map(s=>{const x=sum(results.filter(r=>r.subject===s));return <tr key={s}><td>{s}</td><td>{x.n}</td><td>{x.avg}%</td></tr>})}</tbody></table>:<p className="muted">Take a quiz or mock test to see scores here. <Link to="/app/quiz">Quiz Zone</Link></p>}</section>
<section className="card"><h3>Recent attempts</h3>{results.length?results.slice(-8).reverse().map(r=><div className="lib-item" key={r.id}><b>{r.kind==='mock'?'Mock test':'Quiz'}: {r.subject}{r.topic?` — ${r.topic}`:''}</b><div className="muted">{new Date(r.at).toLocaleString()} · {r.correct}/{r.total} correct ({pct(r)}%){r.unanswered?` · ${r.unanswered} unanswered`:''}</div></div>):<p className="muted">No attempts yet.</p>}</section></div>}
