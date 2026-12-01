/**
 * Piezas compartidas por el inicio y las páginas legales: pie de página, botón de WhatsApp
 * y el aviso visible de dato pendiente.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { O } from './assets';
import { BRAND } from '../config/brand';
import { BRANCHES } from '../config/branches';
import { LEGAL, LEYENDAS_ALCOHOL } from '../config/legal';

const BASE = import.meta.env.BASE_URL;
const SA = BRANCHES['san-antonio'];
const CH = BRANCHES.centro;
export const menuHref = (path: string) => `${BASE}${path}/`;
export const LEGAL_LINKS = {
  privacidad: `${BASE}aviso-de-privacidad/`,
  terminos: `${BASE}terminos/`,
  inicio: BASE,
};

/** Dato que falta: se muestra a la vista (nunca se inventa). */
export function Pendiente({ children }: { children: ReactNode }) {
  return <mark className="pendiente">Pendiente: {children}</mark>;
}

/** Valor legal o, si falta, su aviso de pendiente. */
export function Dato({ value, falta }: { value: string | null; falta: string }) {
  return value ? <>{value}</> : <Pendiente>{falta}</Pendiente>;
}

/**
 * Botones fijos de Instagram y WhatsApp: pequeños, de un solo color y uno sobre otro,
 * abajo a la derecha. En el inicio aparecen hasta después de la portada (`afterHero`).
 * Instagram pregunta qué cuenta abrir: San Antonio de las Minas o Centro Histórico.
 */
export function FloatingButtons({ afterHero = false }: { afterHero?: boolean }) {
  const [shown, setShown] = useState(!afterHero);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!afterHero) return;
    const on = () => setShown(scrollY > innerHeight * 0.85);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, [afterHero]);
  useEffect(() => { if (!shown) setOpen(false); }, [shown]);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('pointerdown', out);
    addEventListener('keydown', esc);
    return () => { removeEventListener('pointerdown', out); removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className={`floats${shown ? ' is-shown' : ''}`} ref={box} aria-hidden={!shown || undefined}>
      {open && (
        <div className="ig-menu" id="ig-menu" role="group" aria-label="Elige la cuenta de Instagram">
          <p>Instagram de:</p>
          <a href={BRAND.instagram} target="_blank" rel="noopener noreferrer">San Antonio de las Minas</a>
          <a href={BRAND.instagramCentro} target="_blank" rel="noopener noreferrer">Centro Histórico</a>
          <button type="button" onClick={() => setOpen(false)}>Cerrar</button>
        </div>
      )}
      <button type="button" className="float-btn" aria-expanded={open} aria-controls="ig-menu" tabIndex={shown ? 0 : -1}
        aria-label="Ver Instagram de Ochentos Pizza" title="Síguenos en Instagram" onClick={() => setOpen((v) => !v)}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      </button>
      <a className="float-btn" tabIndex={shown ? 0 : -1}
        href={`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(BRAND.whatsappMensaje)}`}
        target="_blank" rel="noopener noreferrer"
        aria-label="Escribir a Ochentos Pizza por WhatsApp" title="Escríbenos por WhatsApp">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
          <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>
      </a>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer monitos tear tear-olivo" data-tone="olive">
      <div className="wrap">
        <div className="footer-top">
          <img className="footer-logo" src={O.logo} alt={BRAND.name} width={1161} height={125} loading="lazy" />
          <p className="footer-tag">{BRAND.tagline}</p>
        </div>
        <div className="footer-cols">
          <div>
            <h3>Menús</h3>
            <ul>
              <li><a href={menuHref(SA.path)}>Menú {SA.nombre}</a></li>
              <li><a href={menuHref(CH.path)}>Menú {CH.nombre}</a></li>
            </ul>
          </div>
          <div>
            <h3>{SA.nombre}</h3>
            <ul>
              {SA.phoneHref && <li><a href={SA.phoneHref}>Tel. {SA.phone}</a></li>}
              {SA.maps && <li><a href={SA.maps} target="_blank" rel="noopener noreferrer">Ver en Google Maps</a></li>}
            </ul>
          </div>
          <div>
            <h3>{CH.nombre}</h3>
            <ul>
              {CH.direccion && <li>{CH.direccion}</li>}
              {CH.phoneHref && <li><a href={CH.phoneHref}>Tel. {CH.phone}</a></li>}
              {CH.maps && <li><a href={CH.maps} target="_blank" rel="noopener noreferrer">Ver en Google Maps</a></li>}
            </ul>
          </div>
          <div>
            <h3>Síguenos</h3>
            <ul>
              <li><a href={BRAND.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
              <li><a href={BRAND.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></li>
              <li><a href={BRAND.tiktok} target="_blank" rel="noopener noreferrer">TikTok</a></li>
            </ul>
          </div>
        </div>

        {/* Leyendas de bebidas alcohólicas: la página y el menú anuncian cerveza y cocteles */}
        <p className="footer-alcohol">{LEYENDAS_ALCOHOL.join(' · ')}</p>

        <div className="footer-legal">
          <span>
            © {new Date().getFullYear()} {BRAND.name}
            {LEGAL.responsable && <> · {LEGAL.responsable}</>}
          </span>
          <nav className="footer-legal-links" aria-label="Información legal">
            <a href={LEGAL_LINKS.privacidad}>Aviso de privacidad</a>
            <a href={LEGAL_LINKS.terminos}>Términos de uso</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
