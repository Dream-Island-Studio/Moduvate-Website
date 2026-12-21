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
  quizStatus.textContent = correct
    ? 'Richtig! Hier ist Augenschutz vorgeschrieben.'
    : 'Noch nicht ganz. Was schützt die abgebildete Brille? Versucht es noch einmal.';
  quizStatus.hidden = false;
});

quiz.addEventListener('change', () => {
  quizStatus.hidden = true;
});

quiz.querySelector('button').disabled = false;
