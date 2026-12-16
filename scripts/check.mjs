import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const base = '/Arclet-Docs/';
const site = 'https://ostapyrih.github.io';
const pages = readdirSync('dist', { recursive: true }).filter(x => x.endsWith('index.html'));
const errors = [];
const sdkPages = new Set(['sdk', 'sdk-api', 'sdk-assets', 'graphics', 'ui', 'studio']);
for (const path of pages) {
  const page = readFileSync(join('dist', path), 'utf8');
  const twin = path.startsWith('uk/') ? path.slice(3) : 'uk/' + path;
  if (!pages.includes(twin)) errors.push('Missing translation: ' + twin);
  const isSdkPage = sdkPages.has(path.replace(/^uk\//, '').replace(/\/index\.html$/, ''));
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
if (!pages.length || errors.length) throw Error([...new Set(errors)].join('\n') || 'No pages');
console.log('Checked internal links, fragments, assets and locale pairs:', pages.length, 'pages');
