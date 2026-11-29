import { createRoot } from 'react-dom/client';
import './site.css';
import { LegalApp, type LegalPage } from './Legal';

// Cada HTML declara su página: <div id="root" data-page="privacidad | terminos">
const root = document.getElementById('root')!;
const page = (root.dataset.page === 'terminos' ? 'terminos' : 'privacidad') as LegalPage;
createRoot(root).render(<LegalApp page={page} />);
