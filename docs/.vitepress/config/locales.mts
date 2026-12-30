import type { DefaultTheme, LocaleSpecificConfig } from 'vitepress';
import { LIBRARIES } from '../theme/lib/libraries.js';
import { sidebarFor } from './pages.mts';

type Locale = 'en' | 'es';

function nav(locale: Locale): DefaultTheme.NavItem[] {
  const prefix = locale === 'es' ? '/es' : '';
  const t = (en: string, es: string) => (locale === 'es' ? es : en);
  return [
    { text: t('Guide', 'Guía'), link: `${prefix}/guide/introduction`, activeMatch: `^${prefix}/guide/(?!full-app)` },
    {
      text: t('Libraries', 'Librerías'),
      items: [
        ...LIBRARIES.map((library) => ({
          text: library.name,
          link: `${prefix}/${library.id}/`,
          activeMatch: `^${prefix}/${library.id}/`,
        })),
        { text: t('Which one do I need?', '¿Cuál necesito?'), link: `${prefix}/guide/choosing` },
      ],
    },
    { text: t('Tutorial', 'Tutorial'), link: `${prefix}/guide/full-app`, activeMatch: `^${prefix}/guide/full-app` },
    { text: 'Playground', link: `${prefix}/playground` },
  ];
}

export const en: LocaleSpecificConfig<DefaultTheme.Config> & { label: string; link?: string } = {
  label: 'English',
  lang: 'en-US',
  description:
    'Five small, zero-dependency JavaScript libraries for state, auto-save, configuration and dependency injection. Docs, live examples and playground.',
  themeConfig: {
    nav: nav('en'),
    sidebar: sidebarFor('en'),
    outline: { level: [2, 3], label: 'On this page' },
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026 <a href="https://okzgn.com">OKZGN</a>',
    },
    notFound: {
      title: 'PAGE NOT FOUND',
      quote: "This path doesn't exist, not even as a ghost.",
      linkLabel: 'Go to the home page',
      linkText: 'Back to home',
    },
  },
};

export const es: LocaleSpecificConfig<DefaultTheme.Config> & { label: string; link?: string } = {
  label: 'Español',
  lang: 'es-ES',
  link: '/es/',
  description:
    'Cinco librerías JavaScript pequeñas y sin dependencias para estado, autoguardado, configuración e inyección de dependencias. Documentación, ejemplos en vivo y playground.',
  themeConfig: {
    nav: nav('es'),
    sidebar: sidebarFor('es'),
    outline: { level: [2, 3], label: 'En esta página' },
    docFooter: { prev: 'Anterior', next: 'Siguiente' },
    darkModeSwitchLabel: 'Apariencia',
    lightModeSwitchTitle: 'Cambiar a tema claro',
    darkModeSwitchTitle: 'Cambiar a tema oscuro',
    sidebarMenuLabel: 'Menú',
    returnToTopLabel: 'Volver arriba',
    langMenuLabel: 'Cambiar idioma',
    skipToContentLabel: 'Saltar al contenido',
    notFound: {
      title: 'PÁGINA NO ENCONTRADA',
      quote: 'Esta ruta no existe, ni siquiera como fantasma.',
      linkLabel: 'Ir al inicio',
      linkText: 'Volver al inicio',
    },
    footer: {
      message: 'Publicado bajo la licencia MIT.',
      copyright: 'Copyright © 2026 <a href="https://okzgn.com/es/">OKZGN</a>',
    },
  },
};

export const searchTranslations = {
  es: {
    translations: {
      button: { buttonText: 'Buscar', buttonAriaLabel: 'Buscar' },
      modal: {
        displayDetails: 'Mostrar detalles',
        resetButtonTitle: 'Borrar la búsqueda',
        backButtonTitle: 'Cerrar la búsqueda',
        noResultsText: 'Sin resultados para',
        footer: {
          selectText: 'seleccionar',
          selectKeyAriaLabel: 'intro',
          navigateText: 'navegar',
          navigateUpKeyAriaLabel: 'flecha arriba',
          navigateDownKeyAriaLabel: 'flecha abajo',
          closeText: 'cerrar',
          closeKeyAriaLabel: 'escape',
        },
      },
    },
  },
};
