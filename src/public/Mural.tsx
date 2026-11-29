import { forwardRef } from 'react';
import quesos from '../assets/menu/ilustraciones/quesos-salami.webp';
import pizza from '../assets/menu/ilustraciones/pizza.webp';

/**
 * Fondo de la entrada y la portada del menú, como la portada de la carta impresa:
 * cartón (textura entregada por el restaurante), el mural de los monitos en café tenue
 * y dos ilustraciones de la carta en las esquinas. Todo es decorativo.
 */
export const MuralBackdrop = forwardRef<HTMLDivElement>(function MuralBackdrop(_, ref) {
  return (
    <div className="mural" aria-hidden="true">
      <div className="mural__move" ref={ref}>
        <div className="mural__paper" />
        <div className="mural__lines" />
      </div>
      <img className="mural__ilu mural__ilu--tr" src={quesos} alt="" />
      <img className="mural__ilu mural__ilu--bl" src={pizza} alt="" />
    </div>
  );
});
