/**
 * Solo para la vista previa publicada (un único archivo HTML, modo demostración):
 * el menú con el menu.xlsx incrustado y las ilustraciones de ejemplo.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/tokens.css';
import '../styles/menu.css';
import { MenuApp } from '../public/MenuApp';
import { setDemoPhotos, setEmbeddedMenu } from '../data/source';
import { DEMO_PHOTOS } from './demo-photos';
// En la vista previa de un solo archivo, el menu.xlsx viaja incrustado.
import menuXlsx from '../../public/menu.xlsx?inline';

setDemoPhotos(DEMO_PHOTOS);
setEmbeddedMenu(() => {
  const b64 = menuXlsx.slice(menuXlsx.indexOf(',') + 1);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
});

createRoot(document.getElementById('root')!).render(<StrictMode><MenuApp /></StrictMode>);
