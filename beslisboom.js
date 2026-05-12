/* ============================================
   CheckjeGebrek — Beslisboom
   ============================================ */

const TREE = {

  /* ---- Stap 0: Huursoort kwalificatie ---- */
  huursoort: {
    tag: 'Stap 1 van 6',
    progress: 8,
    question: 'Wat betaal je per maand aan kale huur?',
    subtext: 'Kijk in je huurcontract naar de "kale huurprijs" — dus zonder servicekosten, gas, water en licht. De grenzen worden jaarlijks geïndexeerd; check huurcommissie.nl voor het actuele bedrag.',
    options: [
      {
        icon: '🏘️',
        text: 'Sociale huur of middenhuur — kale huurprijs t/m €1.228,07/maand',
        next: 'start',
        data: { sector: 'sociaal' }
      },
      {
        icon: '🏙️',
        text: 'Vrije sector — kale huurprijs boven €1.228,07/maand',
        next: 'start',
        data: { sector: 'vrij' }
      },
      {
        icon: '❓',
        text: 'Ik weet mijn huurprijs niet precies',
        next: 'huursoort_uitleg',
        data: {}
      },
    ]
  },

  huursoort_uitleg: {
    tag: 'Hulp bij huursoort',
    progress: 8,
    question: 'Zo bepaal je jouw huursoort',
    subtext: 'De kale huurprijs staat op je huurcontract, meestal als "huurprijs" of "basishuur". Servicekosten (schoonmaak, internet, beheer) tellen niet mee. Huur je een kamer in een studentenhuis? Dan val je altijd onder sociale huur, ongeacht de huurprijs.',
    options: [
      {
        icon: '🏘️',
        text: 'Mijn huurprijs is €1.228,07 of minder per maand (sociale huur of middenhuur)',
        next: 'start',
        data: { sector: 'sociaal' }
      },
      {
        icon: '🏙️',
        text: 'Mijn huurprijs is meer dan €1.228,07 per maand (vrije sector)',
        next: 'start',
        data: { sector: 'vrij' }
      },
      {
        icon: '🚪',
        text: 'Ik huur een kamer in een erkend studentenhuis (onzelfstandige woonruimte)',
        next: 'start',
        data: { sector: 'sociaal' }
      },
    ]
  },

  /* ---- Stap 1: Type gebrek ---- */
  start: {
    tag: 'Stap 2 van 6',
    progress: 20,
    question: 'Wat voor gebrek heeft jouw huurwoning?',
    subtext: 'Kies de categorie die het best past bij jouw situatie.',
    options: [
      { icon: '🍄', text: 'Schimmel of vochtproblemen',                        next: 'is_urgent', data: { type: 'schimmel', cat: 'A' } },
      { icon: '💧', text: 'Lekkage (dak of leidingen)',                         next: 'is_urgent', data: { type: 'lekkage',  cat: 'A' } },
      { icon: '🔥', text: 'Kapotte verwarming of CV-ketel',                     next: 'is_urgent', data: { type: 'verwarming', cat: 'A' } },
      { icon: '🐀', text: 'Ongedierte (ratten, kakkerlakken)',                  next: 'is_urgent', data: { type: 'ongedierte', cat: 'A' } },
      { icon: '⚡', text: 'Elektrische problemen of gevaarlijke bedrading',     next: 'is_urgent', data: { type: 'elektra',  cat: 'A' } },
      { icon: '🚿', text: 'Leidingwater, toilet of sanitair kapot',             next: 'is_urgent', data: { type: 'sanitair', cat: 'B' } },
      { icon: '🔑', text: 'Slot, deur of raam kapot',                           next: 'is_urgent', data: { type: 'slot',     cat: 'B' } },
      { icon: '🎨', text: 'Schilderwerk, kozijnen of esthetisch onderhoud',     next: 'is_urgent', data: { type: 'esthetisch', cat: 'C' } },
    ]
  },

  /* ---- Stap 2: Spoed? ---- */
  is_urgent: {
    tag: 'Stap 3 van 6',
    progress: 35,
    question: 'Is er sprake van een spoedsituatie?',
    subtext: 'Denk aan: direct gevaar voor gezondheid, grote waterschade, onbewoonbaarheid of een gaslek.',
    options: [
      {
        icon: '🚨',
        text: 'Ja — er is direct gevaar of grote acute schade',
        next: (ctx) => ctx.sector === 'vrij' ? 'outcome_urgent_vrij' : 'outcome_urgent',
        data: { urgent: true }
      },
      {
        icon: '⏳',
        text: 'Nee — vervelend maar niet direct gevaarlijk',
        next: 'gemeld',
        data: { urgent: false }
      },
    ]
  },

  /* ---- Stap 3: Al gemeld? ---- */
  gemeld: {
    tag: 'Stap 4 van 6',
    progress: 52,
    question: 'Heb je het gebrek al bij de verhuurder gemeld?',
    subtext: 'Een mondelinge melding of WhatsApp-bericht telt juridisch niet. Alleen schriftelijk (e-mail of brief) telt mee.',
    options: [
      { icon: '✉️', text: 'Ja, schriftelijk (e-mail of brief)',           next: 'wanneer',              data: { gemeld: 'schriftelijk' } },
      { icon: '📱', text: 'Ja, maar alleen mondeling of via WhatsApp',    next: 'outcome_schriftelijk', data: { gemeld: 'mondeling' } },
      { icon: '❌', text: 'Nee, nog niet gemeld',                         next: 'outcome_eerst_melden', data: { gemeld: 'nee' } },
    ]
  },

  /* ---- Stap 4: Wanneer gemeld? ---- */
  wanneer: {
    tag: 'Stap 5 van 6',
    progress: 70,
    question: 'Hoe lang geleden heb je het schriftelijk gemeld?',
    subtext: 'De verhuurder heeft doorgaans 6 weken de tijd om een gebrek te verhelpen (art. 7:206 BW).',
    options: [
      { icon: '📅', text: 'Minder dan 2 weken geleden',   next: 'outcome_wachten',  data: { termijn: 'kort' } },
      { icon: '📅', text: '2 tot 6 weken geleden',         next: 'reactie',          data: { termijn: 'midden' } },
      { icon: '📅', text: 'Meer dan 6 weken geleden',      next: 'reactie_lang',     data: { termijn: 'lang' } },
    ]
  },

  /* ---- Stap 5a: Reactie verhuurder (2-6 weken) ---- */
  reactie: {
    tag: 'Stap 6 van 6',
    progress: 85,
    question: 'Heeft de verhuurder gereageerd of actie ondernomen?',
    subtext: '',
    options: [
      {
        icon: '✅',
        text: 'Ja, ze lossen het op — maar het is nog niet klaar',
        next: 'outcome_opvolgen',
        data: { reactie: 'positief' }
      },
      {
        icon: '🔇',
        text: 'Geen reactie of ze negeren het',
        next: 'outcome_herinnering',
        data: { reactie: 'geen' }
      },
      {
        icon: '🚫',
        text: 'Ze weigeren of zeggen dat het hun probleem niet is',
        next: (ctx) => ctx.sector === 'vrij' ? 'outcome_ingebrekestelling_vrij' : 'outcome_ingebrekestelling',
        data: { reactie: 'weigering' }
      },
    ]
  },

  /* ---- Stap 5b: Reactie verhuurder (>6 weken) ---- */
  reactie_lang: {
    tag: 'Stap 6 van 6',
    progress: 85,
    question: 'Wat heeft de verhuurder gedaan na meer dan 6 weken?',
    subtext: 'De wettelijke termijn is al verstreken.',
    options: [
      {
        icon: '⏳',
        text: 'Ze zijn er mee bezig maar het is nog niet klaar',
        next: (ctx) => ctx.sector === 'vrij' ? 'outcome_ingebrekestelling_vrij' : 'outcome_ingebrekestelling',
        data: { reactie: 'traag' }
      },
      {
        icon: '🔇',
        text: 'Niets — geen reactie of actie',
        next: (ctx) => ctx.sector === 'vrij' ? 'outcome_ingebrekestelling_lang_vrij' : 'outcome_ingebrekestelling_lang',
        data: { reactie: 'niks' }
      },
      {
        icon: '🚫',
        text: 'Ze weigeren het te repareren',
        next: (ctx) => ctx.sector === 'vrij' ? 'outcome_rechter_vrij' : 'outcome_huurcommissie',
        data: { reactie: 'weigering' }
      },
    ]
  },

  /* ============================================================
     UITKOMSTEN — SOCIAAL / MIDDENHUUR
     ============================================================ */

  outcome_urgent: {
    type: 'outcome', level: 'urgent', icon: '🚨',
    title: 'Spoedsituatie — direct actie vereist',
    subtitle: 'Er is sprake van acuut gevaar. Wacht niet.',
    steps: [
      'Bel de verhuurder of beheerder direct op en eis onmiddellijk herstel.',
      'Stuur tegelijk een urgente e-mail of schriftelijke noodmelding (voor bewijs).',
      'Is er gevaar voor de volksgezondheid (gaslek, ernstige schimmel, onveilig elektra)? Neem contact op met de gemeente of bel 14 + netnummer.',
      'Kan de woning niet veilig worden bewoond? De verhuurder is verplicht een oplossing te regelen.',
      'Als sociale huurder kun je ook een spoedklacht indienen bij de Huurcommissie.',
      'Schakel het Juridisch Loket in (0800-8020) voor direct advies.',
    ],
    actions: [
      { label: '📄 Maak een urgente brief', href: 'generator.html', primary: true },
      { label: '📞 Juridisch Loket: 0800-8020', href: '#', primary: false },
    ]
  },

  outcome_ingebrekestelling: {
    type: 'outcome', level: 'action', icon: '📬',
    title: 'Stuur een ingebrekestelling',
    subtitle: 'De verhuurder heeft de kans gehad. Formele actie is nu gepast.',
    steps: [
      'Stuur een officiële ingebrekestelling per aangetekende post én per e-mail.',
      'De verhuurder krijgt na ontvangst nog 6 weken om het gebrek te verhelpen.',
      'Gebruik onze generator voor een juridisch correcte brief met de juiste wetsartikelen.',
      'Reageert de verhuurder niet? Dan kun je als sociale huurder een klacht indienen bij de Huurcommissie (€25).',
    ],
    actions: [
      { label: '📄 Genereer ingebrekestelling', href: 'generator.html', primary: true },
      { label: 'ℹ️ Meer over de Huurcommissie', href: 'informatie.html#instanties', primary: false },
    ]
  },

  outcome_ingebrekestelling_lang: {
    type: 'outcome', level: 'action', icon: '⚠️',
    title: 'Ingebrekestelling + Huurcommissie',
    subtitle: 'De verhuurder heeft veel te lang niets gedaan.',
    steps: [
      'Stuur direct een ingebrekestelling per aangetekende post.',
      'Dien tegelijk (of daarna) een klacht in bij de Huurcommissie — dit kost jou als huurder slechts €25.',
      'Je hebt recht op huurverlaging vanwege verminderd huurgenot (art. 7:207 BW).',
      'Overweeg gratis advies bij het Juridisch Loket (0800-8020).',
    ],
    actions: [
      { label: '📄 Genereer ingebrekestelling', href: 'generator.html', primary: true },
      { label: 'ℹ️ Meer informatie', href: 'informatie.html', primary: false },
    ]
  },

  outcome_huurcommissie: {
    type: 'outcome', level: 'urgent', icon: '⚖️',
    title: 'Naar de Huurcommissie',
    subtitle: 'De verhuurder weigert te repareren. Als sociale huurder kun je officieel klagen.',
    steps: [
      'Stuur eerst een ingebrekestelling — dit is formeel vereist als voorbereiding.',
      'Dien daarna een klacht in bij de Huurcommissie (huurcommissie.nl) — kost huurders €25.',
      'Je kunt huurverlaging aanvragen vanwege onderhoudsgebreken (art. 7:257 BW).',
      'Negeert de verhuurder ook de Huurcommissie-uitspraak? Dan kun je naar de kantonrechter.',
      'Vraag gratis advies bij het Juridisch Loket: 0800-8020.',
    ],
    actions: [
      { label: '📄 Genereer ingebrekestelling', href: 'generator.html', primary: true },
      { label: '📞 Juridisch Loket: 0800-8020', href: '#', primary: false },
    ]
  },

  /* ============================================================
     UITKOMSTEN — VRIJE SECTOR
     ============================================================ */

  outcome_urgent_vrij: {
    type: 'outcome', level: 'urgent', icon: '🚨',
    title: 'Spoedsituatie — direct actie vereist',
    subtitle: 'Er is sprake van acuut gevaar. Wacht niet.',
    steps: [
      'Bel de verhuurder of beheerder direct op en eis onmiddellijk herstel.',
      'Stuur tegelijk een urgente e-mail of schriftelijke noodmelding (voor bewijs).',
      'Is er gevaar voor de volksgezondheid (gaslek, ernstige schimmel, onveilig elektra)? Neem contact op met de gemeente — zij kunnen handhaven via het Bouwbesluit, ook in de vrije sector.',
      'Als vrije sector huurder kun je niet naar de Huurcommissie, maar wel naar de kantonrechter voor spoedoplossing (kort geding).',
      'Schakel direct het Juridisch Loket in (0800-8020) voor advies over spoedprocedures.',
    ],
    actions: [
      { label: '📄 Maak een urgente brief', href: 'generator.html', primary: true },
      { label: '📞 Juridisch Loket: 0800-8020', href: '#', primary: false },
    ]
  },

  outcome_ingebrekestelling_vrij: {
    type: 'outcome', level: 'action', icon: '📬',
    title: 'Stuur een ingebrekestelling',
    subtitle: 'Als vrije sector huurder kun je niet naar de Huurcommissie — maar een ingebrekestelling heeft ook voor jou juridisch gewicht.',
    steps: [
      'Stuur een officiële ingebrekestelling per aangetekende post én per e-mail.',
      'De verhuurder krijgt na ontvangst nog 6 weken om het gebrek te verhelpen.',
      'Gebruik onze generator voor een juridisch correcte brief met de juiste wetsartikelen.',
      'Reageert de verhuurder niet? Dan zijn jouw vervolgopties: de kantonrechter (nakoming eisen via een kort geding) of de gemeente vragen om handhaving via het Bouwbesluit.',
      'Het Juridisch Loket (0800-8020) kan je gratis helpen met de vervolgstappen.',
    ],
    actions: [
      { label: '📄 Genereer ingebrekestelling', href: 'generator.html', primary: true },
      { label: 'ℹ️ Meer over vrije sector rechten', href: 'informatie.html#huursoort', primary: false },
    ]
  },

  outcome_ingebrekestelling_lang_vrij: {
    type: 'outcome', level: 'action', icon: '⚠️',
    title: 'Ingebrekestelling + overweeg de kantonrechter',
    subtitle: 'Als vrije sector huurder staat de Huurcommissie niet open — maar je hebt andere opties.',
    steps: [
      'Stuur direct een ingebrekestelling per aangetekende post.',
      'Als de verhuurder ook daarna niets doet, kun je naar de kantonrechter voor nakoming van het herstel (art. 7:206 lid 3 BW).',
      'Vraag de gemeente om handhaving via het Bouwbesluit — dit geldt ook in de vrije sector.',
      'Je kunt schadevergoeding eisen als het gebrek aantoonbaar schade heeft veroorzaakt (art. 7:208 BW).',
      'Vraag gratis advies bij het Juridisch Loket (0800-8020).',
    ],
    actions: [
      { label: '📄 Genereer ingebrekestelling', href: 'generator.html', primary: true },
      { label: 'ℹ️ Meer informatie', href: 'informatie.html#huursoort', primary: false },
    ]
  },

  outcome_rechter_vrij: {
    type: 'outcome', level: 'urgent', icon: '⚖️',
    title: 'Naar de kantonrechter',
    subtitle: 'De verhuurder weigert. Als vrije sector huurder is de kantonrechter jouw sterkste volgende stap.',
    steps: [
      'Stuur eerst een ingebrekestelling — dit is formeel vereist als voorbereiding op een rechtszaak.',
      'Schakel het Juridisch Loket in (0800-8020) voor gratis advies over de procedure.',
      'Je kunt via een kort geding bij de kantonrechter eisen dat de verhuurder het gebrek herstelt.',
      'Vraag de gemeente om handhaving via het Bouwbesluit — dit is een extra drukknop die ook voor de vrije sector werkt.',
      'Let op: als vrije sector huurder kun je in dit geval niet naar de Huurcommissie. De kantonrechter is de aangewezen route.',
    ],
    actions: [
      { label: '📄 Genereer ingebrekestelling', href: 'generator.html', primary: true },
      { label: '📞 Juridisch Loket: 0800-8020', href: '#', primary: false },
    ]
  },

  /* ============================================================
     UITKOMSTEN — SECTOR-NEUTRAAL (zelfde voor beide)
     ============================================================ */

  outcome_eerst_melden: {
    type: 'outcome', level: 'action', icon: '✉️',
    title: 'Eerste stap: meld het schriftelijk',
    subtitle: 'Zonder schriftelijke melding kun je later geen juridische stappen zetten.',
    steps: [
      'Stuur vandaag een e-mail of brief naar de verhuurder met een duidelijke omschrijving van het gebrek.',
      'Noem: datum, adres huurwoning, wat het gebrek is en hoe lang het al speelt.',
      'Vraag om schriftelijke bevestiging van ontvangst en geef een redelijke hersteltermijn (2-4 weken bij normale gebreken).',
      'Bewaar een kopie van je melding — dit is je bewijs voor eventuele vervolgstappen.',
    ],
    actions: [
      { label: '📄 Maak een meldingsbrief', href: 'generator.html', primary: true },
    ]
  },

  outcome_schriftelijk: {
    type: 'outcome', level: 'action', icon: '📝',
    title: 'Bevestig je melding schriftelijk',
    subtitle: 'Mondelinge meldingen tellen juridisch niet mee. Zet het vandaag op papier.',
    steps: [
      'Stuur vandaag een e-mail of brief naar de verhuurder.',
      'Schrijf: "Ter bevestiging van ons gesprek op [datum] meld ik hierbij schriftelijk het volgende gebrek..."',
      'Geef een redelijke hersteltermijn (4-6 weken voor normale gebreken).',
      'Bewaar alle communicatie — dit is jouw bewijs.',
    ],
    actions: [
      { label: '📄 Maak een bevestigingsbrief', href: 'generator.html', primary: true },
    ]
  },

  outcome_wachten: {
    type: 'outcome', level: 'wait', icon: '⏳',
    title: 'Wacht de redelijke termijn af',
    subtitle: 'Goed bezig — je melding staat schriftelijk. Geef de verhuurder ruimte.',
    steps: [
      'Je hebt het gemeld. Dat is de belangrijkste eerste stap.',
      'Geef de verhuurder een redelijke termijn: 4-6 weken voor gewone gebreken.',
      'Noteer de datum van je melding en de deadline in je agenda.',
      'Reageert de verhuurder niet of verloopt de termijn zonder resultaat? Stuur dan een herinnering of direct een ingebrekestelling.',
    ],
    actions: [
      { label: '📄 Bereid een ingebrekestelling voor', href: 'generator.html', primary: false },
    ]
  },

  outcome_opvolgen: {
    type: 'outcome', level: 'good', icon: '✅',
    title: 'Goede ontwikkeling — verhuurder is bezig',
    subtitle: 'Blijf het opvolgen en stel een concrete deadline.',
    steps: [
      'Vraag schriftelijk om een concrete datum waarop het gebrek volledig opgelost is.',
      'Houd alle communicatie bij als bewijs.',
      'Verlopen de afgesproken datum zonder resultaat? Dan stuur je een ingebrekestelling.',
      'Blijf vriendelijk maar duidelijk — schrijf alles op.',
    ],
    actions: [
      { label: '📄 Klaar voor een ingebrekestelling', href: 'generator.html', primary: false },
    ]
  },

  outcome_herinnering: {
    type: 'outcome', level: 'action', icon: '🔔',
    title: 'Stuur een herinnering',
    subtitle: 'De verhuurder heeft niet gereageerd. Een herinnering is de volgende stap.',
    steps: [
      'Stuur een korte herinneringsmail: "Op [datum] heb ik het gebrek gemeld. Ik heb nog geen reactie ontvangen."',
      'Stel een nieuwe duidelijke deadline: reageer uiterlijk binnen 2 weken.',
      'Reageren ze ook hierop niet? Dan is een officiële ingebrekestelling de volgende stap.',
    ],
    actions: [
      { label: '📄 Maak een herinneringsbrief', href: 'generator.html', primary: true },
    ]
  },
};

/* ============================================================
   State & Rendering
   ============================================================ */
let history = [];
let context = {};

function render(nodeId) {
  const node = TREE[nodeId];
  if (!node) return;
  const container = document.getElementById('beslisboom');
  if (!container) return;

  if (node.type === 'outcome') {
    container.innerHTML = renderOutcome(node);
  } else {
    container.innerHTML = renderQuestion(nodeId, node);
  }

  /* Optie-knoppen */
  container.querySelectorAll('.opt-btn').forEach((btn, i) => {
    btn.addEventListener('click', () => {
      const opt = node.options[i];
      const nextRaw = opt.next;
      const nextId  = typeof nextRaw === 'function' ? nextRaw(context) : nextRaw;
      context = { ...context, ...(opt.data || {}) };
      history.push(nodeId);
      render(nextId);
      window.scrollTo({ top: container.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    });
  });

  /* Navigatieknoppen */
  container.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.action === 'back' && history.length > 0) {
        const prev = history.pop();
        if (prev === 'huursoort' || prev === 'huursoort_uitleg') {
          context = {};
        }
        render(prev);
        window.scrollTo({ top: container.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
      }
      if (btn.dataset.action === 'restart') {
        history = [];
        context = {};
        render('huursoort');
        window.scrollTo({ top: container.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
      }
    });
  });
}

function sectorBadge() {
  if (!context.sector) return '';
  const label = context.sector === 'vrij'
    ? '🏙️ Vrije sector — Huurcommissie niet beschikbaar'
    : '🏘️ Sociale / middenhuur — Huurcommissie (deels) beschikbaar';
  return `<div class="sector-badge ${context.sector}">${label}</div>`;
}

function renderQuestion(id, node) {
  const opts = node.options.map((o) => `
    <button class="opt-btn">
      <span class="opt-icon">${o.icon}</span>
      <span class="opt-text">${o.text}</span>
      <span class="opt-arrow">›</span>
    </button>
  `).join('');

  const backBtn = history.length > 0
    ? `<button class="btn btn-ghost btn-sm" data-action="back">← Vorige</button>`
    : '';

  return `
    <div class="progress-wrap">
      <div class="progress-meta">
        <span>${node.tag}</span>
        <span>${node.progress}%</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${node.progress}%"></div></div>
    </div>
    <div class="question-card">
      ${sectorBadge()}
      <div class="q-tag">${node.tag}</div>
      <div class="q-text">${node.question}</div>
      ${node.subtext ? `<div class="q-sub">${node.subtext}</div>` : ''}
      <div class="options-list">${opts}</div>
      <div class="tree-nav">
        ${backBtn}
        <button class="btn btn-ghost btn-sm" data-action="restart">↺ Opnieuw beginnen</button>
      </div>
    </div>
  `;
}

function renderOutcome(node) {
  const steps = node.steps.map((s, i) => `
    <li class="out-step">
      <div class="out-step-n">${i + 1}</div>
      <p>${s}</p>
    </li>
  `).join('');

  const actions = node.actions.map(a => `
    <a href="${a.href}" class="btn ${a.primary ? 'btn-primary' : 'btn-secondary'}">${a.label}</a>
  `).join('');

  return `
    <div class="progress-wrap">
      <div class="progress-meta"><span>Resultaat</span><span>100%</span></div>
      <div class="progress-bar"><div class="progress-fill" style="width:100%"></div></div>
    </div>
    <div class="outcome-card lv-${node.level}">
      <div class="outcome-head lv-${node.level}">
        ${sectorBadge()}
        <div class="outcome-big-icon">${node.icon}</div>
        <div class="outcome-title lv-${node.level}">${node.title}</div>
        <div class="outcome-subtitle">${node.subtitle}</div>
      </div>
      <div class="outcome-body">
        <ul class="outcome-steps">${steps}</ul>
        <div class="outcome-actions">
          ${actions}
          <button class="btn btn-ghost btn-sm" data-action="restart">↺ Opnieuw beginnen</button>
        </div>
      </div>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', () => render('huursoort'));
