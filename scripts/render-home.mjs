import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const templateUrl = new URL('../content/startseite.template.html', import.meta.url);
const contentUrl = new URL('../content/startseite.json', import.meta.url);
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export async function renderHome() {
  const [template, data] = await Promise.all([
    readFile(templateUrl, 'utf8'),
    readFile(contentUrl, 'utf8'),
  ]);
  const content = JSON.parse(data);

  return template.replace(/\{\{([a-z0-9]+)\.([a-z0-9]+)\}\}/g, (_, group, field) => {
    const value = content[group]?.[field];
    if (typeof value !== 'string' || value.trim() === '') {
      throw new Error(`Startseite: Pflichtfeld ${group}.${field} fehlt.`);
    }
    return value.replace(/[&<>"']/g, character => entities[character]);
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  process.stdout.write(await renderHome());
}
