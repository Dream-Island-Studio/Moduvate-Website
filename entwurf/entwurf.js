const form = document.querySelector('.demo-form');
const status = form.querySelector('[role="status"]');

form.addEventListener('submit', event => {
  event.preventDefault();
  status.textContent = 'Demo-Anfrage in der Vorschau geprüft. Es wurde nichts versendet.';
  status.hidden = false;
});

form.querySelector('button').disabled = false;

const quiz = document.querySelector('.sign-quiz');
const quizStatus = quiz.querySelector('[role="status"]');

quiz.addEventListener('submit', event => {
  event.preventDefault();
  const correct = new FormData(quiz).get('zeichen') === 'glasses';
  quizStatus.textContent = correct
    ? 'Richtig. Das Zeichen schreibt eine Schutzbrille vor.'
    : 'Schaut noch einmal auf das Symbol. Welche Schutzausrüstung ist zu sehen?';
  quizStatus.hidden = false;
});

quiz.addEventListener('change', () => {
  quizStatus.hidden = true;
});

quiz.querySelector('button').disabled = false;
