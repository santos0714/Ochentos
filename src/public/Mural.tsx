import { forwardRef } from 'react';

/**
 * Fondo de la entrada y la portada del menú, como la portada de la carta impresa:
 * cartón (textura entregada por el restaurante) y el mural de los monitos en café tenue.
 * Todo es decorativo. Sin ilustraciones de colores en las esquinas (pedido del cliente, 30-nov-2026).
 */
export const MuralBackdrop = forwardRef<HTMLDivElement>(function MuralBackdrop(_, ref) {
  return (
    <div className="mural" aria-hidden="true">
      <div className="mural__move" ref={ref}>
        <div className="mural__paper" />
        <div className="mural__lines" />
      </div>
    </div>
  );
});
