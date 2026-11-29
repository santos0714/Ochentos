/**
 * Páginas legales de la página web: Aviso de privacidad y Términos de uso.
 * BORRADOR: revisar con un abogado antes de publicar. Los datos que faltan salen como
 * «Pendiente» (ver src/config/legal.ts y docs/PENDIENTES.md).
 */
import { useEffect } from 'react';
import { BRAND } from '../config/brand';
import { BRANCHES } from '../config/branches';
import { LEGAL } from '../config/legal';
import { Dato, InstagramButton, LEGAL_LINKS, Pendiente, SiteFooter, WhatsAppButton } from './Shared';

export type LegalPage = 'privacidad' | 'terminos';

const SA = BRANCHES['san-antonio'];
const CH = BRANCHES.centro;

export function LegalApp({ page }: { page: LegalPage }) {
  useEffect(() => {
    document.title = `${page === 'privacidad' ? 'Aviso de privacidad' : 'Términos de uso'} · ${BRAND.name}`;
  }, [page]);

  return (
    <>
      <a href="#contenido" className="skip">Saltar al contenido</a>
      <header className="nav solid past">
        <nav className="nav-links nav-links-always" aria-label="Secciones">
          <a href={LEGAL_LINKS.inicio}>← Inicio</a>
          <a href={LEGAL_LINKS.privacidad} aria-current={page === 'privacidad' ? 'page' : undefined}>Privacidad</a>
          <a href={LEGAL_LINKS.terminos} aria-current={page === 'terminos' ? 'page' : undefined}>Términos</a>
        </nav>
        <a href={`${LEGAL_LINKS.inicio}#sucursales`} className="btn btn-accent btn-sm">Ver el menú</a>
      </header>

      <main id="contenido" className="legal monitos">
        <div className="wrap legal-wrap">
          {page === 'privacidad' ? <Privacidad /> : <Terminos />}
        </div>
      </main>

      <SiteFooter />
      <WhatsAppButton />
      <InstagramButton />
    </>
  );
}

function Encabezado({ titulo }: { titulo: string }) {
  return (
    <>
      <h1 className="ribbon ribbon-lg"><span>{titulo}</span></h1>
      <p className="legal-fecha">Última actualización: {LEGAL.actualizado}</p>
    </>
  );
}

/* ── Aviso de privacidad (integral) ── */
function Privacidad() {
  const contacto = <Dato value={LEGAL.contactoPrivacidad} falta="correo o teléfono para solicitudes de privacidad" />;
  return (
    <article className="legal-doc">
      <Encabezado titulo="Aviso de privacidad" />
      <p className="legal-lead">
        En {BRAND.name} cuidamos los datos personales que nos compartes. Este aviso explica qué datos
        recabamos, para qué los usamos y cómo puedes ejercer tus derechos, conforme a la Ley Federal de
        Protección de Datos Personales en Posesión de los Particulares.
      </p>

      <h2>1. Quién es responsable de tus datos</h2>
      <p>
        El responsable del tratamiento de tus datos personales es{' '}
        <Dato value={LEGAL.responsable} falta="nombre o razón social del responsable" />, que opera
        el restaurante {BRAND.name} en sus sucursales {SA.nombre} y {CH.nombre}, con domicilio en{' '}
        <Dato value={LEGAL.domicilio} falta="domicilio para oír y recibir notificaciones" />.
      </p>

      <h2>2. Qué datos recabamos</h2>
      <p>
        Esta página web no tiene formularios ni pide que te registres. Solo recabamos datos cuando tú nos
        contactas por teléfono, WhatsApp, redes sociales o en el restaurante, por ejemplo para una
        reservación o para resolver una duda:
      </p>
      <ul>
        <li>Nombre.</li>
        <li>Número de teléfono o usuario de la red social desde la que nos escribes.</li>
        <li>La información que tú decidas compartir en tu mensaje (por ejemplo, fecha y número de personas de una reservación).</li>
        {LEGAL.emiteFacturas === true && (
          <li>Si solicitas factura: nombre o razón social, RFC, domicilio fiscal, régimen fiscal y correo electrónico.</li>
        )}
      </ul>
      {LEGAL.emiteFacturas === null && (
        <p><Pendiente>confirmar si se emiten facturas (en ese caso se agregan los datos fiscales)</Pendiente></p>
      )}
      <p>No recabamos datos personales sensibles.</p>

      <h2>3. Para qué usamos tus datos</h2>
      <p>Finalidades necesarias para atenderte:</p>
      <ul>
        <li>Responder tus mensajes, dudas y comentarios.</li>
        <li>Gestionar tus reservaciones o solicitudes.</li>
        {LEGAL.emiteFacturas === true && <li>Emitir los comprobantes fiscales que solicites.</li>}
      </ul>
      <p>
        Finalidad adicional, que no es necesaria para atenderte: enviarte información sobre eventos,
        promociones o la cartelera musical, solo si tú lo aceptas. Puedes negarte en cualquier momento
        escribiéndonos a {contacto}, sin que eso afecte el servicio que recibes.
      </p>

      <h2>4. Con quién compartimos tus datos</h2>
      <p>
        No vendemos ni compartimos tus datos personales con terceros, salvo cuando una ley lo exija o lo
        pida una autoridad competente.
      </p>

      <h2>5. Tus derechos (ARCO) y cómo ejercerlos</h2>
      <p>
        Tienes derecho a <strong>acceder</strong> a tus datos, <strong>rectificarlos</strong> si son
        incorrectos, pedir su <strong>cancelación</strong> u <strong>oponerte</strong> a su uso para fines
        específicos. También puedes <strong>revocar</strong> el consentimiento que nos hayas dado.
      </p>
      <p>Para hacerlo, envíanos tu solicitud a {contacto} con:</p>
      <ul>
        <li>Tu nombre y un medio para responderte.</li>
        <li>Una identificación que acredite que eres el titular (o tu representante).</li>
        <li>Qué derecho quieres ejercer y sobre qué datos.</li>
      </ul>
      <p>Te responderemos en los plazos que establece la ley.</p>

      <h2>6. Esta página y tu navegador</h2>
      <p>
        Esta página <strong>no usa cookies de rastreo ni de publicidad</strong>, y no usa herramientas de
        analítica. El menú digital solo guarda en tu navegador el idioma y el tema (claro u oscuro) que
        elijas, para recordarlos en tu próxima visita; esa información no sale de tu dispositivo.
      </p>
      <p>
        Los enlaces a Instagram, Facebook, TikTok, WhatsApp y Google Maps te llevan a servicios de terceros,
        que tienen sus propios avisos de privacidad.
      </p>

      <h2>7. Cambios a este aviso</h2>
      <p>
        Si este aviso cambia, publicaremos la nueva versión en esta misma página, con su fecha de
        actualización.
      </p>

      <h2>8. Si consideras que se vulneraron tus derechos</h2>
      <p>
        Puedes escribirnos a {contacto}. También puedes acudir ante la autoridad competente en materia de
        protección de datos personales.
      </p>
    </article>
  );
}

/* ── Términos de uso del sitio ── */
function Terminos() {
  return (
    <article className="legal-doc">
      <Encabezado titulo="Términos de uso" />
      <p className="legal-lead">
        Al usar esta página y el menú digital de {BRAND.name} aceptas estos términos. Si no estás de
        acuerdo, te pedimos no usar el sitio.
      </p>

      <h2>1. Sobre este sitio</h2>
      <p>
        Esta página es informativa: presenta el restaurante, sus sucursales ({SA.nombre} y {CH.nombre}),
        eventos y el menú digital. No se realizan compras ni pagos en línea desde este sitio.
      </p>

      <h2>2. Menú, precios y disponibilidad</h2>
      <p>
        Los platillos, bebidas y precios del menú digital corresponden a los de cada sucursal. Los precios
        están en pesos mexicanos. Algunos productos pueden agotarse o cambiar por temporada; si tienes
        alguna duda, pregunta a nuestro personal.
      </p>

      <h2>3. Bebidas alcohólicas</h2>
      <p>
        La venta de bebidas alcohólicas es solo para mayores de edad; podemos pedirte una identificación
        oficial. Te invitamos a consumir con moderación: evita el exceso.
      </p>

      <h2>4. Propiedad intelectual</h2>
      <p>
        El nombre, el logotipo, las fotografías, los textos y el diseño de este sitio pertenecen a{' '}
        {BRAND.name} o a sus respectivos titulares, y no pueden copiarse ni usarse con fines comerciales
        sin autorización. Las marcas de terceros que aparecen (por ejemplo, Restaurant Guru, Instagram o
        WhatsApp) pertenecen a sus dueños.
      </p>

      <h2>5. Enlaces a otros sitios</h2>
      <p>
        El sitio incluye enlaces a redes sociales, WhatsApp y Google Maps. No somos responsables del
        contenido ni de las políticas de esos servicios.
      </p>

      <h2>6. Uso del sitio</h2>
      <p>
        Procuramos que el sitio esté disponible y actualizado, pero puede haber interrupciones o errores
        involuntarios. Te pedimos usarlo de buena fe y no intentar dañarlo ni alterar su funcionamiento.
      </p>

      <h2>7. Privacidad</h2>
      <p>
        El uso de tus datos personales se rige por nuestro{' '}
        <a href={LEGAL_LINKS.privacidad}>Aviso de privacidad</a>.
      </p>

      <h2>8. Cambios a estos términos</h2>
      <p>Podemos actualizar estos términos; la versión vigente es la que aparece en esta página.</p>

      <h2>9. Leyes aplicables</h2>
      <p>
        Estos términos se rigen por las leyes de los Estados Unidos Mexicanos. Cualquier controversia se
        resolverá ante los tribunales competentes de {LEGAL.jurisdiccion}.
      </p>

      <h2>10. Contacto</h2>
      <p>
        Para cualquier duda sobre estos términos, escríbenos por WhatsApp
        {SA.phone && <> o llámanos al {SA.phone}</>}
        {LEGAL.contactoPrivacidad && <>, o escribe a {LEGAL.contactoPrivacidad}</>}.
      </p>
    </article>
  );
}
