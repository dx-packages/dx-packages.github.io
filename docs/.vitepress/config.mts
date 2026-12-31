import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitepress';
import { codeThemes } from './config/code-themes.mts';
import { en, es, searchTranslations } from './config/locales.mts';
import { withoutRegionMarkers } from './theme/lib/regions.js';

// Where the site is served from, e.g. SITE_BASE=/docs/ to publish it in a folder of another site.
const base = process.env.SITE_BASE || '/';
const SITE = 'https://dx-packages.github.io';

// Examples import the packages by name; they resolve to the copies in vendor/.
const vendor = (name: string) => fileURLToPath(new URL(`../../vendor/${name}/index.js`, import.meta.url));
const component = (name: string) => fileURLToPath(new URL(`./theme/components/${name}.vue`, import.meta.url));
const PACKAGES = ['dx-object-js', 'dx-save-js', 'dx-data-js', 'dx-central-js', 'dx-bind-js'];

export default defineConfig({
  title: 'DX Packages',
  description: en.description,
  base,
  cleanUrls: true,
  sitemap: { hostname: SITE },
  srcExclude: ['snippets/**'],

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }],
    ['link', { rel: 'apple-touch-icon', href: `${base}apple-touch-icon.png` }],
    ['meta', { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#161614', media: '(prefers-color-scheme: dark)' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'DX Packages' }],
    ['meta', { property: 'og:image', content: `${SITE}/social-card.png` }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
  ],

  // What search engines and chats show of each page, and where its translation is.
  transformHead({ pageData, title, description }) {
    if (pageData.isNotFound) return [];
    const path = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');
    const english = path.replace(/^es\//, '');
    return [
      ['link', { rel: 'canonical', href: `${SITE}/${path}` }],
      ['link', { rel: 'alternate', hreflang: 'en', href: `${SITE}/${english}` }],
      ['link', { rel: 'alternate', hreflang: 'es', href: `${SITE}/es/${english}` }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: `${SITE}/${path}` }],
    ];
  },

  locales: { root: en, es },

  markdown: {
    theme: codeThemes,
    codeCopyButtonTitle: 'Copy code',
    config(md) {
      // VitePress drops `// #region` lines when one region is imported, but not
      // when a whole example is. This does it for whole files.
      const fence = md.renderer.rules.fence!;
      md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx] as (typeof tokens)[number] & { src?: [string, string?] };
        const [file, region] = token.src ?? [];
        if (file && !region && existsSync(file)) {
          env.includes?.push(file);
          token.content = withoutRegionMarkers(readFileSync(file, 'utf8'));
          delete token.src;
        }
        return fence(tokens, idx, options, env, self);
      };
    },
  },

  themeConfig: {
    search: {
      provider: 'local',
      options: {
        locales: searchTranslations,
        // Typos are forgiven only in long words: otherwise "vue" also finds "que" and "fue".
        miniSearch: { searchOptions: { fuzzy: (term) => (term.length > 4 ? 0.2 : false) } },
      },
    },
  },

  vite: {
    resolve: {
      alias: [
        ...PACKAGES.map((name) => ({ find: new RegExp(`^${name}$`), replacement: vendor(name) })),
        // Parts of the default theme replaced by ours.
        { find: /^.*\/VPNavBar\.vue$/, replacement: component('NavBar') },
        { find: /^.*\/VPSwitchAppearance\.vue$/, replacement: component('ThemeSwitch') },
      ],
    },
    worker: { format: 'es' },
  },
});
