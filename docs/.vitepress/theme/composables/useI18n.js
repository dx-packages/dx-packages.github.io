import { useData, withBase } from 'vitepress';
import { computed } from 'vue';

/** Component strings per language, plus links that stay inside the current language. */
export function useI18n(dictionary) {
  const { lang } = useData();
  const locale = computed(() => (lang.value.startsWith('es') ? 'es' : 'en'));
  const t = computed(() => dictionary?.[locale.value]);
  const link = (path) => withBase((locale.value === 'es' ? '/es' : '') + path);
  return { t, locale, link };
}
