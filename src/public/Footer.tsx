import logoWhite from '../assets/logo-blanco.png';
import wordmark from '../assets/logo-wordmark.png';
import { BRAND } from '../config/brand';
import type { Branch } from '../config/branches';
import { useLang } from './lang';

const BASE = import.meta.env.BASE_URL;

export function Footer({ branch, others, linkOthers = true }: { branch: Branch; others: Branch[]; linkOthers?: boolean }) {
  const { t } = useLang();
  return (
    <footer className="footer">
      <div className="footer__inner">
        {/* el logotipo lleva a la página web (5-dic-2026) */}
        <a href={BASE} className="footer__home" aria-label={t.homePage}>
          {branch.fullLogo
            ? <img className="footer__logo" src={logoWhite} width={1161} height={229} alt="" loading="lazy" />
            : <img className="footer__logo footer__logo--wordmark" src={wordmark} width={1161} height={125} alt="" loading="lazy" />}
        </a>
        <p className="footer__branch">{branch.nombre}</p>
        {branch.direccion && <p className="footer__address">{branch.direccion}</p>}
        <ul className="footer__links" role="list">
          {branch.maps && <li><a href={branch.maps} target="_blank" rel="noopener">{t.directions}</a></li>}
          {branch.phone && branch.phoneHref && <li><a href={branch.phoneHref}>{branch.phone}</a></li>}
          <li><a href={branch.instagram} target="_blank" rel="noopener">Instagram</a></li>
          <li><a href={BRAND.facebook} target="_blank" rel="noopener">Facebook</a></li>
          {/* La página de inicio vive en la raíz del mismo sitio */}
          <li><a href={BASE}>{t.homePage}</a></li>
        </ul>
        {linkOthers && others.map((b) => (
          <a key={b.id} className="footer__other" href={`${BASE}${b.path}/`}>
            {t.otherMenu(b.nombre)} <span aria-hidden="true">→</span>
          </a>
        ))}
        <p className="footer__note">{t.prices}</p>
        <p className="footer__tag">{BRAND.hashtag}</p>
      </div>
    </footer>
  );
}
