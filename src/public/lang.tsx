import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { LANGS, STRINGS, type Strings } from '../lib/i18n';
import type { Lang } from '../lib/types';

const KEY = 'ochentos-idioma';

function initial(): Lang {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'es' || v === 'en') return v;
  } catch { /* sin almacenamiento: español */ }
  return 'es';
}

const Ctx = createContext<{ lang: Lang; t: Strings; setLang(l: Lang): void }>({
  lang: 'es', t: STRINGS.es, setLang: () => undefined,
});

/** Idioma del menú. Se recuerda en el teléfono y se sincroniza entre los selectores. */
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>(initial);
  useEffect(() => { document.documentElement.lang = LANGS[lang].htmlLang; }, [lang]);
  const setLang = useCallback((l: Lang) => {
    set(l);
    try { localStorage.setItem(KEY, l); } catch { /* ignorar */ }
  }, []);
  return <Ctx.Provider value={{ lang, t: STRINGS[lang], setLang }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);

/** Selector ES · EN, con el mismo estilo que el de Claro · Oscuro. */
export function LangToggle({ variant = 'plain' }: { variant?: 'plain' | 'photo' | 'compact' }) {
  const { lang, t, setLang } = useLang();
  return (
    <div className={`theme lang theme--${variant}`} role="group" aria-label={t.language}>
      <span className="theme__thumb" data-pos={lang === 'en' ? 'dark' : 'light'} aria-hidden="true" />
      {(Object.keys(LANGS) as Lang[]).map((l) => (
        <button key={l} type="button" className="theme__opt" lang={LANGS[l].htmlLang}
          aria-pressed={lang === l} aria-label={LANGS[l].name} onClick={() => setLang(l)}>
          <span>{LANGS[l].label}</span>
        </button>
      ))}
    </div>
  );
}
