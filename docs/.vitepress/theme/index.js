// The default VitePress theme with the brand, the home page and the live examples.
import DefaultTheme from 'vitepress/theme-without-fonts';
import '@fontsource-variable/schibsted-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './styles/theme.css';
import './styles/components.css';

import BindDemo from './components/demos/BindDemo.vue';
import CentralDemo from './components/demos/CentralDemo.vue';
import DataDemo from './components/demos/DataDemo.vue';
import GhostDemo from './components/demos/GhostDemo.vue';
import AutosaveDemo from './components/demos/AutosaveDemo.vue';
import HomePage from './components/HomePage.vue';
import LibraryHeader from './components/LibraryHeader.vue';
import Playground from './components/Playground.vue';
import RunExample from './components/RunExample.vue';
import Layout from './Layout.vue';

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    const components = {
      AutosaveDemo,
      BindDemo,
      CentralDemo,
      DataDemo,
      GhostDemo,
      HomePage,
      LibraryHeader,
      Playground,
      RunExample,
    };
    for (const [name, component] of Object.entries(components)) app.component(name, component);
  },
};
