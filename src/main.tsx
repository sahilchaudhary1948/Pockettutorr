import {StrictMode} from 'react';import {createRoot} from 'react-dom/client';import {HashRouter} from 'react-router-dom';
import App from './App';import {AppProvider} from './context/AppContext';import ErrorBoundary from './components/ErrorBoundary';import './styles.css';
createRoot(document.getElementById('root')!).render(<StrictMode><ErrorBoundary><AppProvider><HashRouter><App/></HashRouter></AppProvider></ErrorBoundary></StrictMode>);
