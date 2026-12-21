import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { renderHome } from './scripts/render-home.mjs';

for (const page of ['index', 'impressum', 'datenschutz', 'agb']) {
  test(`Moduvate-Seite ${page} mit gültigen lokalen Verweisen`, async () => {
    const html = page === 'index'
      ? await renderHome()
      : await readFile(new URL(`${page}.html`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /sipalo|anmelden|\/login/i);
    assert.match(html, /<title>[^<]*Moduvate/);
    assert.ok(html.includes(`href="/style.css?v=${page === 'index' ? '20261217-6' : '20261217-2'}"`));
    assert.match(html, /\/assets\/moduvate\.svg/);
    for (const [, url] of html.matchAll(/(?:href|src)="\/([^"#]+)"/g)) {
      const [path] = url.split('?');
      const file = ['impressum', 'datenschutz', 'agb'].includes(path) ? path + '.html' : path;
      await access(new URL(file, import.meta.url));
    }
  });
}

test('Die Startseite enthält fünf Moduvate-Produktansichten', async () => {
  const html = await renderHome();
  assert.deepEqual([...html.matchAll(/data-view="([^"]+)"/g)].map(([, view]) => view),
    ['desktop', 'mobil', 'memory', 'nachweis', 'rueckfrage']);
  assert.doesNotMatch(html, /\.webp/);
});

test('Der Einstieg verlinkt auf den Kontakt für eine Vorführung', async () => {
  const html = await renderHome();
  assert.match(html, /class="btn hero-cta" href="#kontakt">[^<]+/);
  assert.match(html, /<section id="kontakt"/);
});
