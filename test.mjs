import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

for (const page of ['index', 'impressum', 'datenschutz', 'agb']) {
  test(`Moduvate-Seite ${page} mit gültigen lokalen Verweisen`, async () => {
    const html = await readFile(new URL(`${page}.html`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /sipalo|anmelden|\/login/i);
    assert.match(html, /<title>[^<]*Moduvate/);
    assert.match(html, /\/assets\/moduvate\.svg/);
    for (const [, path] of html.matchAll(/(?:href|src)="\/([^"#]+)"/g)) {
      const file = ['impressum', 'datenschutz', 'agb'].includes(path) ? path + '.html' : path;
      await access(new URL(file, import.meta.url));
    }
  });
}
