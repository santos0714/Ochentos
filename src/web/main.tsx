import { createRoot } from 'react-dom/client';
import './site.css';
import { App } from './App';

// Sin StrictMode: las escenas (WebGL, GSAP, Lenis) se montan una sola vez.
createRoot(document.getElementById('root')!).render(<App />);
