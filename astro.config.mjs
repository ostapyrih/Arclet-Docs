import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { satteri } from '@astrojs/markdown-satteri';
import { versionsPlugin } from './src/versions-plugin.mjs';

const group = (label, uk, ...items) => ({ label, translations: { uk }, items });
export default defineConfig({
  site: 'https://ostapyrih.github.io',
  base: '/Arclet-Docs/',
  trailingSlash: 'always',
  markdown: { processor: satteri({ mdastPlugins: [versionsPlugin] }) },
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
          'cli-ref-sim', 'cli-ref-run', 'cli-ref-console', 'cli-ref-online', 'cli-ref-services', 'cli-ref-environment')),
      group('Game SDK', 'Ігровий SDK',
        group('Guides', 'Інструкції', 'sdk', 'sdk-api', 'sdk-assets', 'cloud-database', 'cloud-files', 'server-code', 'matchmaking'),
        group('2D', '2D', '2d', '2d-world', 'sdk-ref-graphics', 'sdk-ref-2d'),
        group('3D', '3D', '3d', '3d-scene', 'sdk-ref-3d', 'sdk-ref-3d-animation'),
        group('Game UI', 'Game UI', 'ui', 'ui-settings', 'sdk-ref-ui'),
        group('API reference', 'Довідник API', 'sdk-reference', 'sdk-symbols',
          'sdk-ref-runtime', 'sdk-ref-input', 'sdk-ref-text',
          'sdk-ref-audio', 'sdk-ref-storage', 'sdk-ref-network', 'sdk-ref-sessions', 'sdk-ref-cloud')),
      group('Test & ship', 'Перевірка й реліз', 'studio', 'developer-mode', 'publish', 'help'),
    ],
  })],
});
