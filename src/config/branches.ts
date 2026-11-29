/**
 * Las dos sucursales. Cada una tiene su propio enlace (para QR y stickers NFC)
 * y su propio menú, administrados desde el mismo menu.xlsx (columna «sucursal»).
 *
 *   /san-antonio/        → menú de San Antonio de las Minas
 *   /centro-historico/   → menú de Centro Histórico
 *
 * Datos de contacto: solo se muestran los que están confirmados. Los de Centro
 * Histórico se completan aquí cuando el restaurante los proporcione.
 */
import { SUCURSALES, type SucursalId } from '../lib/types';
import { HERO_PHOTO, HERO_PHOTO_CENTRO, type BrandPhoto } from './photos';
import logoSanAntonio from '../assets/logo-san-antonio.webp';
import logoCentro from '../assets/logo-centro.webp';

export interface Branch {
  id: SucursalId;
  /** Carpeta de su enlace propio. */
  path: string;
  nombre: string;
  /** Línea bajo el logotipo y en el título de la pestaña. */
  subtitle: string;
  /** Texto de presentación en la portada del menú. */
  intro: string;
  intro_en: string;
  /** El logotipo completo dice «San Antonio de las Minas»; las demás usan solo «Ochentos Pizza». */
  fullLogo: boolean;
  /** Logotipo naranja de la sucursal (entrada y portada del menú, sobre el cartón). */
  logo: string;
  /** Foto de portada del menú. */
  hero: BrandPhoto;
  maps: string | null;
  phone: string | null;
  phoneHref: string | null;
}

export const BRANCHES: Record<SucursalId, Branch> = {
  'san-antonio': {
    id: 'san-antonio',
    path: 'san-antonio',
    nombre: SUCURSALES['san-antonio'],
    subtitle: 'Pizzería rústica · San Antonio de las Minas',
    // Portada del menú PDF (octubre 2026)
    intro:
      'Somos un destino que se encuentra acunado entre los cerros de San Antonio de las Minas, ofreciendo deliciosas y originales pizzas, pastas, ensaladas y bebidas. Enfocados en la sustentabilidad y la responsabilidad social, brindamos un ambiente rústico familiar, con buena música.',
    intro_en:
      'Nestled in the hills of San Antonio de las Minas, we offer delicious, original pizzas, pastas, salads and drinks. Focused on sustainability and social responsibility, we offer a rustic, family atmosphere with good music.',
    // Ficha de Google Maps proporcionada por el cliente
    fullLogo: true,
    logo: logoSanAntonio,
    hero: HERO_PHOTO,
    maps: 'https://www.google.com/maps/place/El+Taste+Ochentos/@31.8421601,-116.601723,15z',
    phone: '646 163 1798',
    phoneHref: 'tel:+526461631798',
  },
  centro: {
    id: 'centro',
    path: 'centro-historico',
    nombre: SUCURSALES.centro,
    subtitle: 'Pizzería rústica · Centro Histórico',
    // Misma presentación de la portada del menú, sin la referencia a San Antonio.
    intro:
      'Deliciosas y originales pizzas, pastas, ensaladas y bebidas. Enfocados en la sustentabilidad y la responsabilidad social, brindamos un ambiente rústico familiar, con buena música.',
    intro_en:
      'Delicious, original pizzas, pastas, salads and drinks. Focused on sustainability and social responsibility, we offer a rustic, family atmosphere with good music.',
    fullLogo: false,
    // Logotipo entregado por el restaurante: «Centro Histórico * San Antonio de las Minas · Pizzería Rústica»
    logo: logoCentro,
    hero: HERO_PHOTO_CENTRO,
    maps: null, // pendiente: ubicación de Centro Histórico
    phone: null, // pendiente: confirmar teléfono de Centro Histórico
    phoneHref: null,
  },
};

export const DEFAULT_BRANCH: SucursalId = 'san-antonio';

/** Sucursal de la página actual: la declara el HTML de cada carpeta (data-sucursal). */
export function currentBranch(): Branch {
  const id = (typeof document !== 'undefined' && document.getElementById('root')?.dataset.sucursal) || DEFAULT_BRANCH;
  return BRANCHES[(id in BRANCHES ? id : DEFAULT_BRANCH) as SucursalId];
}
