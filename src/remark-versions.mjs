// Replace %SDK%, %CLI% and the other version tokens in Markdown text, code and
// link targets with the values in src/data/versions.json (see scripts/versions.mjs).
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

export default function remarkVersions() {
  const versions = JSON.parse(readFileSync(new URL('./data/versions.json', import.meta.url), 'utf8'));
  const replace = value => value.replace(pattern, (_, name) => versions[tokens[name]]);
  const walk = node => {
    if (typeof node.value === 'string') node.value = replace(node.value);
    if (typeof node.url === 'string') node.url = replace(node.url);
    if (typeof node.title === 'string') node.title = replace(node.title);
    if (node.children) node.children.forEach(walk);
  };
  return tree => walk(tree);
}
