import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const base = '/Arclet-Docs/';
const site = 'https://ostapyrih.github.io';
const pages = readdirSync('dist', { recursive: true }).filter(x => x.endsWith('index.html'));
const errors = [];
const { declarations } = JSON.parse(readFileSync('src/data/sdk.json', 'utf8'));
const versions = JSON.parse(readFileSync('src/data/versions.json', 'utf8'));
const leftover = /%(SDK_TAG|SDK_MANAGER|SDK_ZIP_SHA256|SDK|CLI|STUDIO|OS)%/;
const expected = Object.keys(declarations).sort();
const coverage = { en: [], uk: [] };
const indexed = { en: [], uk: [] };
const sdkPages = new Set(['sdk', 'sdk-api', 'sdk-assets', 'graphics', '2d', '2d-world', '3d', '3d-scene', 'ui', 'ui-settings', 'studio']);
const graphicsAnchors = {
  en: ['2d-on-both-screens', 'a-2d-frame-in-order', 'opt-into-jet', 'a-minimal-jet-scene'],
  uk: ['2d-на-обох-екранах', 'порядок-кадру-2d', 'як-увімкнути-jet', 'найпростіша-сцена-jet'],
};
for (const prefix of ['', 'uk/']) {
  for (const slug of ['graphics', '2d', '2d-world', '3d', '3d-scene', 'ui', 'ui-settings', 'sdk-ref-ui']) {
    const route = prefix + slug + '/index.html';
    if (!pages.includes(route)) errors.push('Missing SDK guide or reference: ' + route);
  }
}
for (const path of pages) {
  const page = readFileSync(join('dist', path), 'utf8');
  const token = page.match(leftover);
  if (token) errors.push(path + ' → unreplaced version token ' + token[0]);
  const twin = path.startsWith('uk/') ? path.slice(3) : 'uk/' + path;
  if (!pages.includes(twin)) errors.push('Missing translation: ' + twin);
  const slug = path.replace(/^uk\//, '').replace(/\/index\.html$/, '');
  const lang = path.startsWith('uk/') ? 'uk' : 'en';
  const isSdkPage = sdkPages.has(slug) || slug.startsWith('sdk-');
  if (slug.startsWith('sdk-ref-')) {
    for (const [, name] of page.matchAll(/ data-api="([^"]+)"/g)) coverage[lang].push(name);
  }
  if (slug === 'sdk-symbols') {
    for (const [, name] of page.matchAll(/href="\.\.\/sdk-ref-[^"]+\/#([^"]+)"/g)) indexed[lang].push(name);
  }
  if (slug === 'graphics') {
    for (const anchor of graphicsAnchors[lang]) {
      if (!page.includes('id="' + anchor + '"')) errors.push(path + ' → missing legacy #' + anchor);
    }
  }
  if (slug === 'ui') {
    const anchors = lang === 'uk' ? ['одне-зображення-два-макети', 'повний-приклад-панелі-зі-списком']
                                 : ['one-image-two-layouts', 'a-complete-list-panel'];
    for (const anchor of anchors) {
      if (!page.includes('id="' + anchor + '"')) errors.push(path + ' → missing legacy #' + anchor);
    }
  }
  if (slug === 'cli' && !page.includes('id="sim"')) errors.push(path + ' → missing legacy #sim');
  if (slug === 'versions') {
    for (const key of ['cli', 'sdkManager', 'sdk', 'studio', 'os']) {
      if (!page.includes(versions[key])) errors.push(path + ' → missing current ' + key + ' ' + versions[key]);
    }
  }
  for (const [, ref] of page.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = new URL(ref, site + base + path);
    if (isSdkPage && url.hostname === 'github.com' &&
        /^\/ostapyrih\/arclet-sdk\/(?:blob|tree)\//i.test(url.pathname)) {
      errors.push(path + ' → SDK guidance belongs in this hub, not in ' + ref);
    }
    if (url.origin !== site) continue;
    const target = decodeURIComponent(url.pathname.slice(base.length));
    const file = join('dist', target || '.', !target || target.endsWith('/') ? 'index.html' : '');
    if (!url.pathname.startsWith(base) || !existsSync(file)) errors.push(path + ' → ' + ref);
    else if (url.hash && file.endsWith('.html') && !readFileSync(file, 'utf8').includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"')) errors.push(path + ' → ' + ref);
  }
}
for (const lang of ['en', 'uk']) {
  for (const [label, names] of [['declarations', coverage[lang]], ['index', indexed[lang]]]) {
    if (JSON.stringify(names.sort()) !== JSON.stringify(expected)) {
      errors.push(lang + ' → SDK ' + label + ' must contain every snapshot key exactly once');
    }
  }
}
console.log('Verified SDK declaration groups and symbol links per locale:', expected.length);
const snapshot = JSON.parse(readFileSync('src/data/sdk.json', 'utf8')).sdk;
if (snapshot !== versions.sdk) console.warn(`SDK reference snapshot ${snapshot} is older than the current SDK ${versions.sdk}: run scripts/sdk-signatures.py`);
if (!pages.length || errors.length) throw Error([...new Set(errors)].join('\n') || 'No pages');
console.log('Checked internal links, fragments, assets and locale pairs:', pages.length, 'pages');
