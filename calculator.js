const currency = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const integer = new Intl.NumberFormat('de-DE');

export function parseField(name, raw) {
  const count = ['people', 'tools'].includes(name);
  const max = { people: 100000, tools: 1000, price: 10000, budget: 100000, minutes: 10080, setup: 100000000 }[name];
  const value = Number(raw.trim().replace(',', '.'));
  const pattern = count ? /^\d+$/ : /^\d+(?:[,.]\d{1,2})?$/;
  if (!pattern.test(raw.trim()) || value < Number(count) || value > max) {
    return { error: count
      ? 'Gib eine ganze Zahl von 1 bis ' + integer.format(max) + ' ein.'
      : 'Gib 0 bis ' + integer.format(max) + ' mit höchstens zwei Nachkommastellen ein.' };
  }
  return { value };
}

// Compare whole cents to avoid showing negative zero for equal amounts.
export function compare({people, tools, price, budget, setup, minutes}) {
  const old = people * tools * Math.round(price * 100);
  const planned = people * Math.round(budget * 100);
  const monthly = old - planned;
  const yearly = monthly * 12 - Math.round(setup * 100);
  return {old, planned, monthly, yearly, hours: people * minutes * 52 / 60};
}

export function initCalculator() {
  const el = id => document.getElementById(id);
  const form = el('costs');
  const money = n => currency.format(Math.abs(n) / 100);
  function update() {
    const data = {};
    let valid = true;
    for (const field of form.querySelectorAll('input')) {
      const {value, error} = parseField(field.name, field.value);
      el(field.name + '-error').textContent = error || '';
      field.setAttribute('aria-invalid', String(!!error));
      if (error) valid = false;
      data[field.name] = value;
    }
    el('invalid').hidden = valid;
    el('resultData').hidden = !valid;
    if (!valid) return;
    const {old, planned, monthly, yearly, hours} = compare(data);
    el('verdict').textContent = yearly < 0 ? 'Mehrkosten im ersten Jahr' :
      yearly === 0 ? 'Kostengleich im ersten Jahr' : 'Mögliche Ersparnis im ersten Jahr';
    el('yearly').textContent = money(yearly);
    el('yearly').classList.toggle('loss', yearly < 0);
    el('monthly').textContent = monthly === 0 ? 'Gleiche laufende Kosten' :
      money(monthly) + (monthly < 0 ? ' mehr' : ' weniger') + ' pro Monat vor Umstellungskosten';
    el('hours').hidden = hours === 0;
    el('hours').textContent = 'Zeitgewinn im Team pro Jahr: ' +
      hours.toLocaleString('de-DE', {maximumFractionDigits: 2}) + ' Stunden';
    el('old').textContent = money(old);
    el('planned').textContent = money(planned);
    const max = Math.max(old, planned, 1);
    el('oldBar').style.width = old / max * 100 + '%';
    el('newBar').style.width = planned / max * 100 + '%';
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', event => {
    event.preventDefault();
    for (const field of form.querySelectorAll('input')) field.value = field.defaultValue;
    update();
  });
  el('extras').addEventListener('toggle', event => {
    if (event.target.querySelector('[aria-invalid=true]')) event.target.open = true;
  });
  update();
}
