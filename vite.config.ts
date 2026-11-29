import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Solo se usa process.env (lo pone Vite/Node); se declara aquí para no depender de @types/node.
declare const process: { env: Record<string, string | undefined> };

export default defineConfig(({ mode }) => {
  // Vista previa en un solo HTML (modo demostración), para revisar el diseño sin servidor.
  if (mode === 'single') {
    return {
      plugins: [react(), viteSingleFile()],
      base: './',
      publicDir: false,
      assetsInclude: ['**/*.xlsx'],
      envPrefix: 'NO_ENV_IN_PREVIEW_',
      build: { outDir: 'dist-preview', rollupOptions: { input: 'preview.html' }, assetsInlineLimit: 100_000_000 },
    };
  }
  return {
    // Ruta donde se publica: "/" en un subdominio (menu.ochentos.com) o "/menu-digital/".
    base: process.env.VITE_BASE_PATH || '/',
    plugins: [react()],
    build: {
      rollupOptions: {
        input: {
          // Raíz: página de inicio (desde el 29-nov-2026)
          main: 'index.html',
          // Un enlace propio por sucursal (mismo menu.xlsx, columna «sucursal»)
          'san-antonio': 'san-antonio/index.html',
          'centro-historico': 'centro-historico/index.html',
          // Dirección antigua del inicio: solo redirige a la raíz
          inicio: 'inicio/index.html',
          // Páginas legales de la página web (borrador, revisar con abogado)
          'aviso-de-privacidad': 'aviso-de-privacidad/index.html',
          terminos: 'terminos/index.html',
        },
      },
    },
    test: { environment: 'node' },
  };
});
