// The documentation tree, once for both languages. Each entry is [slug, English, Spanish].
import type { DefaultTheme } from 'vitepress';

type Page = [slug: string, en: string, es: string];
type Group = { en: string; es: string; pages: Page[] };

const INTRO = { en: 'Introduction', es: 'Introducción' };
const GUIDE = { en: 'Guide', es: 'Guía' };
const REFERENCE = { en: 'Reference', es: 'Referencia' };

const OVERVIEW: Page = ['', 'Overview', 'Visión general'];
const API: Page = ['api', 'API reference', 'Referencia de la API'];
const TROUBLESHOOTING: Page = ['troubleshooting', 'Troubleshooting', 'Solución de problemas'];
const CHANGELOG: Page = ['changelog', 'Changelog', 'Historial de cambios'];
const RECIPES: Page = ['recipes', 'Recipes', 'Recetas'];
const TYPESCRIPT: Page = ['typescript', 'TypeScript', 'TypeScript'];

export const SECTIONS: Record<string, { title: { en: string; es: string }; groups: Group[] }> = {
  guide: {
    title: { en: 'Guide', es: 'Guía' },
    groups: [
      {
        ...INTRO,
        pages: [
          ['introduction', 'Why DX Packages', 'Por qué DX Packages'],
          ['choosing', 'Which library do I need?', '¿Qué librería necesito?'],
          ['installation', 'Installation and compatibility', 'Instalación y compatibilidad'],
        ],
      },
      {
        en: 'Tutorials',
        es: 'Tutoriales',
        pages: [['full-app', 'A task screen, end to end', 'Una pantalla de tareas, de principio a fin']],
      },
    ],
  },
  object: {
    title: { en: 'DX Object', es: 'DX Object' },
    groups: [
      { ...INTRO, pages: [OVERVIEW, ['getting-started', 'Getting started', 'Primeros pasos']] },
      {
        ...GUIDE,
        pages: [
          ['auto-vivification', 'Auto-vivification and ghosts', 'Autocreación y fantasmas'],
          ['observing', 'Observing changes', 'Observar cambios'],
          RECIPES,
          ['security', 'Safety and limits', 'Seguridad y límites'],
        ],
      },
      { ...REFERENCE, pages: [API, TYPESCRIPT, TROUBLESHOOTING, CHANGELOG] },
    ],
  },
  save: {
    title: { en: 'DX Save', es: 'DX Save' },
    groups: [
      { ...INTRO, pages: [OVERVIEW, ['getting-started', 'Getting started', 'Primeros pasos']] },
      {
        ...GUIDE,
        pages: [
          ['forms', 'Auto-saving forms', 'Formularios con autoguardado'],
          ['entities', 'Watching your records', 'Vigilar tus registros'],
          ['targets', 'Persistence targets', 'Destinos de guardado'],
          ['files', 'Files and images', 'Archivos e imágenes'],
          ['rollback', 'Errors and rollback', 'Errores y reversión'],
          ['frameworks', 'Vue, React and more', 'Vue, React y más'],
        ],
      },
      { ...REFERENCE, pages: [API, TROUBLESHOOTING, CHANGELOG] },
    ],
  },
  data: {
    title: { en: 'DX Data', es: 'DX Data' },
    groups: [
      { ...INTRO, pages: [OVERVIEW] },
      {
        ...GUIDE,
        pages: [
          ['datax', 'DATAX store', 'El almacén DATAX'],
          ['adapters', 'Framework adapters', 'Adaptadores de framework'],
          ['data', 'DATA properties', 'Propiedades DATA'],
          RECIPES,
        ],
      },
      { ...REFERENCE, pages: [API, TROUBLESHOOTING, CHANGELOG] },
    ],
  },
  central: {
    title: { en: 'DX Central', es: 'DX Central' },
    groups: [
      { ...INTRO, pages: [OVERVIEW] },
      {
        ...GUIDE,
        pages: [
          ['settings', '$Settings and $Config', '$Settings y $Config'],
          ['registry', '$Register and $Central', '$Register y $Central'],
          RECIPES,
        ],
      },
      {
        ...REFERENCE,
        pages: [API, TYPESCRIPT, ['errors', 'Error messages', 'Mensajes de error'], CHANGELOG],
      },
    ],
  },
  bind: {
    title: { en: 'DX Bind', es: 'DX Bind' },
    groups: [
      { ...INTRO, pages: [OVERVIEW] },
      {
        ...GUIDE,
        pages: [
          ['registry', 'The registry', 'El registro'],
          ['pipeline', 'The binding pipeline', 'La cadena de enlace'],
          RECIPES,
        ],
      },
      { ...REFERENCE, pages: [API, TROUBLESHOOTING, CHANGELOG] },
    ],
  },
};

export function sidebarFor(locale: 'en' | 'es'): DefaultTheme.SidebarMulti {
  const prefix = locale === 'es' ? '/es' : '';
  return Object.fromEntries(
    Object.entries(SECTIONS).map(([section, { groups }]) => [
      `${prefix}/${section}/`,
      groups.map((group) => ({
        text: group[locale],
        items: group.pages.map(([slug, en, es]) => ({
          text: locale === 'es' ? es : en,
          link: `${prefix}/${section}/${slug}`,
        })),
      })),
    ]),
  );
}
