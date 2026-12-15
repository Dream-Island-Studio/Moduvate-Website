import {groups, modules} from './modules.js';
import {initPlanner} from './planner.js';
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
  if (!$('.lesson')) $('.dismiss').focus();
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
  A02: ['Arbeitsschutz im Lager', '6 von 8 abgeschlossen', 75],
  F01: ['Dein erstes Projekt', '2 von 3 Lektionen', 67],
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
      <div class="row"><span>${demo[1]}</span><b>${demo[2].toLocaleString("de-DE")} %</b></div>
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
  <p>Der Pinguin, die Berglandschaft und die Fotos in den Beispielen wurden mit OpenAI ImageGen erstellt. Die Personen und Szenen sind fiktiv. Eigene Logos werden nur lokal angezeigt.</p>
  <p>Die drei Themenillustrationen, Icons und Balkengrafiken entstanden mit VectorCraft. Die Wortmarke stammt von Moduvate.</p>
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

const participants = [
  ['Anna Berg', true], ['Ben Kaya', false], ['Carla Roth', true], ['David Lang', true],
  ['Elif Meier', true], ['Jonas Stern', false], ['Lina Wolf', true], ['Noah Braun', true],
];
function filterRecords(filter) {
  for (const button of document.querySelectorAll('[data-filter]')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  }
  $('#records').innerHTML = participants.filter(([, done]) => filter === 'all' || !done)
    .map(([name, done]) => `<div class="row"><span>${name}</span>${done
      ? '<span class="done">' + icon('check') + 'Erledigt</span>'
      : '<span class="status">Offen</span>'}</div>`).join('');
}
for (const button of document.querySelectorAll('[data-filter]')) {
  button.onclick = () => filterRecords(button.dataset.filter);
}
filterRecords('all');

const checkAnswer = $('#checkAnswer');
const quiz = $('.quiz fieldset');
quiz.onchange = () => {
  checkAnswer.disabled = false;
  $('#feedback').textContent = '';
};
checkAnswer.onclick = () => {
  if (quiz.disabled) {
    $('#continuePath').hidden = true;
    quiz.disabled = false;
    quiz.querySelector(':checked').checked = false;
    checkAnswer.disabled = true;
    checkAnswer.textContent = 'Antwort prüfen';
    $('#feedback').textContent = '';
    quiz.querySelector('input').focus();
    return;
  }
  const correct = quiz.querySelector(':checked').value === 'side';
  $('#feedback').textContent = correct
    ? 'Richtig! Seitliches Tageslicht verringert Blendung und Spiegelungen auf dem Bildschirm.'
    : 'Versuch es noch einmal. Licht von vorn kann blenden, Licht von hinten spiegelt sich oft im Bildschirm.';
  if (correct) {
    earnStar(1);
    $('#feedback').textContent += ' Du hast den Stern für diese Station verdient.';
    $('#continuePath').hidden = false;
    quiz.disabled = true;
    checkAnswer.textContent = 'Noch einmal üben';
  }
};

// A station earns one star, even if it is replayed.
const stars = new Set();
const stations = ['Im Lager','Am Bildschirm','Im Projekt'];
function playStation(index) {
  if (index === 0) drawLesson();
  if (index === 1) {
    if (location.hash === '#lernen') route();
    else location.hash = 'lernen';
    requestAnimationFrame(() => {
      $('.quiz').scrollIntoView({block:'center'});
      (quiz.disabled ? checkAnswer : quiz.querySelector('input')).focus({preventScroll:true});
    });
  }
  if (index === 2) $('#tryCourse').click();
}
function updatePath() {
  const count = stars.size;
  const done = count === stations.length;
  $('#score').textContent = count + '/3';
  $('#starsText').textContent = done ? 'Alle drei Sterne gesammelt!' : count + ' von 3 Sternen';
  $('.path-status progress').value = count;
  $('#trailSummary').textContent = done
    ? 'Geschafft! Du hast den Lernpfad abgeschlossen. Du kannst jede Station erneut spielen.'
    : 'Starte, wo du möchtest. Für jede gelöste Station erhältst du einen Stern.';
  $('#startPath').innerHTML = done ? icon('prize') + 'Ergebnis ansehen'
    : icon('play') + (count ? 'Weiterspielen' : 'Demo spielen');
  document.querySelectorAll('.levels button').forEach((el, i) => {
    const earned = stars.has(i);
    el.classList.toggle('earned', earned);
    el.setAttribute('aria-label', stations[i] + (earned ? ', Stern erhalten' : ', spielen'));
    el.lastElementChild.outerHTML = icon(earned ? 'star' : 'arrow');
    const stage = document.querySelectorAll('.stage')[i];
    stage.classList.toggle('earned', earned);
    stage.innerHTML = earned ? icon('star') + 'Gelöst' : 'Station ' + (i + 1);
  });
}
function earnStar(index) {
  stars.add(index);
  updatePath();
}
function continuePath() {
  const next = stations.findIndex((_, i) => !stars.has(i));
  if (next >= 0) playStation(next);
  else if (location.hash === '#lernpfad') route();
  else location.hash = 'lernpfad';
}
$('#startPath').onclick = continuePath;
for (const el of document.querySelectorAll('[data-station]')) {
  el.onclick = () => playStation(Number(el.dataset.station));
}
$('#continuePath').onclick = continuePath;
updatePath();

// The training and its record are fictional and last only until reload.
const training = {
  de: {
    title: 'Arbeitsschutz im Lager', again: 'Demo wiederholen', next: 'Weiter', ready: 'Demo abschließen',
    caption: 'KI-generiertes Bild', prompt: 'Frage',
    picture: 'Ein Karton steht zwischen den gelben Markierungen eines Gehwegs.',
    label: 'Demo als Ben Kaya', finish: 'Stern für die Unterweisung verdient!', path: 'Zum Lernpfad',
    summary: 'Ben Kaya ist jetzt in der Teamübersicht als erledigt markiert. Nur noch ein Nachweis fehlt.',
    note: 'Das ist eine Vorschau und kein gültiger Schulungsnachweis.',
    team: 'Teamübersicht ansehen',
    questions: [
      {
        title: 'Was fällt dir im Bild auf?',
        answers: ['Ein Karton blockiert den Gehweg.', 'Der markierte Gehweg ist frei.'],
        correct: 0,
        hint: 'Schau zwischen die beiden gelben Linien. Ist der Weg durchgehend frei?',
        reason: 'Richtig! Auch ein einzelner Karton auf dem Gehweg kann zur Stolperfalle werden.',
      },
      {
        title: 'Wo gehört eine Lieferung hin?',
        answers: ['An den Rand des Gehwegs.', 'Auf die vorgesehene Abstellfläche.'],
        correct: 1,
        hint: 'Auch der Rand des Gehwegs muss frei bleiben. Versuche es noch einmal.',
        reason: 'Genau. Abstellflächen halten die markierten Wege für alle frei.',
      },
    ],
  },
  en: {
    title: 'Warehouse safety', again: 'Repeat demo', next: 'Continue', ready: 'Complete demo',
    caption: 'AI-generated image', prompt: 'Question',
    picture: 'A box stands between the yellow lines of a pedestrian walkway.',
    label: 'Demo as Ben Kaya', finish: 'Training complete! You earned a star.', path: 'Learning path',
    summary: 'Ben Kaya is now marked as done in the team overview. Only one record is still missing.',
    note: 'This example is not valid proof of training.',
    team: 'View team overview',
    questions: [
      {
        title: 'What do you notice in the picture?',
        answers: ['A box is blocking the walkway.', 'The marked walkway is clear.'],
        correct: 0,
        hint: 'Look between the two yellow lines. Is the whole walkway clear?',
        reason: 'Correct! Even a single box on the walkway can be a tripping hazard.',
      },
      {
        title: 'Where should a delivery be placed?',
        answers: ['Along the edge of the walkway.', 'In the designated storage area.'],
        correct: 1,
        hint: 'The edge of the walkway must stay clear too. Try again.',
        reason: 'Exactly. Designated storage areas keep marked walkways clear for everyone.',
      },
    ],
  },
};
let language = 'de';
let step = 0;
let choice = null;

function drawLesson() {
  const copy = training[language];
  const question = copy.questions[step];
  const correct = question && choice === question.correct;
  const total = copy.questions.length;
  const completed = correct ? step + 1 : step;
  const last = step === total - 1;
  const body = question ? `
    <div class="row"><strong>${copy.prompt} ${step + 1} / ${total}</strong><span>${completed / total * 100} %</span></div>
    <progress max="${total}" value="${completed}" aria-label="${copy.title}"></progress>
    <figure>
      <img src="assets/lager.webp" width="1536" height="1024" alt="${copy.picture}">
      <figcaption>${copy.caption}</figcaption>
    </figure>
    <fieldset>
      <legend>${question.title}</legend>
      ${question.answers.map((answer,i) =>
        `<button class="answer" data-option="${i}" aria-pressed="${choice === i}" ${correct ? 'disabled' : ''}>${answer}${choice === i ? icon(correct ? 'tick' : 'close') : ''}</button>`
      ).join('')}
    </fieldset>
    <p role="status" id="lessonFeedback">${choice === null ? '' : correct ? question.reason : question.hint}</p>
    ${correct ? `<button class="btn primary" id="nextStep">${last ? copy.ready : copy.next} ${icon('arrow')}</button>` : ''}
  ` : `
    <div class="done">${icon('award')} <strong>${copy.finish}</strong></div>
    <p>${copy.summary}</p>
    <p>${copy.note}</p>
    <a class="btn primary" href="#unterweisungen">${copy.team} ${icon('arrow')}</a>
    <a class="more" href="#lernpfad">${copy.path} ${icon('arrow')}</a>
    <button class="more" id="repeatLesson">${icon('reset')} ${copy.again}</button>
  `;
  show(`<div class="lesson" lang="${language}">
    <div class="filters" role="group" aria-label="Sprache / Language">
      <button lang="de" data-language="de" aria-pressed="${language === 'de'}">DE</button>
      <button lang="en" data-language="en" aria-pressed="${language === 'en'}">EN</button>
    </div>
    <span class="eyebrow">${copy.label}</span>
    <h2 tabindex="-1" id="title">${copy.title}</h2>
    ${body}
  </div>`);
  for (const button of dialog.querySelectorAll('[data-language]')) {
    button.onclick = () => {
      language = button.dataset.language;
      drawLesson();
      dialog.querySelector('[aria-pressed=true]').focus();
    };
  }
  for (const button of dialog.querySelectorAll('[data-option]')) {
    button.onclick = () => {
      choice = Number(button.dataset.option);
      drawLesson();
      const next = $('#nextStep');
      const focusTarget = next || dialog.querySelector('[data-option][aria-pressed=true]');
      focusTarget.setAttribute('aria-describedby', 'lessonFeedback');
      focusTarget.focus();
      dialog.querySelector('[role=status]').scrollIntoView({block:'nearest'});
    };
  }
  if (!question) $('#repeatLesson').onclick = () => {
    resetTraining();
    drawLesson();
  };
  if (correct) $('#nextStep').onclick = () => {
    step++;
    choice = null;
    if (last) setCompleted(true);
    drawLesson();
  };
  $('#title').focus({preventScroll:true});
  dialog.scrollTop = 0;
}

function setCompleted(done) {
  const ben = participants.find(([name]) => name === 'Ben Kaya');
  ben[1] = done;
  const count = participants.filter(([,complete]) => complete).length;
  const total = participants.length;
  const percent = Math.round(count / total * 1000) / 10;
  const label = count + ' von ' + total + ' abgeschlossen';
  $('.completion span').textContent = label;
  $('.completion strong').textContent = percent.toLocaleString('de-DE') + ' %';
  $('#unterweisungen progress').value = count;
  $('[data-filter=open]').textContent = 'Offen (' + (total-count) + ')';
  examples.A02 = ['Arbeitsschutz im Lager', label, percent];
  $('#unterweisungen .copy > p').textContent = done
    ? 'Ben Kaya hat die Beispielunterweisung abgeschlossen. Filtere die Liste nach offenen Nachweisen, um zu sehen, wen du noch erinnern müsstest.'
    : originalIntro;
  $('#unterweisungen [data-lesson]').innerHTML = done
    ? icon('award') + 'Ergebnis ansehen' : icon('play') + 'Als Ben starten';
  if (done) earnStar(0);
  else {
    stars.delete(0);
    updatePath();
  }
  $('.proof').hidden = !done;
  if (done) {
    const record = [
      'MODUVATE · DEMO · KEIN GÜLTIGER SCHULUNGSNACHWEIS',
      'Fiktive Person: Ben Kaya', 'Beispielkurs: Arbeitsschutz im Lager',
      'Sprache: ' + language.toUpperCase(), 'Wissensfragen: 2 von 2 gelöst',
      'Abgeschlossen am ' + new Date().toLocaleString('de-DE'),
      'Diese Datei dient ausschließlich zur Veranschaulichung der Produktvorschau.',
    ].join('\n');
    $('#proofFile').href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(record);
  } else $('#proofFile').removeAttribute('href');
  filterRecords('all');
}

const originalIntro = $('#unterweisungen .copy > p').textContent;
for (const button of document.querySelectorAll('[data-lesson]')) {
  button.onclick = drawLesson;
}
function resetTraining() {
  step = 0;
  choice = null;
  setCompleted(false);
}
$('#resetLesson').onclick = () => {
  resetTraining();
  $('#unterweisungen [data-lesson]').focus();
  notify('Demo zurückgesetzt');
};

$('#tryCourse').onclick = () => {
  show(`<span class="tag">Beispielkurs · Lektion 2</span>
    <h2 id="title">Team einladen</h2>
    <p>Emma soll Aufgaben in deinem Projekt anlegen und bearbeiten. Die Abrechnung und die Zugriffsrechte verwaltest du selbst.</p>
    <fieldset>
      <legend>Welche Rolle gibst du Emma?</legend>
      <button class="answer" data-role="guest">Gast · Nur lesen</button>
      <button class="answer" data-role="member">Mitglied · Aufgaben bearbeiten</button>
      <button class="answer" data-role="admin">Admin · Alle Rechte</button>
    </fieldset>
    <p role="status" id="courseFeedback"></p>
    <button class="btn primary" id="backToCourse" hidden>Zum Kursinhalt ${icon('arrow')}</button>
    <a class="more" id="coursePath" href="#lernpfad" hidden>Zum Lernpfad ${icon('arrow')}</a>`);
  const feedback = {
    guest: 'Als Gast kann Emma nur mitlesen. Wähle eine Rolle, mit der sie auch Aufgaben anlegen kann.',
    member: 'Genau! Als Mitglied kann Emma Aufgaben bearbeiten. Die Verwaltung bleibt bei dir.',
    admin: 'Als Admin könnte Emma auch die Abrechnung ändern. Welche Rolle reicht für ihre Aufgaben aus?',
  };
  const roles = dialog.querySelectorAll('[data-role]');
  for (const option of roles) option.onclick = () => {
    for (const other of roles) other.setAttribute('aria-pressed',String(other === option));
    $('#courseFeedback').textContent = feedback[option.dataset.role];
    const correct = option.dataset.role === 'member';
    $('#backToCourse').hidden = !correct;
    $('#coursePath').hidden = !correct;
    if (correct) {
      earnStar(2);
      $('#courseFeedback').textContent += ' Stern für die Kundenakademie verdient!';
    }
    $('#courseFeedback').scrollIntoView({block:'nearest'});
  };
  $('#backToCourse').onclick = () => {
    dialog.close();
    $('.course details').open = true;
    $('.course summary').focus();
  };
};

const sections = ['start','individuell','lernpfad','unterweisungen','lernen','kundenakademie','bildung','rechner','faq'];
function active(id) {
  if (['unterweisungen','lernen','kundenakademie'].includes(id)) id = 'lernpfad';
  for (const link of nav.children) {
    if (link.hash === '#' + id) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
}
function route() {
  const id = location.hash === '#ablauf' ? 'unterweisungen' : location.hash.slice(1) || 'start';
  const catalog = id === 'module';
  $('#catalog').hidden = !catalog;
  $('#home').hidden = catalog;
  document.title = catalog ? 'Modulübersicht – Moduvate' : 'Moduvate – Spielerisch lernen und eigene Lernwelten gestalten';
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
initPlanner();
route();
