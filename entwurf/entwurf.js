const form = document.querySelector('.demo-form');
const status = form.querySelector('[role="status"]');

form.addEventListener('submit', event => {
  event.preventDefault();
  status.textContent = 'Demo-Anfrage in der Vorschau geprüft. Es wurde nichts versendet.';
  status.hidden = false;
});

form.querySelector('button').disabled = false;
