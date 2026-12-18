// Read the current tool and firmware versions from the published GitHub releases
// and write src/data/versions.json and public/versions.json.
//
// node scripts/versions.mjs           refresh; keep the committed file when offline
// node scripts/versions.mjs --strict  refresh or fail (CI)
// node scripts/versions.mjs --changed print "changed=true|false" against the live site
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const org = 'https://api.github.com/repos/ostapyrih/';
const download = 'https://github.com/ostapyrih/';
const live = 'https://ostapyrih.github.io/Arclet-Docs/versions.json';
const file = new URL('../src/data/versions.json', import.meta.url);
const publicFile = new URL('../public/versions.json', import.meta.url);
const strict = process.argv.includes('--strict');
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'arclet-docs' };
if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
const version = /^\d+\.\d+\.\d+$/;

async function json(url, auth = true) {
  for (let attempt = 1; ; attempt++) {
    try {
      const reply = await fetch(url, { headers: auth ? headers : { 'User-Agent': 'arclet-docs' } });
      if (reply.ok) return await reply.json();
      if (reply.status < 500 || attempt === 3) throw Error(url + ': HTTP ' + reply.status);
    } catch (error) {
      if (attempt === 3 || /HTTP 4/.test(error.message)) throw error;
    }
    await new Promise(done => setTimeout(done, 2000 * attempt));
  }
}

// The release.json manifest attached to a release by its build_release tool.
async function manifest(repo, tag) {
  const data = await json(`${download}${repo}/releases/download/${tag}/release.json`, false);
  if (data.schema !== 1 || !version.test(data.release_version)) throw Error(repo + ' ' + tag + ': unexpected release.json');
  return data;
}

async function latest(repo) {
  const release = await json(org + repo + '/releases/latest');
  return release.tag_name;
}

async function collect() {
  const cli = await manifest('Arclet-CLI', await latest('Arclet-CLI'));
  const studio = await manifest('Arclet-Studio', await latest('Arclet-Studio'));
  const os = (await latest('Arclet')).replace(/^v/, '');
  // Pin the SDK the CLI creates new projects with, from the SDK release that ships it.
  const sdk = cli.compatibility.new_project_sdk;
  const releases = await json(org + 'Arclet-SDK/releases?per_page=30');
  let sdkRelease;
  for (const r of releases.filter(r => !r.draft && !r.prerelease)) {
    const m = await manifest('Arclet-SDK', r.tag_name);
    if (m.compatibility.game_sdk === sdk) { sdkRelease = m; break; }
  }
  if (!sdkRelease) throw Error('No SDK release ships game SDK ' + sdk);
  const zip = sdkRelease.assets[`arclet-sdk-${sdk}.zip`];
  const result = {
    sdk,
    sdkTag: 'v' + sdkRelease.release_version,
    sdkManager: sdkRelease.release_version,
    sdkZipSha256: zip && zip.sha256,
    cli: cli.release_version,
    studio: studio.release_version,
    os,
  };
  for (const [key, value] of Object.entries(result)) {
    const ok = key === 'sdkZipSha256' ? /^[0-9a-f]{64}$/.test(value || '') : key === 'sdkTag' ? /^v\d+\.\d+\.\d+$/.test(value) : version.test(value);
    if (!ok) throw Error('Invalid ' + key + ': ' + value);
  }
  return result;
}

const text = data => JSON.stringify(data, null, 2) + '\n';
let data;
try {
  data = await collect();
} catch (error) {
  if (strict) throw error;
  console.warn('versions: using the committed file:', error.message);
  data = JSON.parse(readFileSync(file, 'utf8'));
}
if (process.argv.includes('--changed')) {
  let current = null;
  try { current = await json(live, false); } catch { /* first deploy or site down */ }
  console.log('changed=' + (text(current) !== text(data)));
}
writeFileSync(file, text(data));
mkdirSync(new URL('../public/', import.meta.url), { recursive: true });
writeFileSync(publicFile, text(data));
console.log('versions:', Object.entries(data).map(([k, v]) => k + ' ' + v).join(', '));
