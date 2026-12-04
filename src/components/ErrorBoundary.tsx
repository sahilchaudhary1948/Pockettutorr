import {Component,type ReactNode} from 'react';
export default class ErrorBoundary extends Component<{children:ReactNode},{err:boolean}>{
state={err:false};
static getDerivedStateFromError(){return {err:true}}
render(){return this.state.err?<div className="card center"><h2>Something went wrong</h2><button className="btn" onClick={()=>location.reload()}>Reload</button></div>:this.props.children}}
