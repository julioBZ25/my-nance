import { mkdir, writeFile } from 'node:fs/promises';
const directory = new URL('../.openai/', import.meta.url);
await mkdir(directory, { recursive: true });
await writeFile(
  new URL('hosting.json', directory),
  JSON.stringify({ d1: null, r2: null }, null, 2) + '\n',
);
