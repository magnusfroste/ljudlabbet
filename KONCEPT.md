# Ljudlabbet – koncept

**Mål (en sak per app):** förstå att ljud är en svängning i en källa, att tonhöjden
bestäms av frekvensen och ljudstyrkan av amplituden, och att ljudet kan registreras
och jämföras som en våg.

**Målgrupp:** fysik åk 7–9 (FY.7-9.1.7).

**Kärnmekanik (touch först):** en högtalare ritas i kod och framför den ritas två
vågor i samma fält – målet som streckad grå linje, barnets ton som heldragen
petrolblå. Två rattar (Tonhöjd ▲▼ och Ljudstyrka ▲▼) ändrar frekvensen (220/440/
880/1760 Hz) och amplituden (fyra steg), vågen ritas om direkt och tonen spelas med
WebAudio. Barnet trycker **Kolla** när vågen liknar målet. Tryckytor ≥ 56 px.

**5-minuterssession:** 15 uppgifter i tre nivåer, en stjärna per rätt svar på första
försöket, fel kostar inget.

**Belöning barnet kan berätta om:** "Jag gjorde en ljus ton med 1 760 svängningar i
sekunden" och en slutruta med antal stjärnor.

**Vad barnet lär:** tonhöjd = frekvens (hertz), ljudstyrka = amplitud, ljud uppstår
i en vibrerande källa, breder ut sig genom luft eller annat medium och kan
registreras med mikrofon/oscilloskop och ritas som en våg.

**Lgr22:** FY.7-9.1.7 "Hur ljud uppstår, breder ut sig och kan registreras på olika sätt."

**Varför det funkar på iPad:** allt ritas i kod (SVG + CSS), inga bildfiler, inga
CDN-anrop utom kodsnutten, inget scroll, fungerar med ljudet avstängt (frågan skrivs
och läses upp med färdiga mp3-filer).

## Testplan (mätbara krav)
1. Spelbart med bara fingrar: rattar, Kolla och Nästa ≥ 44 px, inga drag.
2. Allt ryms på skärmen: `scrollHeight-innerHeight = 0` och `scrollWidth-innerWidth = 0`
   i 1024×768, 768×1024, 390×844 och 1440×900 **efter** att startskärmen stängts.
3. Svensk text i barnets nivå, hela frågan både skriven och uppläst (mp3, ingen talsyntes).
4. Återkoppling direkt och nytt försök utan stjärnförlust; efter två fel pulserar rätt pil.
5. Ingen inloggning, ingen reklam, inga länkar ut, inga uppgifter om barn.
6. Korrekt faktа: frekvenstabellen strikt stigande i hertz och i antal ritade
   svängningar; styrketabellen strikt stigande i amplitud (`node verify.cjs`).
7. Startvärdet är aldrig rätt svar (kontrolleras per uppgift i verify.cjs).
8. Kottens hörn tomt under start, spel och slutruta.

## Testresultat 2026-12-01
`node verify.cjs`: 15 uppgifter, 4 tonhöjder, 4 ljudstyrkor, 38 meningar, 0 fel.
Genomspelat i webbläsaren (touch): nivå 1 5/5, nivå 2 5/5, nivå 3 5/5 → "Alla nivåer
klara! 15 stjärnor av 15". Felvägen prövad (fel 1 = riktad ledtråd, fel 2 = pulserande
pil mot målet). 0 px scroll i alla fyra storlekar. 47 mp3-anrop live i webbläsaren.
Kottens hörn tomt i alla tre lägen och tre storlekar. Kortbild 1200×900 tagen.

## Validering
Ingen andra agent kunde anropas i denna körning (delegate_task finns inte i
verktygsuppsättningen). Konceptet är i stället prövat mot testplanen ovan och mot
`verify.cjs`, som räknar om frekvens- och amplitudstegen oberoende av appen.
