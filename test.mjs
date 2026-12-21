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
    const style = page === 'index' ? 'startseite' : 'style';
    assert.ok(html.includes(`href="/${style}.css?v=`));
    assert.match(html, /\/assets\/moduvate\.svg/);
    for (const [, url] of html.matchAll(/(?:href|src)="\/([^"#]+)"/g)) {
      const [path] = url.split('?');
      const file = ['impressum', 'datenschutz', 'agb'].includes(path) ? path + '.html' : path;
      await access(new URL(file, import.meta.url));
    }
  });
}

test('Sechs manuell wählbare Module mit passenden Beispielansichten', async () => {
  const html = await renderHome();
  const tabs = [...html.matchAll(/role="tab"[^>]+aria-controls="([^"]+)"/g)].map(([, id]) => id);
  assert.deepEqual(tabs, ['arbeitsschutz', 'einarbeitung', 'weiterbildung', 'arbeitsanweisungen', 'kundenakademie', 'schule']);
  assert.deepEqual([...html.matchAll(/class="module-panel" id="([^"]+)"/g)].map(([, id]) => id), tabs);
  assert.equal((html.match(/class="module-example/g) || []).length, 6);
  assert.match(html, /class="sign-quiz"/);
  assert.match(html, /src="\/einsatzbereiche\.js\?v=/);
});

test('Startseite enthält Demo-Kontakt, gültige Sprungmarken und Rechtsseiten', async () => {
  const html = await renderHome();
  assert.doesNotMatch(html, /noindex|\{\{|In dieser Vorschau|entwurf\./i);
  assert.match(html, /class="button primary" href="#demo">Demo anfragen/);
  assert.match(html, /href="mailto:info@moduvate\.de\?subject=Demo-Anfrage/);
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
  for (const route of ['impressum', 'datenschutz', 'agb']) {
    assert.ok(html.includes(`href="/${route}"`));
  }
});
