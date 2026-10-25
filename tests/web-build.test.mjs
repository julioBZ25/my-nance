import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';

test('web distribution has a Spanish SPA entry and no simulator assets', async () => {
  const html = await readFile('dist/web/index.html', 'utf8');
  assert.match(html, /lang="es"/);
  assert.doesNotMatch(html, /src\/main|web\.html/);
  for (const name of ['iphone', 'android', 'status']) {
    await assert.rejects(access(`dist/web/assets/${name}`));
  }
  const scripts = (await readdir('dist/web/assets')).filter((file) =>
    file.endsWith('.js'),
  );
  assert.ok(scripts.length > 0);
  const code = (
    await Promise.all(
      scripts.map((file) => readFile(`dist/web/assets/${file}`, 'utf8')),
    )
  ).join('');
  assert.doesNotMatch(code, /KeyboardProvider|device-picker|PhoneFrame/);
  await access('dist/web/assets/fonts/outfit-400.woff2');
});
