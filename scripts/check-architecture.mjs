import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const layers = ['app', 'pages', 'widgets', 'features', 'entities', 'shared'];
const violations = [];
const graph = new Map();

function filesIn(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory()
      ? filesIn(target)
      : /\.(tsx?|css)$/.test(target)
        ? [target]
        : [];
  });
}

function location(file) {
  const [layer, slice] = path.relative(src, file).split(path.sep);
  return { layer, slice, rank: layers.indexOf(layer) };
}

function resolveImport(file, specifier) {
  const target = path.resolve(path.dirname(file), specifier);
  return [
    target,
    target + '.ts',
    target + '.tsx',
    path.join(target, 'index.ts'),
    path.join(target, 'index.tsx'),
  ].find(
    (candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile(),
  );
}

const files = layers.flatMap((layer) => filesIn(path.join(src, layer)));
files.push(path.join(src, 'Prototype.tsx'), path.join(src, 'prototype.css'));

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const from = location(file);
  const imports = file.endsWith('.css')
    ? [...content.matchAll(/@import\s+['"]([^'"]+)['"]/g)].map(
        (match) => match[1],
      )
    : [
        ...content.matchAll(
          /\b(?:import|export)\s+(?:[^;]*?\sfrom\s*)?['"]([^'"]+)['"]/g,
        ),
      ].map((match) => match[1]);
  graph.set(file, []);
  for (const specifier of imports) {
    if (!specifier.startsWith('.')) continue;
    const target = resolveImport(file, specifier);
    const name = path.relative(root, file);
    if (!target) {
      violations.push(`${name}: unresolved import ${specifier}`);
      continue;
    }
    graph.get(file).push(target);
    const to = location(target);
    if (from.rank < 0) continue;
    if (to.rank < 0) {
      if (!(
        path.relative(src, file) ===
          path.join('shared', 'ui', 'mobile', 'index.ts') &&
        to.layer === 'mobile'
      )) {
        violations.push(
          `${name}: product code must use FSD public APIs (${specifier})`,
        );
      }
      continue;
    }
    if (from.rank > to.rank)
      violations.push(`${name}: upward dependency ${specifier}`);
    if (
      from.rank === to.rank &&
      from.layer !== 'app' &&
      from.layer !== 'shared' &&
      from.slice !== to.slice
    ) {
      violations.push(`${name}: cross-slice dependency ${specifier}`);
    }
    const sameSlice =
      from.layer === to.layer &&
      (from.layer === 'app' || from.slice === to.slice);
    if (
      !sameSlice &&
      from.layer !== 'app' &&
      from.layer !== 'shared' &&
      !['index.ts', 'index.tsx'].includes(path.basename(target))
    ) {
      violations.push(
        `${name}: external slice import must use its public API (${specifier})`,
      );
    }
    if (
      from.layer !== to.layer &&
      !['index.ts', 'index.tsx'].includes(path.basename(target)) &&
      !target.endsWith('.css')
    ) {
      violations.push(
        `${name}: cross-layer import must use a public API (${specifier})`,
      );
    }
  }
}

const visited = new Set();
const visiting = new Set();
function visit(file) {
  if (visiting.has(file)) {
    violations.push(`Circular dependency: ${path.relative(root, file)}`);
    return;
  }
  if (visited.has(file)) return;
  visiting.add(file);
  for (const target of graph.get(file) || [])
    if (graph.has(target)) visit(target);
  visiting.delete(file);
  visited.add(file);
}
for (const file of graph.keys()) visit(file);

if (violations.length) {
  console.error(violations.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`FSD architecture check passed (${files.length} product files).`);
}
