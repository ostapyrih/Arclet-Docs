import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const group = (label, uk, ...items) => ({ label, translations: { uk }, items });
export default defineConfig({
  site: 'https://ostapyrih.github.io',
  base: '/Arclet-Docs/',
  trailingSlash: 'always',
  integrations: [starlight({
    title: 'Arclet Docs',
    logo: { src: './src/assets/arclet.svg', alt: '' },
    favicon: '/favicon.svg',
    customCss: ['./src/theme.css'],
    defaultLocale: 'root',
    locales: { root: { label: 'English', lang: 'en' }, uk: { label: 'Українська', lang: 'uk' } },
    social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/ostapyrih/Arclet-Docs' }],
    sidebar: [
      group('Start here', 'Перші кроки', 'start', 'versions'),
      group('Command line', 'Командний рядок', 'cli'),
      group('Game SDK', 'Розробка ігор', 'sdk', 'sdk-api', 'sdk-assets', 'graphics', 'ui'),
      group('Test & ship', 'Перевірка й реліз', 'studio', 'publish', 'help'),
    ],
  })],
});
