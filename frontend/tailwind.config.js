/**
 * Sistema de diseño UPPSNA — tokens.
 *
 * Las rampas parten de los colores institucionales (marcados con ★). Los pasos
 * intermedios se derivaron para interfaz y visualización; los pasos usados en
 * gráficas se validaron con el verificador de paletas (ver docs/SISTEMA_DE_DISENO.md).
 *
 * Alias de compatibilidad: el código portado de los aplicativos originales usa
 * `guinda-*`, `green-*`, `amber-*` y `gray-*`. Se reasignan a las rampas
 * institucionales para que hereden la identidad sin reescribir sus clases.
 */

const vino = {
  50: '#fbf3f5',
  100: '#f5e3e8',
  200: '#ebc6d0',
  300: '#dca0b1',
  400: '#c87389',
  500: '#b14966',
  600: '#a3294f',
  700: '#9b2247', // ★ Vino
  800: '#7d1a3a',
  900: '#611232', // ★ Vino oscuro
  950: '#420b22',
};

const verde = {
  50: '#f0f7f5',
  100: '#dcede8',
  200: '#b9dbd1',
  300: '#8cc2b3',
  400: '#55a08c',
  500: '#1f8a70',
  600: '#1b7360',
  700: '#1e5b4f', // ★ Verde
  800: '#154a40',
  900: '#0d3b33',
  950: '#002f2a', // ★ Verde oscuro
};

const ocre = {
  50: '#fbf8ef',
  100: '#f6efd9',
  200: '#e6d194', // ★ Beige
  300: '#d9bb6e',
  400: '#c9a14a',
  500: '#b8862b',
  600: '#a57f2c', // ★ Ocre
  700: '#84631f',
  800: '#6b501b',
  900: '#574218',
  950: '#33260c',
};

const neutro = {
  50: '#f7f7f8',
  100: '#efeff1',
  200: '#e2e2e5',
  300: '#cbcbcf',
  400: '#98989a', // ★ Gris
  500: '#76767a',
  600: '#5b5c60',
  700: '#45464a',
  800: '#2e3034',
  900: '#161a1d', // ★ Negro
  950: '#0c0e10',
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vino,
        verde,
        ocre,
        tinta: neutro[900],
        // Fondo cálido de la portada (papel), derivado del Beige institucional.
        papel: '#f7f5f0',
        gris: neutro,
        // Alias de compatibilidad con los módulos portados
        // guinda-950 era el color primario de la captura SEAS (#691C32): se asigna al Vino oscuro institucional.
        guinda: { ...vino, 950: vino[900] },
        gray: neutro,
        green: verde,
        amber: ocre,
        // Los avisos informativos en azul de los módulos portados pasan a neutros (sin colores ajenos a la identidad).
        blue: neutro,
      },
      fontFamily: {
        // Una sola familia en toda la plataforma: Noto Sans, la de los tableros originales.
        // display y mono se conservan como alias para no tocar las clases existentes.
        sans: ['"Noto Sans Variable"', '"Noto Sans"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        display: ['"Noto Sans Variable"', '"Noto Sans"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"Noto Sans Variable"', '"Noto Sans"', '"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '0.875rem',
      },
      boxShadow: {
        card: '0 1px 2px rgb(22 26 29 / 0.04), 0 1px 3px rgb(22 26 29 / 0.06)',
        raised: '0 2px 4px rgb(22 26 29 / 0.04), 0 8px 24px -6px rgb(22 26 29 / 0.12)',
        focus: '0 0 0 3px rgb(155 34 71 / 0.25)',
      },
      maxWidth: {
        portal: '76rem',
        tablero: '100rem',
      },
      screens: {
        // Tableros de resultados en una sola pantalla: escritorio con alto suficiente.
        tablero: { raw: '(min-width: 1024px) and (min-height: 600px)' },
        // Misma vista en pantallas bajas (portátiles): se ocultan las notas de lectura.
        'tablero-bajo': { raw: '(min-width: 1024px) and (min-height: 600px) and (max-height: 820px)' },
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.35s ease-out both',
      },
    },
  },
  plugins: [],
};
