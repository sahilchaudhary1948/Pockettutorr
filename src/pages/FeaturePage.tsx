import {Navigate,useParams} from 'react-router-dom';import {FEATURES} from '../data/features';
export default function FeaturePage(){
const {feature}=useParams();const f=FEATURES.find(x=>x.id===feature);
if(!f)return <Navigate to="/app" replace/>;
return <div className="card center"><f.icon size={44}/><h1>{f.title}</h1><p>{f.desc}</p><span className="tag">Placeholder — planned for a future phase</span><p className="muted">This feature is not available yet.</p></div>}
