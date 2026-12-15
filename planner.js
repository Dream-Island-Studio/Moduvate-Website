const plans = {
  safety: {
    audience: 'Lagerteam', title: 'Sicher im Lager', image: 'mobil',
    lessons: ['Wege und Markierungen', 'Gefahren erkennen', 'Praktische Abnahme'],
  },
  onboarding: {
    audience: 'Neue Mitarbeitende', title: 'Dein erster Tag', image: 'mobil',
    lessons: ['Dein Team kennenlernen', 'Abläufe vor Ort', 'Erste Aufgabe meistern'],
  },
  academy: {
    audience: 'Kundinnen und Kunden', title: 'Dein erstes Projekt', image: 'akademie',
    lessons: ['Arbeitsbereich einrichten', 'Team einladen', 'Aufgaben verteilen'],
  },
  education: {
    audience: 'Schüler und Studierende', title: 'Fit für die Prüfung', image: 'lernpfad',
    lessons: ['Vorwissen testen', 'Lernkarten üben', 'Probeklausur lösen'],
  },
  own: {
    audience: 'Deine Zielgruppe', title: 'Dein eigener Kurs', image: 'lernpfad',
    lessons: ['Lernziel festlegen', 'Praxisbeispiel bearbeiten', 'Wissen überprüfen'],
  },
};

export function projectBrief({name, plan, focus, accent, logo, options, notes}) {
  return [
    'MODUVATE · PROJEKTBRIEFING', '',
    'Akademie – ' + (name || 'Name noch offen'),
    'Einsatzbereich – ' + focus,
    'Zielgruppe – ' + plan.audience,
    'Akzentfarbe – ' + accent,
    'Eigenes Logo – ' + (logo ? 'vorgesehen, separat bereitzustellen' : 'noch offen'),
    '', 'MÖGLICHER LERNPFAD · ' + plan.title,
    ...plan.lessons.map((text, i) => (i + 1) + '. ' + text),
    '', 'GEWÜNSCHTE ANPASSUNGEN',
    ...(options.length ? options.map(text => '• ' + text) : ['Noch offen']),
    '', 'WEITERE ANFORDERUNGEN', notes || 'Noch offen',
    '', 'Planungsentwurf aus der Moduvate-Vorschau. Machbarkeit und Kosten sind offen.',
    'Es wurde keine Anfrage versendet.',
  ].join('\n');
}

export function initPlanner() {
  const $ = selector => document.querySelector(selector);
  const scope = $('#individuell');
  const useCase = $('#useCase');
  const logo = $('#localLogo');
  const picker = $('#logoUpload');
  const hint = $('#logoHint');
  const remove = $('#clearLogo');
  const preview = $('.preview');
  const download = $('#briefFile');
  let logoURL;
  const courseFields = [...document.querySelectorAll('#courseFields input')];
  const courseEdits = new Map();

  function loadCourse() {
    const plan = plans[useCase.value];
    const defaults = [plan.audience, plan.title, ...plan.lessons];
    const edits = courseEdits.get(useCase.value) || [];
    courseFields.forEach((field, i) => {
      field.placeholder = defaults[i];
      field.value = edits[i] || '';
    });
    $('#previewPhoto').src = 'assets/' + plan.image + '.webp';
  }

  function update() {
    const name = $('#academyName').value.trim();
    const accent = scope.querySelector('input[name=accent]:checked').value;
    const [audience, title, ...lessons] = courseFields.map(input => input.value.trim() || input.placeholder);
    const plan = {audience, title, lessons};
    $('#previewName').textContent = name || 'Deine Akademie';
    preview.dataset.accent = accent;
    $('#audience').textContent = audience;
    $('#sampleTitle').textContent = title;
    $('#samplePlan').replaceChildren(...lessons.map((text, i) => {
      const row = document.createElement('div');
      const index = document.createElement('span');
      index.textContent = i + 1;
      row.append(index, text);
      return row;
    }));
    const options = [...scope.querySelectorAll('input[type=checkbox]:checked')].map(box => box.value);
    const brief = projectBrief({
      name, plan, focus: useCase.selectedOptions[0].textContent,
      accent, logo: !!logoURL, options, notes: $('#notes').value.trim(),
    });
    download.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(brief);
  }

  scope.addEventListener('input', event => {
    if (event.target === useCase) return;
    if (courseFields.includes(event.target)) {
      courseEdits.set(useCase.value, courseFields.map(field => field.value));
    }
    update();
  });
  useCase.addEventListener('change', () => {
    loadCourse();
    if (useCase.value === 'own') $('#courseFields').open = true;
    update();
  });
  picker.onchange = async () => {
    const file = picker.files[0];
    if (!file) return;
    if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      hint.textContent = 'Wähle eine PNG-, JPG- oder WebP-Datei bis 2 MB.';
      picker.value = '';
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
    } catch {
      URL.revokeObjectURL(url);
      if (picker.files[0] === file) {
        hint.textContent = 'Bild nicht lesbar. Bitte wähle eine andere Datei.';
        picker.value = '';
      }
      return;
    }
    if (picker.files[0] !== file) return URL.revokeObjectURL(url);
    if (logoURL) URL.revokeObjectURL(logoURL);
    logoURL = url;
    logo.src = url;
    logo.hidden = remove.hidden = false;
    $('#brandMark').hidden = true;
    hint.textContent = 'Logo nur zur Vorschau geladen. Es wird nicht übertragen.';
    update();
  };
  remove.onclick = () => {
    URL.revokeObjectURL(logoURL);
    logoURL = null;
    picker.value = '';
    logo.removeAttribute('src');
    logo.hidden = remove.hidden = true;
    $('#brandMark').hidden = false;
    hint.textContent = 'Das Logo bleibt in deinem Browser.';
    update();
    picker.focus();
  };
  loadCourse();
  update();
}
