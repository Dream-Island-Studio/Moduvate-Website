const form = document.querySelector('.demo-form');
const status = form.querySelector('[role="status"]');

form.addEventListener('submit', event => {
  event.preventDefault();
  status.textContent = 'Das Formular ist vollständig. In der Vorschau wird keine Anfrage verschickt.';
  status.hidden = false;
});

form.querySelector('button').disabled = false;

const quiz = document.querySelector('.sign-quiz');
const quizStatus = quiz.querySelector('[role="status"]');

quiz.addEventListener('submit', event => {
  event.preventDefault();
  const correct = new FormData(quiz).get('zeichen') === 'glasses';
  quizStatus.classList.toggle('incorrect', !correct);
  quizStatus.textContent = correct
    ? 'Richtig! Hier ist Augenschutz vorgeschrieben.'
    : 'Falsch! Was schützt die abgebildete Brille? Versucht es noch einmal.';
  quizStatus.hidden = false;
});

quiz.addEventListener('change', () => {
  quizStatus.hidden = true;
});

quiz.querySelector('button').disabled = false;

const tabList = document.querySelector('.module-tabs');
const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

function showModule(index) {
  tabs.forEach((tab, i) => {
    const active = i === index;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[i].hidden = !active;
  });
}

tabs.forEach((tab, index) => {
  const panel = panels[index];
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.addEventListener('click', () => showModule(index));
  tab.addEventListener('keydown', event => {
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    showModule(next);
    tabs[next].focus();
  });
});

showModule(0);
tabList.hidden = false;
