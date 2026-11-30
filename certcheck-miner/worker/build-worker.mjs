// Build the CertCheck Worker bundle, injecting ../miner.yaml byte-identical
// into the /miner.yaml route so the served declaration matches the
// registerMiner yamlHash exactly. Run: node build-worker.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = dirname(fileURLToPath(import.meta.url));
const yaml = readFileSync(join(dir, '..', 'miner.yaml'), 'utf8');
const yamlDias = readFileSync(join(dir, '..', 'miner-dias.yaml'), 'utf8');
const src = readFileSync(join(dir, 'index.js'), 'utf8');
if (!src.includes('__MINER_YAML__')) throw new Error('placeholder __MINER_YAML__ missing in index.js');
if (!src.includes('__MINER_YAML_DIAS__')) throw new Error('placeholder __MINER_YAML_DIAS__ missing in index.js');
const gen = src
  .replace('__MINER_YAML_DIAS__', JSON.stringify(yamlDias))
  .replace('__MINER_YAML__', JSON.stringify(yaml));
writeFileSync(join(dir, 'index.gen.js'), gen);
execSync('npx -y esbuild@0.25.0 index.gen.js --bundle --format=esm --platform=browser --outfile=dist.js', { cwd: dir, stdio: 'inherit' });
console.log('bundle written: dist.js (miner.yaml', yaml.length, 'chars + miner-dias.yaml', yamlDias.length, 'chars injected)');
