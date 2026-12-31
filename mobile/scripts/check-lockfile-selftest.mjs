import test from 'node:test';
import assert from 'node:assert/strict';
import { portableLockfileErrors } from './check-lockfile.mjs';

const distribution = { version: '1.0.0', resolved: 'https://registry.npmjs.org/example.tgz', integrity: 'sha512-' + 'A'.repeat(86) + '==' };
const gnu = '@rolldown/binding-linux-x64-gnu';
const musl = '@rolldown/binding-linux-x64-musl';
const mac = '@rolldown/binding-darwin-arm64';
const wasm = '@rolldown/binding-wasm32-wasi';
const binding = (cpu, os) => ({ ...distribution, optional: true, cpu: [cpu], ...(os ? { os: [os] } : {}) });

function fixture() {
  return { packages: {
    'node_modules/rolldown': { optionalDependencies: Object.fromEntries([gnu, musl, mac, wasm].map(name => [name, '1.0.0'])) },
    [`node_modules/${gnu}`]: binding('x64', 'linux'),
    [`node_modules/${musl}`]: binding('x64', 'linux'),
    [`node_modules/${mac}`]: binding('arm64', 'darwin'),
    [`node_modules/${wasm}`]: binding('wasm32'),
    'node_modules/vite': { peerDependencies: { yaml: '^2.0.0' } },
    'node_modules/yaml': distribution,
  } };
}

test('complete cross-platform bindings and YAML pass', () => {
  assert.deepEqual(portableLockfileErrors(fixture()), []);
});
test('pruned non-host binding fails', () => {
  const lock = fixture();
  delete lock.packages[`node_modules/${mac}`];
  assert.match(portableLockfileErrors(lock).join('\n'), /binding-darwin-arm64/);
});
test('empty Rolldown declarations fail', () => {
  const lock = fixture();
  lock.packages['node_modules/rolldown'].optionalDependencies = {};
  assert.match(portableLockfileErrors(lock).join('\n'), /declarations missing/);
});
test('wrong resolved version, missing integrity or wrong Linux metadata fail', () => {
  const lock = fixture();
  lock.packages[`node_modules/${gnu}`].version = '0.0.0';
  delete lock.packages[`node_modules/${mac}`].integrity;
  lock.packages[`node_modules/${musl}`].os = ['darwin'];
  const errors = portableLockfileErrors(lock).join('\n');
  assert.match(errors, /binding-linux-x64-gnu/);
  assert.match(errors, /binding-darwin-arm64/);
  assert.match(errors, /Linux runner platform metadata/);
});
test('pruned YAML peer fails', () => {
  const lock = fixture();
  delete lock.packages['node_modules/yaml'];
  assert.match(portableLockfileErrors(lock).join('\n'), /Vite YAML peer/);
});
