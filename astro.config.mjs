import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const group = (label, uk, ...items) => ({ label, translations: { uk }, items });
export default defineConfig({
  site: 'https://ostapyrih.github.io',
  base: '/Arclet-Docs/',
  trailingSlash: 'always',
  integrations: [starlight({
    title: 'Arclet Docs',
    components: { SiteTitle: './src/components/SiteTitle.astro' },
    favicon: '/favicon.svg',
    customCss: ['./src/theme.css'],
    defaultLocale: 'root',
    locales: { root: { label: 'English', lang: 'en' }, uk: { label: 'Українська', lang: 'uk' } },
    social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/ostapyrih/Arclet-Docs' }],
    sidebar: [
      group('Start here', 'Перші кроки', 'start', 'versions'),
      group('CLI', 'CLI', 'cli',
        group('Guides', 'Інструкції', 'cli-install', 'cli-build', 'cli-test', 'cli-ship'),
        group('Command reference', 'Довідник команд', 'cli-ref-sdk', 'cli-ref-project',
          'cli-ref-sim', 'cli-ref-run', 'cli-ref-console', 'cli-ref-online', 'cli-ref-environment')),
      group('Game SDK', 'Ігровий SDK',
        group('Guides', 'Інструкції', 'sdk', 'sdk-api', 'sdk-assets', 'graphics', 'ui'),
        group('API reference', 'Довідник API', 'sdk-reference', 'sdk-symbols',
          'sdk-ref-runtime', 'sdk-ref-input', 'sdk-ref-graphics', 'sdk-ref-text',
          'sdk-ref-audio', 'sdk-ref-storage', 'sdk-ref-network', 'sdk-ref-sessions',
          'sdk-ref-2d', 'sdk-ref-ui', 'sdk-ref-jet', 'sdk-ref-jet-effects')),
      group('Test & ship', 'Перевірка й реліз', 'studio', 'publish', 'help'),
    ],
  })],
});
