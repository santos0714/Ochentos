/* Fotos reales de Ochentos: ochentos.com (terraza, mesa con pizzas), el cliente (Centro) e Instagram (platillos) */
import terraza900 from '../assets/terraza-900.webp';
import terraza1600 from '../assets/terraza-1600.webp';
import pizzas700 from '../assets/pizzas-700.webp';
import pizzas1200 from '../assets/pizzas-1200.webp';
import centro765 from '../assets/centro-765.webp';
// Foto de Restaurant Guru (1-dic-2026): la pizza Tres Quesos en alta resolución que entregó el restaurante
// (antes era la de ochentos.com, que se veía de baja calidad a pantalla completa)
import guru900 from '../assets/pizza-guru-900.jpg';
import guru1600 from '../assets/pizza-guru-1600.jpg';
import logo from '../assets/logo-wordmark.png';
import logoBlanco from '../assets/logo-blanco.png';
// Logotipo con las dos sucursales (Centro Histórico y San Antonio de las Minas), en blanco: la web es de ambas
import logoAmbas from '../assets/logo-ambas-blanco.webp';
import pizzaQueso from '../assets/instagram/pizza-queso.jpg';
import pizzaSalami from '../assets/instagram/pizza-salami.jpg';
import pastaCamarones from '../assets/instagram/pasta-camarones.jpg';
import ensalada from '../assets/instagram/ensalada.jpg';
import cartelera from '../assets/instagram/cartelera-noviembre.jpg';
// Portadas de videos de Instagram (oct–nov 2026), recortadas a 4:5
import pizzaPestoRebanada from '../assets/instagram/pizza-pesto-rebanada.jpg';
import pizzaPepperoniPesto from '../assets/instagram/pizza-pepperoni-pesto.jpg';
import pizzaTerrazaRebanada from '../assets/instagram/pizza-terraza-rebanada.jpg';
// Fotos del Instagram en alta resolución (2025–2026), recortadas a 4:5 · 720×900
const ig = import.meta.glob('../assets/instagram/{pizza,ensalada,pasta}-*.jpg', { eager: true, import: 'default' }) as Record<string, string>;
const igFoto = (nombre: string) => ig[`../assets/instagram/${nombre}.jpg`];
// Fotos originales que entregó el restaurante (nov 2026), 4:5 · 720×900; el nombre es el platillo del menú
const plat = import.meta.glob('../assets/platillos/*.jpg', { eager: true, import: 'default' }) as Record<string, string>;
const platillo = (nombre: string) => plat[`../assets/platillos/${nombre}.jpg`];
import angelinos from '../assets/menu/angelinos.webp';
import selloGuru from '../assets/menu/sello-restaurant-guru.webp';

export const O = {
  logo,
  logoBlanco,
  logoAmbas,
  terraza: terraza1600,
  terrazaSet: `${terraza900} 900w, ${terraza1600} 1600w`,
  mesa: pizzas1200,
  mesaSet: `${pizzas700} 700w, ${pizzas1200} 1200w`,
  guru: guru1600,
  guruSet: `${guru900} 900w, ${guru1600} 1600w`,
  centro: centro765,
  pizzaQueso,
  pizzaSalami,
  pastaCamarones,
  ensalada,
  cartelera,
  pizzaPestoRebanada,
  pizzaPepperoniPesto,
  pizzaTerrazaRebanada,
  igFoto,
  platillo,
  angelinos,
  selloGuru,
};
