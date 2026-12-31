import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

function hasDistribution(entry) {
  return typeof entry?.version === 'string' && entry.version.length > 0
    && typeof entry.resolved === 'string' && entry.resolved.startsWith('https://')
    && typeof entry.integrity === 'string' && /^sha512-[A-Za-z0-9+/]{86}==$/.test(entry.integrity);
}

export function portableLockfileErrors(lock) {
  const packages = lock?.packages ?? {};
  const errors = [];
  const variants = Object.entries(packages['node_modules/rolldown']?.optionalDependencies ?? {})
    .filter(([name]) => name.startsWith('@rolldown/binding-'));
  if (!variants.length) errors.push('Rolldown optional binding declarations missing');
  for (const [name, version] of variants) {
    const entry = packages[`node_modules/${name}`];
    if (!hasDistribution(entry) || entry.version !== version || entry.optional !== true
        || !Array.isArray(entry.cpu) || !entry.cpu.length
        || (name !== '@rolldown/binding-wasm32-wasi' && (!Array.isArray(entry.os) || !entry.os.length))) {
      errors.push(`Missing or incomplete Rolldown binding: ${name}@${version}`);
    }
  }
  for (const [name, os, cpu] of [
    ['binding-linux-x64-gnu', 'linux', 'x64'],
    ['binding-linux-x64-musl', 'linux', 'x64'],
  ]) {
    const entry = packages[`node_modules/@rolldown/${name}`];
    if (!entry?.os?.includes(os) || !entry?.cpu?.includes(cpu)) {
      errors.push(`Missing Linux runner platform metadata: @rolldown/${name}`);
    }
  }
  // Vite's optional YAML peer is intentionally retained in this client profile.
  // Removing it incidentally during a security update requires explicit review.
  const vite = packages['node_modules/vite'];
  if (vite?.peerDependencies?.yaml && !hasDistribution(packages['node_modules/yaml'])) {
    errors.push('Missing or incomplete Vite YAML peer: yaml');
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
  const errors = portableLockfileErrors(lock);
  if (errors.length) {
    console.error(errors.join('\n'));
    console.error('Restore the portable lockfile before npm ci; see mobile/README.md.');
    process.exitCode = 1;
  } else {
    console.log('Mobile portable lockfile validation passed.');
  }
}
