/* app.js – Ljudlabbet. Fysik åk 7–9: hur ljud uppstår, breder ut sig och kan registreras. */
(function () {
'use strict';
const L = window.LJUD;
const FREKVENS = L.FREKVENS, STYRKA = L.STYRKA, UPPGIFTER = L.UPPGIFTER, FRASER = L.FRASER;
const $ = (s) => document.querySelector(s);

const S = {
  niva: 1,
  upp: [], i: 0,
  frekvens: 1, styrka: 1,
  stjarnor: [0, 0, 0],
  fel: 0,
  lage: 'spel',        // 'spel' | 'ruta'
  ljud: true,
  klar: false,
  puls: [],            // knappar som pulserar: 'frekvens-upp' osv.
  last: 0
};

/* ---------- röst: bara färdiga mp3-filer, ingen talsyntes ---------- */
function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}

/* ---------- tonen: WebAudio, skapas vid första trycket ---------- */
let AC = null;
function ton() {
  if (!S.ljud) return;
  try {
    const ACklass = window.AudioContext || window.webkitAudioContext;
    if (!ACklass) return;
    AC = AC || new ACklass();
    if (AC.state === 'suspended') AC.resume();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine';
    o.frequency.value = FREKVENS[S.frekvens].hz;
    const vol = 0.02 + 0.045 * S.styrka;
    o.connect(g); g.connect(AC.destination);
    const t = AC.currentTime;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    o.start(t);
    o.stop(t + 0.38);
  } catch (e) { /* tyst */ }
}

/* ---------- Kotten (egen SVG, fem uttryck) ---------- */
function kotten(uttryck) {
  const mun = { glad: 'M40 62 q20 16 40 0', tanker: 'M44 64 q16 8 32 -2', hejar: 'M38 60 q22 22 44 0', firar: 'M36 58 q24 26 48 0', nyfiken: 'M46 64 a10 10 0 0 0 20 0' }[uttryck] || 'M40 62 q20 16 40 0';
  const blick = uttryck === 'tanker' ? 'translate(-4,-3)' : uttryck === 'nyfiken' ? 'translate(4,2)' : '';
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Kotten">
    <ellipse cx="60" cy="46" rx="30" ry="34" fill="#8A5A33"/>
    <ellipse cx="60" cy="40" rx="24" ry="26" fill="#A97245"/>
    <path d="M30 30 q6 -18 20 -14 q-2 12 -8 18z" fill="#8A5A33"/>
    <path d="M90 30 q-6 -18 -20 -14 q2 12 8 18z" fill="#8A5A33"/>
    <circle cx="60" cy="86" r="20" fill="#8A5A33"/>
    <circle cx="60" cy="84" r="16" fill="#A97245"/>
    <g transform="${blick}">
      <circle cx="48" cy="44" r="9" fill="#fff"/><circle cx="72" cy="44" r="9" fill="#fff"/>
      <circle cx="48" cy="45" r="4.6" fill="#2C2A26"/><circle cx="72" cy="45" r="4.6" fill="#2C2A26"/>
    </g>
    <circle cx="36" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <circle cx="84" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <path d="${mun}" stroke="#5C3A20" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/* ---------- scenen: högtalare + två vågor ritade i kod ---------- */
function högtalare() {
  const amp = 6 + S.styrka * 3;
  return `<g>
    <rect x="10" y="70" width="46" height="80" rx="10" fill="#EFE7D6" stroke="#6E6758" stroke-width="3"/>
    <circle cx="33" cy="110" r="10" fill="#6E6758"/>
    <path d="M56 78 L88 60 v100 L56 142z" fill="#D9CFB8" stroke="#6E6758" stroke-width="3" stroke-linejoin="round"/>
    <path d="M96 ${110 - amp} q13 ${amp} 0 ${2 * amp}" fill="none" stroke="#1F6F6B" stroke-width="3" stroke-linecap="round"/>
    <path d="M104 ${110 - amp * 1.6} q20 ${amp * 1.6} 0 ${3.2 * amp}" fill="none" stroke="#1F6F6B" stroke-width="3" stroke-linecap="round" opacity=".55"/>
  </g>`;
}

function våg(cykler, amp, färg, streckad) {
  const x0 = 116, w = 276, midY = 110, steg = 3;
  let pts = '';
  for (let x = 0; x <= w; x += steg) {
    const y = midY - amp * Math.sin(2 * Math.PI * cykler * x / w);
    pts += `${(x0 + x).toFixed(1)},${y.toFixed(1)} `;
  }
  return `<polyline points="${pts.trim()}" fill="none" stroke="${färg}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"${streckad ? ' stroke-dasharray="7 6"' : ''}/>`;
}

function ritaScen() {
  const u = S.upp[S.i];
  const refCyk = FREKVENS[u.refFrekvens].cykler, refAmp = STYRKA[u.refStyrka].amp;
  const minCyk = FREKVENS[S.frekvens].cykler, minAmp = STYRKA[S.styrka].amp;
  $('#scen').innerHTML = `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Högtalare som svänger och två ljudvågor">
    ${högtalare()}
    <line x1="116" y1="110" x2="392" y2="110" stroke="#E3D9C7" stroke-width="1"/>
    ${våg(refCyk, refAmp, '#B8AE9B', true)}
    ${våg(minCyk, minAmp, '#1F6F6B', false)}
  </svg>`;
}

/* ---------- HUD och rattar ---------- */
function ritaHud() {
  $('#nivaKnapp').textContent = 'Nivå ' + S.niva;
  $('#stjarnText').textContent = S.stjarnor[S.niva - 1];
  const n = S.upp.length;
  let html = '';
  for (let k = 0; k < n; k++) {
    const cls = k < S.i ? 'gjord' : (k === S.i ? 'nu' : '');
    html += `<i class="${cls}"></i>`;
  }
  $('#prickar').innerHTML = html;
}

function ritaKontroller() {
  const u = S.upp[S.i];
  const puls = new Set(S.puls);
  const rF = $('#rattFrekvens'), rS = $('#rattStyrka');
  rF.classList.toggle('las', !!u.lasFrekvens);
  rS.classList.toggle('las', !!u.lasStyrka);
  [['frekvens', rF, S.frekvens, u.lasFrekvens], ['styrka', rS, S.styrka, u.lasStyrka]].forEach(([namn, ratt, val, last]) => {
    const upp = ratt.querySelector('.upp'), ner = ratt.querySelector('.ner');
    upp.disabled = !!last || val >= 3;
    ner.disabled = !!last || val <= 0;
    upp.classList.toggle('puls', puls.has(namn + '-upp'));
    ner.classList.toggle('puls', puls.has(namn + '-ner'));
  });
  $('#kolla').classList.toggle('puls', puls.has('kolla'));
  $('#kolla').disabled = S.klar;
}

/* ---------- spel ---------- */
function startaNivå(n) {
  S.niva = n;
  S.upp = UPPGIFTER.filter((u) => u.niva === n);
  S.i = 0;
  S.stjarnor[n - 1] = 0;
  $('#startskarm').hidden = true;
  $('#hud').hidden = false;
  $('#spel').hidden = false;
  $('#ruta').hidden = true;
  window.skolappar?.event('level', n);
  window.skolappar?.event('round_start');
  tala(FRASER.niva[n - 1]);
  visaUppgift();
}

function visaUppgift() {
  const u = S.upp[S.i];
  S.lage = 'spel';
  S.fel = 0;
  S.klar = false;
  S.puls = [];
  S.frekvens = u.lasFrekvens ? u.refFrekvens : (u.refFrekvens === 0 ? 3 : 0);
  S.styrka = u.lasStyrka ? u.refStyrka : (u.refStyrka === 0 ? 3 : 0);
  $('#fragText').textContent = u.fraga;
  $('#svarText').textContent = '';
  $('#svarText').className = '';
  $('#kolla').hidden = false;
  $('#nasta').hidden = true;
  tala(u.fraga);
  ritaHud(); ritaScen(); ritaKontroller();
  S.last = performance.now();
}

function ändra(axel, delta) {
  if (S.lage !== 'spel' || S.klar) return;
  const u = S.upp[S.i];
  if (axel === 'frekvens') {
    if (u.lasFrekvens) return;
    const ny = Math.max(0, Math.min(3, S.frekvens + delta));
    if (ny === S.frekvens) return;
    S.frekvens = ny;
  } else {
    if (u.lasStyrka) return;
    const ny = Math.max(0, Math.min(3, S.styrka + delta));
    if (ny === S.styrka) return;
    S.styrka = ny;
  }
  S.puls = [];
  ton();
  ritaScen(); ritaKontroller();
  S.last = performance.now();
}

function kolla() {
  if (S.lage !== 'spel' || S.klar) return;
  const u = S.upp[S.i];
  const felF = !u.lasFrekvens && S.frekvens !== u.refFrekvens;
  const felS = !u.lasStyrka && S.styrka !== u.refStyrka;
  if (!felF && !felS) {
    S.klar = true;
    if (S.fel === 0) { S.stjarnor[S.niva - 1]++; }
    $('#svarText').textContent = 'Rätt! ' + u.forklaring;
    $('#svarText').className = 'ratt';
    tala('Rätt! ' + u.forklaring);
    $('#kolla').hidden = true;
    $('#nasta').hidden = false;
    ritaHud(); ritaKontroller();
  } else {
    S.fel++;
    let text;
    if (S.fel === 1) {
      text = (felF && felS) ? FRASER.felBada : (felF ? FRASER.felTon : FRASER.felStyrka);
    } else {
      text = FRASER.ledtrad;
      const puls = [];
      if (felF) puls.push('frekvens-' + (S.frekvens < u.refFrekvens ? 'upp' : 'ner'));
      if (felS) puls.push('styrka-' + (S.styrka < u.refStyrka ? 'upp' : 'ner'));
      S.puls = puls;
      window.skolappar?.event('hint');
    }
    $('#svarText').textContent = text;
    $('#svarText').className = 'fel';
    tala(text);
    ritaKontroller();
  }
}

function nästa() {
  $('#nasta').hidden = true;
  if (S.i + 1 < S.upp.length) { S.i++; visaUppgift(); return; }
  klarniva();
}

function klarniva() {
  const st = S.stjarnor[S.niva - 1];
  const sista = S.niva >= 3;
  const tot = S.stjarnor.reduce((a, b) => a + b, 0);
  window.skolappar?.event('round_done', Math.round(100 * st / S.upp.length));
  S.lage = 'ruta';
  $('#ruta').hidden = false;
  $('#rutaKotte').innerHTML = kotten(sista ? 'firar' : 'hejar');
  $('#rutaText').textContent = sista ? FRASER.klar : FRASER.klarniva;
  $('#rutaSiffra').textContent = sista
    ? 'Du klarade alla nivåer med ' + tot + ' stjärnor av ' + UPPGIFTER.length + '.'
    : 'Nivå ' + S.niva + ': ' + st + ' av ' + S.upp.length + ' stjärnor.';
  $('#rutaKnapp').textContent = sista ? '↻' : 'Nivå ' + (S.niva + 1);
  $('#rutaKnapp').onclick = () => {
    $('#ruta').hidden = true;
    if (sista) { S.stjarnor = [0, 0, 0]; startaNivå(1); }
    else startaNivå(S.niva + 1);
  };
  tala(sista ? FRASER.klar : FRASER.klarniva);
}

/* ---------- start ---------- */
function init() {
  $('#startkotte').innerHTML = kotten('glad');
  $('#spela').addEventListener('click', () => startaNivå(1));
  $('#kolla').addEventListener('click', kolla);
  $('#nasta').addEventListener('click', nästa);
  $('#nivaKnapp').addEventListener('click', () => startaNivå(S.niva % 3 + 1));
  $('#rattFrekvens .upp').addEventListener('click', () => ändra('frekvens', 1));
  $('#rattFrekvens .ner').addEventListener('click', () => ändra('frekvens', -1));
  $('#rattStyrka .upp').addEventListener('click', () => ändra('styrka', 1));
  $('#rattStyrka .ner').addEventListener('click', () => ändra('styrka', -1));
  $('#ljud').addEventListener('click', () => {
    S.ljud = !S.ljud;
    $('#ljud').textContent = S.ljud ? '🔊' : '🔇';
    $('#ljud').setAttribute('aria-pressed', String(S.ljud));
    if (!S.ljud) { window.__rostStopp && window.__rostStopp(); window.skolappar?.event('sound_off'); }
  });
  /* tangentbord: upp/ner = tonhöjd, höger/vänster = ljudstyrka, Enter = Kolla */
  document.addEventListener('keydown', (e) => {
    if ($('#spel').hidden) return;
    if (e.key === 'ArrowUp') { ändra('frekvens', 1); e.preventDefault(); }
    else if (e.key === 'ArrowDown') { ändra('frekvens', -1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { ändra('styrka', 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { ändra('styrka', -1); e.preventDefault(); }
    else if (e.key === 'Enter') { kolla(); e.preventDefault(); }
  });
  /* Idle/vägledning: visa rätt väg efter 9 s stillhet */
  setInterval(() => {
    if (S.lage !== 'spel' || S.klar) return;
    if (S.puls.length) return;
    if (document.hidden) return;
    if (performance.now() - S.last > 9000) {
      const u = S.upp[S.i];
      const felF = !u.lasFrekvens && S.frekvens !== u.refFrekvens;
      const felS = !u.lasStyrka && S.styrka !== u.refStyrka;
      const puls = [];
      if (felF) puls.push('frekvens-' + (S.frekvens < u.refFrekvens ? 'upp' : 'ner'));
      if (felS) puls.push('styrka-' + (S.styrka < u.refStyrka ? 'upp' : 'ner'));
      S.puls = puls.length ? puls : ['kolla'];
      ritaKontroller();
      window.skolappar?.event('hint');
      S.last = performance.now();
    }
  }, 1000);
}

/* tyst startpunkt för spelkontroll */
window.__ljud = { S, startaNivå, visaUppgift, kolla, nästa, ändra, ritaScen, FREKVENS, STYRKA, UPPGIFTER };
document.addEventListener('DOMContentLoaded', init);
})();
