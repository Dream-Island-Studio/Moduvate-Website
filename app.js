import {groups, modules} from './modules.js';
import {initCalculator} from './calculator.js';

const $ = selector => document.querySelector(selector);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="assets/icons.svg#${name}"></use></svg>`;
const escapeHTML = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const dialog = $('dialog');
const query = $('#query');
const group = $('#group');
const bookmarks = $('#bookmarks');
const menu = $('.menu');
const nav = $('#nav');
let saved = new Set();
let drafts = [];
let timer;
let returnTarget;

function notify(message) {
  clearTimeout(timer);
  $('#toast').textContent = message;
  timer = setTimeout(() => $('#toast').textContent = '', 3500);
}
try {
  const local = JSON.parse(localStorage.getItem('moduvate-1'));
  if (local) {
    drafts = local.drafts.filter(d => /^X\d+$/.test(d.id) && typeof d.name === 'string')
      .map(d => ({id:d.id, name:d.name, text:'Deine eigene Modulidee.', icon:'file'}));
    saved = new Set(local.saved);
  }
} catch { notify('Lokale Auswahl konnte nicht geladen werden.'); }

function store(message) {
  try {
    localStorage.setItem('moduvate-1', JSON.stringify({saved:[...saved], drafts}));
    notify(message);
  } catch { notify(message + ' Nur bis zum Neuladen gespeichert.'); }
}

function status(item) {
  return item.id.startsWith('X') ? '<span class="status draft">Entwurf</span>' :
    '<span class="status">Coming soon</span>';
}

function card(item) {
  return `<button class="card ${item.id[0]}" data-id="${item.id}">
    <span class="row"><span class="tile">${icon(item.icon)}</span>${status(item)}</span>
    <strong>${escapeHTML(item.name)}</strong>
    <span class="description">${escapeHTML(item.text)}</span>
    <span class="more">${saved.has(item.id) ? icon('check') + 'Gemerkt' : 'Details ansehen'} ${icon('arrow')}</span>
  </button>`;
}

function render() {
  const term = query.value.trim().toLocaleLowerCase('de');
  const marked = bookmarks.getAttribute('aria-pressed') === 'true';
  const list = [...drafts, ...modules].filter(item =>
    (!marked || saved.has(item.id)) && item.id.startsWith(group.value) &&
    [item.name, item.text, groups[item.id[0]][0]].join(' ').toLocaleLowerCase('de').includes(term));
  $('#bookmarks span').textContent = 'Merkliste (' + saved.size + ')';
  $('#count').textContent = list.length + (list.length === 1 ? ' Modul' : ' Module');
  $('#results').innerHTML = list.map(card).join('');
  $('#empty').hidden = list.length > 0;
  $('#featured').innerHTML = modules.slice(0,4).map(card).join('');
}

function clearFilters() {
  query.value = group.value = '';
  bookmarks.setAttribute('aria-pressed','false');
  render();
}

for (const [id, [label]] of Object.entries(groups)) group.add(new Option(label, id));
query.addEventListener('input',render);
group.addEventListener('change',render);
bookmarks.onclick = () => {
  bookmarks.setAttribute('aria-pressed',String(bookmarks.getAttribute('aria-pressed') !== 'true'));
  render();
};
$('#clear').onclick = () => { clearFilters(); query.focus(); };

function show(body) {
  $('#dialogBody').innerHTML = body;
  if (!dialog.open) dialog.showModal();
  $('.dismiss').focus();
}
$('.dismiss').onclick = () => dialog.close();
dialog.addEventListener('close', () => {
  if (returnTarget) returnTarget.focus();
  returnTarget = null;
});

const examples = {
  A01: ['Einführung ins Unternehmen', 'Kursfortschritt', 75],
  E05: ['Teamrunde am Freitag', 'Zusagen', 60],
  K15: ['Unterweisungen im Team', 'Nachweise eingegangen', 80],
  D01: ['Neue Personalakte', 'Angaben vollständig', 50],
  A02: ['Erster Arbeitstag', 'Unterweisung abgeschlossen', 100],
  E04: ['Website überarbeiten', 'Aufgaben erledigt', 40],
  B03: ['Wareneingang prüfen', 'Prüfschritte erledigt', 80],
};

function showModule(item) {
  const demo = examples[item.id];
  const draft = item.id.startsWith('X');
  const marked = saved.has(item.id);
  show(`<div class="row ${item.id[0]}"><span class="tile">${icon(item.icon)}</span>${status(item)}</div>
    <h2 id="title">${escapeHTML(item.name)}</h2>
    <p>${escapeHTML(item.text)}</p>
    ${demo ? `<div class="demo"><strong>Beispiel · ${demo[0]}</strong>
      <div class="row"><span>${demo[1]}</span><b>${demo[2]} %</b></div>
      <progress value="${demo[2]}" max="100" aria-label="${demo[1]}"></progress></div>` : ''}
    <div class="actions">
      <button class="btn primary" id="toggle">${icon(marked ? 'check':'saved')}${marked ? 'Aus Liste nehmen':'Modul merken'}</button>
      ${draft ? '<button class="more" id="edit">Bearbeiten</button>' : '<a class="more" href="#rechner">Zum Rechner ' + icon('arrow') + '</a>'}
    </div>`);
  if (draft) $('#edit').onclick = () => edit(item);
  $('#toggle').onclick = () => {
    if (marked) saved.delete(item.id);
    else saved.add(item.id);
    const origin = returnTarget;
    const container = origin.closest('.cards');
    render();
    if (container) returnTarget = container.querySelector('[data-id="' + item.id + '"]') || bookmarks;
    dialog.close();
    store(marked ? 'Aus der Merkliste entfernt' : 'Modul gemerkt');
  };
}

document.addEventListener('click', event => {
  const target = event.target.closest('[data-id]');
  if (!target) return;
  returnTarget = target;
  showModule([...modules,...drafts].find(item => item.id === target.dataset.id));
});

function edit(existing) {
  show(`<h2 id="title">${existing ? 'Modul bearbeiten' : 'Neues Modul'}</h2>
    <p>Dieser Entwurf bleibt in deinem Browser.</p>
    <form id="draft" novalidate>
      <label>Modulname<input id="name" required maxlength="60" aria-describedby="name-error" placeholder="z. B. Reiseplanung"><span id="name-error"></span></label>
      <button class="btn primary">Modul speichern</button>
    </form>`);
  const field = $('#name');
  field.value = existing?.name || '';
  field.focus();
  $('#draft').onsubmit = event => {
    event.preventDefault();
    const name = field.value.trim();
    const duplicate = [...modules,...drafts].some(item => item !== existing && item.name.toLowerCase() === name.toLowerCase());
    if (!name || duplicate) {
      field.setAttribute('aria-invalid','true');
      $('#name-error').textContent = duplicate ? 'Dieser Modulname ist schon vergeben.' : 'Gib einen Modulnamen ein.';
      field.focus();
      return;
    }
    const item = {id:existing?.id || 'X' + Date.now(), name, text:'Deine eigene Modulidee.',icon:'file'};
    drafts = [item, ...drafts.filter(d => d !== existing)];
    clearFilters();
    returnTarget = $('#results button');
    dialog.close();
    store(existing ? 'Modul gespeichert' : 'Modul erstellt');
  };
}
$('#create').onclick = () => edit();
$('#login').onclick = () => show(`<span class="status">Coming soon</span>
  <h2 id="title">Anmeldung</h2><p>Moduvate ist noch in Entwicklung. Bis zum Start kannst du alle geplanten Module ohne Konto entdecken und dir deine Favoriten merken.</p>
  <a class="btn primary" href="#module">Module ansehen ${icon('arrow')}</a>`);
$('#credits').onclick = () => show(`<h2 id="title">Bildnachweise</h2>
  <p>Die Illustrationen zur Plattform und zur Einarbeitung wurden mit OpenAI ImageGen erstellt. Sie zeigen fiktive Szenen.</p>
  <p>Icons und Balkengrafik entstanden mit VectorCraft. Die Wortmarke stammt von Moduvate.</p>
  <a class="more" href="assets/Inter-LICENSE.txt">Schriftlizenz Inter ${icon('arrow')}</a>`);

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open ? 'Menü schließen':'Menü öffnen');
  menu.innerHTML = icon(open ? 'close':'menu');
}
menu.onclick = () => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  if (open) nav.querySelector('a').focus();
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target) && nav.classList.contains('open')) setMenu(false);
  if (e.target.closest('dialog a')) {
    returnTarget = null;
    dialog.close();
  }
});

const sections = ['start','rechner','ablauf','faq'];
function active(id) {
  for (const link of nav.children) {
    if (link.hash === '#' + id) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
}
function route() {
  const id = location.hash.slice(1) || 'start';
  const catalog = id === 'module';
  $('#catalog').hidden = !catalog;
  $('#home').hidden = catalog;
  document.title = catalog ? 'Modulübersicht – Moduvate' : 'Moduvate – Modulare Software für dein Team';
  active(id);
  const target = sections.includes(id) ? $('#' + id) : $('#main');
  if (location.hash) {
    target.tabIndex = -1;
    target.focus({preventScroll:true});
  }
  if (catalog || id === 'start') window.scrollTo(0,0);
  else target.scrollIntoView();
}
window.addEventListener('hashchange', route);
window.addEventListener('scroll', () => {
  if ($('#home').hidden) return;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  active(atEnd ? 'faq' : sections.filter(id => $('#' + id).getBoundingClientRect().top <= 130).pop() || 'start');
}, {passive:true});
document.addEventListener('click', e => {
  const link = e.target.closest('a');
  if (link?.hash && link.hash === location.hash) route();
});
render();
initCalculator();
route();
