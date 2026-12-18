// Replace %SDK%, %CLI% and the other version tokens in Markdown text, code and
// link targets with the values in src/data/versions.json (see scripts/versions.mjs).
// This is an mdast plugin for Astro's default Sätteri Markdown processor.
import { readFileSync } from 'node:fs';

const tokens = {
  SDK: 'sdk',
  SDK_TAG: 'sdkTag',
  SDK_MANAGER: 'sdkManager',
  SDK_ZIP_SHA256: 'sdkZipSha256',
  CLI: 'cli',
  STUDIO: 'studio',
  OS: 'os',
};
const pattern = /%(SDK_TAG|SDK_MANAGER|SDK_ZIP_SHA256|SDK|CLI|STUDIO|OS)%/g;
const versions = JSON.parse(readFileSync(new URL('./data/versions.json', import.meta.url), 'utf8'));
const replace = value => value.replace(pattern, (_, name) => versions[tokens[name]]);
const has = value => typeof value === 'string' && value.search(pattern) >= 0;

const value = node => (has(node.value) ? { ...node, value: replace(node.value) } : undefined);
const target = node => (has(node.url) || has(node.title)
  ? { ...node, url: node.url && replace(node.url), title: node.title && replace(node.title) }
  : undefined);

export const versionsPlugin = {
  name: 'arclet-versions',
  text: value,
  code: value,
  inlineCode: value,
  html: value,
  link: target,
  image: target,
  definition: target,
};
