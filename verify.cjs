#!/usr/bin/env node
/* verify.cjs – kontrollerar Ljudlabbets data, nivåer och faktа. Kör: node verify.cjs */
const fs = require('fs');
const path = require('path');

global.window = {};
require('./public/data.js');
const L = global.window.LJUD;
const app = fs.readFileSync(path.join(__dirname, 'public', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
const stemmer = JSON.parse(fs.readFileSync(path.join(__dirname, 'stemmer.json'), 'utf8'));

const fel = [];
function ok(v, m) { if (!v) fel.push(m); }

/* 1. Oberoende faktatabell för ljudets grunder (handskriven ur ljudläran):
   - fler svängningar per sekund = högre frekvens (hertz) = ljusare ton
   - större amplitud = starkare ljud
   Frekvensstegen måste vara strikt stigande i både hertz och antal ritade svängningar. */
const FYSIK = {
  frekvensSteg: 4, styrkaSteg: 4,
  hzStigande: true, cyklerStigande: true, ampStigande: true
};

/* 2. frekvenstabellen */
L.FREKVENS.forEach((f, i) => {
  ok(typeof f.hz === 'number' && f.hz > 0, `frekvens ${i} saknar hertz`);
  ok(typeof f.cykler === 'number' && f.cykler > 0, `frekvens ${i} saknar antal svängningar`);
  ok(typeof f.namn === 'string' && f.namn.length > 0, `frekvens ${i} saknar namn`);
  if (i > 0) {
    ok(f.hz > L.FREKVENS[i - 1].hz, `frekvens ${i}: hertz stiger inte (${L.FREKVENS[i - 1].hz} -> ${f.hz})`);
    ok(f.cykler > L.FREKVENS[i - 1].cykler, `frekvens ${i}: antal svängningar stiger inte (ljusare ton ska ritas tätare)`);
  }
});
ok(L.FREKVENS.length === FYSIK.frekvensSteg, `frekvenstabellen har ${L.FREKVENS.length} steg, väntat ${FYSIK.frekvensSteg}`);

/* 3. styrketabellen */
L.STYRKA.forEach((s, i) => {
  ok(typeof s.amp === 'number' && s.amp > 0, `styrka ${i} saknar amplitud`);
  ok(typeof s.namn === 'string' && s.namn.length > 0, `styrka ${i} saknar namn`);
  if (i > 0) ok(s.amp > L.STYRKA[i - 1].amp, `styrka ${i}: amplituden stiger inte (starkare ljud ska ritas högre)`);
});
ok(L.STYRKA.length === FYSIK.styrkaSteg, `styrketabellen har ${L.STYRKA.length} steg, väntat ${FYSIK.styrkaSteg}`);

/* 4. nivåer och antal */
const nMaxF = L.FREKVENS.length - 1, nMaxS = L.STYRKA.length - 1;
[1, 2, 3].forEach(n => {
  const antal = L.UPPGIFTER.filter(u => u.niva === n).length;
  ok(antal >= 4, `nivå ${n} har bara ${antal} uppgifter`);
});

/* 5. varje uppgift: mål inom tabellen, rätt rattar låsta för nivån, startvärdet aldrig rätt svar */
L.UPPGIFTER.forEach((u, idx) => {
  ok(u.niva >= 1 && u.niva <= 3, `uppgift ${idx}: nivå utanför 1–3`);
  ok(u.fraga && u.forklaring, `uppgift ${idx}: fråga eller förklaring saknas`);
  ok(u.refFrekvens >= 0 && u.refFrekvens <= nMaxF, `uppgift ${idx}: refFrekvens utanför tabellen`);
  ok(u.refStyrka >= 0 && u.refStyrka <= nMaxS, `uppgift ${idx}: refStyrka utanför tabellen`);

  if (u.niva === 1) {
    ok(u.lasStyrka === true && u.lasFrekvens === false,
      `uppgift ${idx} (nivå 1): bara tonhöjden ska vara fri, styrkan låst`);
  } else if (u.niva === 2) {
    ok(u.lasFrekvens === true && u.lasStyrka === false,
      `uppgift ${idx} (nivå 2): bara ljudstyrkan ska vara fri, tonhöjden låst`);
  } else {
    ok(u.lasFrekvens === false && u.lasStyrka === false,
      `uppgift ${idx} (nivå 3): båda rattarna ska vara fria`);
  }

  /* startvärdet i app.js: låst ratt = målet, fri ratt = 3 om målet är 0, annars 0.
     Det får aldrig vara rätt svar direkt. */
  const startF = u.lasFrekvens ? u.refFrekvens : (u.refFrekvens === 0 ? 3 : 0);
  const startS = u.lasStyrka ? u.refStyrka : (u.refStyrka === 0 ? 3 : 0);
  ok(startF !== u.refFrekvens || u.lasFrekvens, `uppgift ${idx}: tonhöjden är rätt svar redan från start`);
  ok(startS !== u.refStyrka || u.lasStyrka, `uppgift ${idx}: ljudstyrkan är rätt svar redan från start`);

  /* förklaringen ska nämna det uppgiften tränar */
  if (u.niva === 1) ok(/ton|hertz|sväng|frekvens/i.test(u.forklaring), `uppgift ${idx}: förklaringen nämner inte tonhöjd/frekvens`);
  if (u.niva === 2) ok(/amplitud|styrka|sväng/i.test(u.forklaring), `uppgift ${idx}: förklaringen nämner inte ljudstyrka/amplitud`);
});

/* nivå 1: styrkan är låst till samma värde i hela nivån (bara tonhöjden varierar).
   nivå 2: tonhöjden är låst till samma värde i hela nivån (bara styrkan varierar). */
const n1S = new Set(L.UPPGIFTER.filter(u => u.niva === 1).map(u => u.refStyrka));
const n2F = new Set(L.UPPGIFTER.filter(u => u.niva === 2).map(u => u.refFrekvens));
ok(n1S.size === 1, `nivå 1: styrkan varierar (${[...n1S]}) – bara tonhöjden ska träna en sak`);
ok(n2F.size === 1, `nivå 2: tonhöjden varierar (${[...n2F]}) – bara ljudstyrkan ska träna en sak`);
ok(new Set(L.UPPGIFTER.filter(u => u.niva === 1).map(u => u.refFrekvens)).size >= 3,
  'nivå 1: för få olika tonhöjder');
ok(new Set(L.UPPGIFTER.filter(u => u.niva === 2).map(u => u.refStyrka)).size >= 3,
  'nivå 2: för få olika ljudstyrkor');

/* 6. app.js: scenen ritar högtalare + två vågor (mål streckad, barnets hel), och
   ledtrådens pil pekar mot målet. */
ok(/function högtalare/.test(app), 'app.js saknar högtalaren i scenen');
ok((app.match(/våg\(/g) || []).length >= 3, 'app.js ritar inte två vågor (mål + din ton)');
ok(/streckad/.test(app), 'app.js markerar inte målvågen som streckad');
ok(/S\.frekvens < u\.refFrekvens \? 'upp' : 'ner'/.test(app), 'app.js pekar inte ledtråden mot rätt tonhöjd');
ok(/S\.styrka < u\.refStyrka \? 'upp' : 'ner'/.test(app), 'app.js pekar inte ledtråden mot rätt ljudstyrka');
ok(/AudioContext/.test(app) && !/speechSynthesis/.test(app), 'app.js ska spela tonen med WebAudio och aldrig talsyntes');

/* 7. rösttäckning: varje mening appen säger finns i stemmer.json */
const behov = new Set(stemmer);
behov.forEach(s => ok(typeof s === 'string' && s.length > 0, 'tom mening i stemmer.json'));
ok(behov.has(L.FRASER.start), 'startfrasen saknas i stemmer.json');
L.FRASER.niva.forEach(s => ok(behov.has(s), `nivåfrasen saknas: ${s.slice(0, 40)}`));
['felTon', 'felStyrka', 'felBada', 'ledtrad', 'klarniva', 'klar'].forEach(k =>
  ok(behov.has(L.FRASER[k]), `frasen ${k} saknas i stemmer.json`));
/* Genererade meningar: data.js är källan, generate.py bygger stemmer.json ur den. */
L.UPPGIFTER.forEach(q => {
  ok(behov.has(q.fraga), `frågan saknas i stemmer.json: ${q.fraga.slice(0, 40)}`);
  ok(behov.has('Rätt! ' + q.forklaring), `rätt-meningen saknas: uppgift ${q.fraga.slice(0, 24)}`);
});
const fragor = stemmer.filter(s => s.endsWith('?')).length;
ok(fragor >= 2, `för få frågor i röstlistan: ${fragor}`);
/* varje uppgifts instruktion måste vara inläst: antalet talade meningar räcker
   inte – räkna de meningar som kommer från uppgifterna. */
const taladeUppgifter = L.UPPGIFTER.filter(q => behov.has(q.fraga) && behov.has('Rätt! ' + q.forklaring)).length;
ok(taladeUppgifter === L.UPPGIFTER.length, `bara ${taladeUppgifter} av ${L.UPPGIFTER.length} uppgifter är inlästa`);
/* varje mening har en fil */
const lines = fs.readFileSync(path.join(__dirname, 'public', 'ljud', 'lines.js'), 'utf8');
const map = JSON.parse(lines.replace(/^window\.__ROST\s*=\s*/, '').replace(/;\s*$/, ''));
stemmer.forEach(s => ok(!!map[s], `mening saknar mp3-fil: ${s.slice(0, 40)}`));
ok(Object.keys(map).length === stemmer.length, `lines.js har ${Object.keys(map).length} nycklar, stemmer.json ${stemmer.length}`);

/* 8. ingen talsyntes i någon fil, kodsnutten med, svenska */
['app', 'index'].forEach(() => {});
ok(!/speechSynthesis/.test(app), 'app.js innehåller speechSynthesis');
ok(!/speechSynthesis/.test(html), 'index.html innehåller speechSynthesis');
ok(!/speechSynthesis/.test(fs.readFileSync(path.join(__dirname, 'public', 'data.js'), 'utf8')), 'data.js innehåller speechSynthesis');
ok(!/speechSynthesis/.test(fs.readFileSync(path.join(__dirname, 'public', 'ljud', 'rosten.js'), 'utf8')), 'rosten.js innehåller speechSynthesis');
ok(html.includes('skolappar.org/kotten.js'), 'kodsnutten kotten.js saknas');
ok(/lang="sv"/.test(html), 'html lang="sv" saknas');
ok(fs.existsSync(path.join(__dirname, 'public', 'favicon.svg')), 'favicon.svg saknas');
ok(fs.existsSync(path.join(__dirname, 'public', 'site.webmanifest')), 'site.webmanifest saknas');

console.log(`${L.UPPGIFTER.length} uppgifter, ${L.FREKVENS.length} tonhöjder, ${L.STYRKA.length} ljudstyrkor, ${stemmer.length} meningar`);
if (fel.length) {
  console.log(fel.map(f => '  FEL ' + f).join('\n'));
  console.log(`\n${fel.length} fel`);
  process.exit(1);
}
console.log('0 fel');
