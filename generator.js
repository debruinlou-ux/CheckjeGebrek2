/* ============================================
   CheckjeGebrek — Briefgenerator
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('generatorForm');
  if (!form) return;

  const today = new Date().toISOString().split('T')[0];
  const datumBriefEl = document.getElementById('datumBrief');
  if (datumBriefEl && !datumBriefEl.value) datumBriefEl.value = today;

  form.addEventListener('input', updatePreview);
  document.getElementById('briefType').addEventListener('change', () => {
    updateDeadlineInfo();
    updateFieldVisibility();
    updatePreview();
  });

  updateDeadlineInfo();
  updateFieldVisibility();
  updatePreview();

  document.getElementById('btnCopy').addEventListener('click', copyText);
  document.getElementById('btnPrint').addEventListener('click', () => window.print());
});

function getVal(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

function ph(val, fallback) {
  if (val) return val;
  return `<span class="letter-placeholder">[${fallback}]</span>`;
}

function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d)) return null;
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
}

function addWeeks(dateStr, weeks) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d)) return null;
  d.setDate(d.getDate() + weeks * 7);
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
}

function combineFields(...parts) {
  return parts.filter(Boolean).join('  ') || '';
}

function updateFieldVisibility() {
  const type = getVal('briefType');

  // datumEersteMelding: niet van toepassing bij eerste melding
  const eersteMeldingGroup = document.getElementById('datumEersteMelding')?.closest('.form-group');
  if (eersteMeldingGroup) eersteMeldingGroup.style.display = type === 'melding' ? 'none' : '';

  // termijnWeken: herinnering gebruikt altijd 2 weken (hardcoded)
  const termijnGroup = document.getElementById('termijnWeken')?.closest('.form-group');
  if (termijnGroup) termijnGroup.style.display = type === 'herinnering' ? 'none' : '';

  // eerdereCorrespondentie: alleen relevant bij ingebrekestelling
  const eerdereGroup = document.getElementById('eerdereCorrespondentie')?.closest('.form-group');
  if (eerdereGroup) eerdereGroup.style.display = type === 'ingebrekestelling' ? '' : 'none';
}

function updateDeadlineInfo() {
  const type = getVal('briefType');
  const infoEl = document.getElementById('termijnInfo');
  const msgs = {
    melding: 'Bij een eerste melding geef je de verhuurder een redelijke termijn van 4-6 weken.',
    herinnering: 'Bij een herinnering stel je een korte nieuwe termijn van 2 weken.',
    ingebrekestelling: 'Bij een ingebrekestelling is de wettelijke termijn doorgaans 6 weken (art. 7:206 BW).',
  };
  if (infoEl) infoEl.textContent = msgs[type] || '';
}

function updatePreview() {
  const preview = document.getElementById('letterPreview');
  if (!preview) return;
  const type = getVal('briefType');
  preview.innerHTML = type === 'melding' ? buildMelding()
    : type === 'herinnering' ? buildHerinnering()
    : buildIngebrekestelling();
}

/* ---- Gedeelde adresblokken ---- */
function adresHuurder() {
  const naam    = getVal('naamHuurder');
  const adres   = getVal('adresHuurder');
  const pc      = getVal('postcodeHuurder');
  const stad    = getVal('stadHuurder');
  const pcStad  = combineFields(pc, stad);
  const tel     = getVal('telHuurder');
  const email   = getVal('emailHuurder');
  return `
    <div class="letter-section">
      ${ph(naam, 'Jouw volledige naam')}<br>
      ${ph(adres, 'Jouw straat en huisnummer')}<br>
      ${ph(pcStad, 'Postcode en stad')}
      ${tel   ? `<br>${tel}`   : ''}
      ${email ? `<br>${email}` : ''}
    </div>
  `;
}

function adresVerhuurder() {
  const vNaam  = getVal('naamVerhuurder');
  const vAdres = getVal('adresVerhuurder');
  const vPc    = getVal('postcodeVerhuurder');
  const vStad  = getVal('stadVerhuurder');
  const vPcStad = combineFields(vPc, vStad);
  return `
    <div class="letter-section">
      ${ph(vNaam,  'Naam verhuurder of organisatie')}<br>
      ${ph(vAdres, 'Straat en huisnummer verhuurder')}<br>
      ${ph(vPcStad,'Postcode en stad verhuurder')}
    </div>
  `;
}

/* ============================================
   Sjabloon 1 — Eerste melding
   ============================================ */
function buildMelding() {
  const naam    = getVal('naamHuurder');
  const adres   = getVal('adresHuurder');
  const woon    = getVal('adresWoning') || adres;
  const vNaam   = getVal('naamVerhuurder');
  const gebrek  = getVal('gebrekOmschrijving');
  const datum   = formatDate(getVal('datumBrief'));
  const stad    = getVal('stadHuurder');
  const termijn = getVal('termijnWeken') || '4';
  const deadline = addWeeks(getVal('datumBrief'), parseInt(termijn));

  return `
    ${adresHuurder()}
    ${adresVerhuurder()}
    <div class="letter-section">
      ${ph(stad, 'Stad')}, ${ph(datum, 'datum vandaag')}
    </div>
    <div class="letter-section letter-subject-line">
      Betreft: Melding gebrek huurwoning — ${ph(woon, 'adres huurwoning')}
    </div>
    <div class="letter-section">
      <p>Geachte ${ph(vNaam, 'heer/mevrouw')},</p>
      <p>Via deze brief wil ik u informeren over een gebrek aan de door mij gehuurde woning op het adres ${ph(woon, 'adres huurwoning')}:</p>
      <p><em>${ph(gebrek, 'omschrijving van het gebrek')}</em></p>
      <p>Ik verzoek u vriendelijk dit gebrek zo spoedig mogelijk te verhelpen, en uiterlijk binnen <strong>${termijn} weken</strong> na dagtekening van deze brief (vóór <strong>${ph(deadline, 'deadline datum')}</strong>).</p>
      <p>Graag ontvang ik een schriftelijke bevestiging dat u mijn melding heeft ontvangen en van plan bent actie te ondernemen. Mocht u vragen hebben, dan kunt u mij bereiken via de bovenstaande contactgegevens.</p>
      <p>In afwachting van uw reactie,</p>
    </div>
    <div class="letter-section">
      <p>Met vriendelijke groet,</p>
      <br>
      <p>${ph(naam, 'Jouw naam')}</p>
    </div>
  `;
}

/* ============================================
   Sjabloon 2 — Herinnering
   ============================================ */
function buildHerinnering() {
  const naam    = getVal('naamHuurder');
  const adres   = getVal('adresHuurder');
  const woon    = getVal('adresWoning') || adres;
  const vNaam   = getVal('naamVerhuurder');
  const gebrek  = getVal('gebrekOmschrijving');
  const datum   = formatDate(getVal('datumBrief'));
  const eersteD = formatDate(getVal('datumEersteMelding'));
  const stad    = getVal('stadHuurder');
  const deadline = addWeeks(getVal('datumBrief'), 2);

  return `
    ${adresHuurder()}
    ${adresVerhuurder()}
    <div class="letter-section">
      ${ph(stad, 'Stad')}, ${ph(datum, 'datum vandaag')}
    </div>
    <div class="letter-section letter-subject-line">
      Betreft: Herinnering — Gebrek huurwoning ${ph(woon, 'adres huurwoning')}
    </div>
    <div class="letter-section">
      <p>Geachte ${ph(vNaam, 'heer/mevrouw')},</p>
      <p>Op ${ph(eersteD, 'datum eerste melding')} heb ik u schriftelijk geïnformeerd over het volgende gebrek aan de huurwoning op het adres ${ph(woon, 'adres huurwoning')}:</p>
      <p><em>${ph(gebrek, 'omschrijving van het gebrek')}</em></p>
      <p>Tot op heden heb ik van u geen reactie ontvangen en is het gebrek niet verholpen. Ik herinner u hierbij aan uw wettelijke verplichting als verhuurder om gebreken te verhelpen (art. 7:206 BW).</p>
      <p>Ik verzoek u vriendelijk doch dringend het gebrek uiterlijk vóór <strong>${ph(deadline, 'deadline datum')}</strong> te verhelpen en mij hiervan op de hoogte te stellen.</p>
      <p>Indien ik binnen de gestelde termijn geen reactie of actie van u ontvang, zie ik mij genoodzaakt verdere stappen te ondernemen, waaronder het indienen van een officiële ingebrekestelling.</p>
    </div>
    <div class="letter-section">
      <p>Met vriendelijke groet,</p>
      <br>
      <p>${ph(naam, 'Jouw naam')}</p>
    </div>
  `;
}

/* ============================================
   Sjabloon 3 — Ingebrekestelling
   ============================================ */
function buildIngebrekestelling() {
  const naam    = getVal('naamHuurder');
  const adres   = getVal('adresHuurder');
  const woon    = getVal('adresWoning') || adres;
  const vNaam   = getVal('naamVerhuurder');
  const gebrek  = getVal('gebrekOmschrijving');
  const datum   = formatDate(getVal('datumBrief'));
  const eersteD = formatDate(getVal('datumEersteMelding'));
  const eerdere = getVal('eerdereCorrespondentie');
  const stad    = getVal('stadHuurder');
  const termijn = getVal('termijnWeken') || '6';
  const deadline = addWeeks(getVal('datumBrief'), parseInt(termijn));

  const eerderePar = eerdere
    ? `<p>Daarnaast verwijs ik u naar de volgende eerdere correspondentie: ${eerdere}.</p>`
    : '';

  return `
    ${adresHuurder()}
    ${adresVerhuurder()}
    <div class="letter-section">
      ${ph(stad, 'Stad')}, ${ph(datum, 'datum vandaag')}
    </div>
    <div class="letter-section letter-subject-line">
      Betreft: Ingebrekestelling wegens gebrek huurwoning — ${ph(woon, 'adres huurwoning')}
    </div>
    <div class="letter-section">
      <p>Geachte ${ph(vNaam, 'heer/mevrouw')},</p>
      <p>Middels deze brief stel ik u formeel <strong>in gebreke</strong> met betrekking tot het volgende gebrek aan de door mij gehuurde woning op het adres ${ph(woon, 'adres huurwoning')}:</p>
      <p><em>${ph(gebrek, 'omschrijving van het gebrek')}</em></p>
      <p>Ik heb dit gebrek op ${ph(eersteD, 'datum eerste melding')} schriftelijk bij u gemeld. Ondanks deze melding — en de inmiddels verstreken redelijke hersteltermijn — heeft u tot op heden geen afdoende actie ondernomen om het gebrek te verhelpen.</p>
      ${eerderePar}
      <p>Op grond van artikel 7:206 van het Burgerlijk Wetboek bent u als verhuurder verplicht gebreken te verhelpen. Artikel 7:204 BW definieert een gebrek als een staat of eigenschap van de zaak of een andere niet aan de huurder toe te rekenen omstandigheid, waardoor de zaak aan de huurder niet het genot kan verschaffen dat een huurder bij het aangaan van de huurovereenkomst mag verwachten.</p>
      <p>Ik verzoek u hierbij met klem het bovengenoemde gebrek binnen <strong>${termijn} weken</strong> na dagtekening van deze brief, dus uiterlijk vóór <strong>${ph(deadline, 'deadline datum')}</strong>, afdoende te verhelpen.</p>
      <p>Indien u nalaat het gebrek binnen de gestelde termijn te verhelpen, ben ik genoodzaakt de daarvoor aangewezen juridische stappen te ondernemen, waaronder:</p>
      <p>
        — huurverlaging te vorderen wegens vermindering van huurgenot (art. 7:207 BW);<br>
        — nakoming via de rechter te vorderen (art. 7:206 lid 3 BW);<br>
        — schadevergoeding te eisen voor door het gebrek veroorzaakte schade (art. 7:208 BW).
      </p>
      <p>Ik verzoek u mij binnen <strong>5 werkdagen</strong> schriftelijk te bevestigen dat u het gebrek zult verhelpen en een concrete uitvoerdatum te noemen.</p>
    </div>
    <div class="letter-section">
      <p>In afwachting van uw spoedige reactie,</p>
      <br>
      <p>Met vriendelijke groet,</p>
      <br>
      <p>${ph(naam, 'Jouw naam')}</p>
    </div>
  `;
}

/* ---- Kopieer naar klembord ---- */
function copyText() {
  const preview = document.getElementById('letterPreview');
  if (!preview) return;
  const text = preview.innerText;
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById('btnCopy');
    const orig = btn.textContent;
    btn.textContent = '✓ Gekopieerd!';
    btn.disabled = true;
    setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 2500);
  }).catch(() => {
    const range = document.createRange();
    range.selectNodeContents(preview);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    alert('Selecteer de tekst handmatig en gebruik Ctrl+C om te kopiëren.');
  });
}
