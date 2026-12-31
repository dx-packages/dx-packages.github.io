<script setup>
// The header: brand, links, theme, search, GitHub and language. It replaces VitePress's
// VPNavBar (1.6), whose order is fixed; its parts are still VitePress's.
import { useData } from 'vitepress';
import { useSidebar } from 'vitepress/theme-without-fonts';
import VPNavBarAppearance from 'vitepress/dist/client/theme-default/components/VPNavBarAppearance.vue';
import VPNavBarHamburger from 'vitepress/dist/client/theme-default/components/VPNavBarHamburger.vue';
import VPNavBarMenu from 'vitepress/dist/client/theme-default/components/VPNavBarMenu.vue';
import VPNavBarSearch from 'vitepress/dist/client/theme-default/components/VPNavBarSearch.vue';
import VPNavBarTitle from 'vitepress/dist/client/theme-default/components/VPNavBarTitle.vue';
import VPNavBarTranslations from 'vitepress/dist/client/theme-default/components/VPNavBarTranslations.vue';
import { onBeforeUnmount, onMounted, ref, watchPostEffect } from 'vue';
import GitHubMenu from './GitHubMenu.vue';

const props = defineProps({ isScreenOpen: { type: Boolean, required: true } });
defineEmits(['toggle-screen']);

const { hasSidebar } = useSidebar();
const { frontmatter } = useData();

const atTop = ref(true);
const onScroll = () => (atTop.value = window.scrollY <= 0);
onMounted(() => {
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
});
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll));

// Set after mounting: the server doesn't know the size of the screen.
const classes = ref({});
watchPostEffect(() => {
  classes.value = {
    'has-sidebar': hasSidebar.value,
    home: frontmatter.value.layout === 'home',
    top: atTop.value,
    'screen-open': props.isScreenOpen,
  };
});
</script>

<template>
  <div class="VPNavBar" :class="classes">
    <div class="wrapper">
      <div class="container">
        <div class="title">
          <VPNavBarTitle>
            <template #nav-bar-title-before><slot name="nav-bar-title-before" /></template>
            <template #nav-bar-title-after><slot name="nav-bar-title-after" /></template>
          </VPNavBarTitle>
        </div>

        <div class="content">
          <div class="content-body">
            <slot name="nav-bar-content-before" />
            <VPNavBarMenu class="menu" />
            <VPNavBarAppearance class="appearance" />
            <VPNavBarSearch class="search" />
            <GitHubMenu class="github" />
            <VPNavBarTranslations class="translations" />
            <slot name="nav-bar-content-after" />
            <VPNavBarHamburger class="hamburger" :active="isScreenOpen" @click="$emit('toggle-screen')" />
          </div>
        </div>
      </div>
    </div>

    <div class="divider">
      <div class="divider-line" />
    </div>
  </div>
</template>

<style scoped>
.VPNavBar {
  position: relative;
  height: var(--vp-nav-height);
  pointer-events: none;
  white-space: nowrap;
  transition: background-color 0.25s;
}

.VPNavBar.screen-open {
  transition: none;
  background-color: var(--vp-nav-bg-color);
  border-bottom: 1px solid var(--vp-c-divider);
}

.VPNavBar:not(.home) {
  background-color: var(--vp-nav-bg-color);
}

.wrapper {
  padding: 0 8px 0 24px;
}

.container {
  display: flex;
  justify-content: space-between;
  margin: 0 auto;
  max-width: calc(var(--vp-layout-max-width) - 64px);
  height: var(--vp-nav-height);
  pointer-events: none;
}

.container > .title,
.container > .content {
  pointer-events: none;
}

.container :deep(*) {
  pointer-events: auto;
}

.title {
  flex-shrink: 0;
  height: calc(var(--vp-nav-height) - 1px);
  transition: background-color 0.5s;
}

.content {
  flex-grow: 1;
}

.content-body {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  column-gap: 8px;
  height: var(--vp-nav-height);
  transition: background-color 0.5s;
}

.divider {
  width: 100%;
  height: 1px;
}

.divider-line {
  width: 100%;
  height: 1px;
  transition: background-color 0.5s;
}

.VPNavBar:not(.home) .divider-line {
  background-color: var(--vp-c-gutter);
}

.content-body .github {
  display: none;
}

/* From here on everything is in the bar; on smaller screens, in the menu of the hamburger. */
@media (min-width: 768px) {
  .wrapper {
    padding: 0 32px;
  }

  .content-body .menu {
    margin-right: auto;
    margin-left: 20px;
  }

  .content-body .appearance,
  .content-body .github,
  .content-body .translations {
    display: flex;
    align-items: center;
  }

  .content-body .search {
    flex-grow: 0;
    padding-left: 0;
  }

  .content-body .github {
    margin-left: -4px;
  }

  .content-body .translations {
    margin-right: -12px;
    margin-left: -8px;
  }
}

/* Where the name doesn't fit, the mark alone; screen readers still get the name. */
@media (min-width: 768px) and (max-width: 959px) {
  .title :deep(.title > span) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
}

/* Where the search box doesn't fit, its icon alone. */
@media (min-width: 768px) and (max-width: 1119px) {
  .search :deep(.DocSearch-Button) {
    justify-content: center;
    padding: 0;
    width: 40px;
  }

  .search :deep(.DocSearch-Search-Icon) {
    margin-right: 0;
  }

  .search :deep(.DocSearch-Button-Placeholder),
  .search :deep(.DocSearch-Button-Keys) {
    display: none;
  }
}

@media (min-width: 960px) {
  .VPNavBar:not(.home) {
    background-color: transparent;
  }

  .VPNavBar:not(.has-sidebar):not(.home.top) {
    background-color: var(--vp-nav-bg-color);
  }

  .VPNavBar.has-sidebar .wrapper {
    padding: 0;
  }

  .VPNavBar.has-sidebar .container {
    max-width: 100%;
  }

  .VPNavBar.has-sidebar .title {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 2;
    padding: 0 32px;
    width: var(--vp-sidebar-width);
    height: var(--vp-nav-height);
    background-color: transparent;
  }

  .VPNavBar.has-sidebar .content {
    position: relative;
    z-index: 1;
    padding-right: 32px;
    padding-left: var(--vp-sidebar-width);
  }

  .VPNavBar:not(.home.top) .content-body {
    position: relative;
    background-color: var(--vp-nav-bg-color);
  }

  .VPNavBar:not(.has-sidebar):not(.home.top) .content-body {
    background-color: transparent;
  }

  .VPNavBar.has-sidebar .divider {
    padding-left: var(--vp-sidebar-width);
  }

  .VPNavBar:not(.home.top) .divider-line {
    background-color: var(--vp-c-gutter);
  }

  .VPNavBar:not(.has-sidebar):not(.home.top) .divider {
    background-color: var(--vp-c-gutter);
  }
}

@media (min-width: 1440px) {
  .VPNavBar.has-sidebar .title {
    padding-left: max(32px, calc((100% - (var(--vp-layout-max-width) - 64px)) / 2));
    width: calc((100% - (var(--vp-layout-max-width) - 64px)) / 2 + var(--vp-sidebar-width) - 32px);
  }

  .VPNavBar.has-sidebar .content {
    padding-right: calc((100vw - var(--vp-layout-max-width)) / 2 + 32px);
    padding-left: calc((100vw - var(--vp-layout-max-width)) / 2 + var(--vp-sidebar-width));
  }

  .VPNavBar.has-sidebar .divider {
    padding-left: calc((100vw - var(--vp-layout-max-width)) / 2 + var(--vp-sidebar-width));
  }
}
</style>
