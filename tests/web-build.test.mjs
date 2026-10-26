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

test('web distribution sets browser security headers', async () => {
  const headers = await readFile('dist/web/_headers', 'utf8');
  assert.match(headers, /script-src 'self'/);
  assert.match(headers, /frame-ancestors 'none'/);
  assert.match(headers, /Referrer-Policy: no-referrer/);
  assert.doesNotMatch(headers, /unsafe-eval/);
});
