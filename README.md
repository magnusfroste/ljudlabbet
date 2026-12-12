# Ljudlabbet

Ställ in din ton så att vågen liknar målets – träna tonhöjd och ljudstyrka, fysik åk 7–9.

![Ljudlabbet](public/kort.png)

**Spela:** https://ljudlabbet.skolappar.org · **På Skolappar:** [skolappar.org/app/ljudlabbet](https://www.skolappar.org/app/ljudlabbet) · öppen källkod (MIT)

## Om appen

Ljudlabbet tränar hur ljud uppstår, breder ut sig och kan registreras, i fysik åk 7–9 (FY.7-9.1.7). Ljud uppstår när något svänger. En högtalare ritas i kod och framför den ritas två vågor i samma fält: målet som en streckad linje och din ton som en heldragen. Med två rattar ändrar eleven tonhöjden (frekvens i hertz) och ljudstyrkan (amplitud), och vågen ritas om direkt medan tonen hörs.

Nivå 1 tränar tonhöjden: bara frekvensen ändras, och eleven hör och ser skillnaden mellan 220, 440, 880 och 1 760 svängningar i sekunden. Nivå 2 tränar ljudstyrkan: tonhöjden är låst och eleven ställer in amplituden från svag till mycket stark. Nivå 3 släpper båda rattarna fria och eleven matchar både hur tätt och hur höga vågorna är.

Rätt svar ger en stjärna, och fel svar kostar inget: en riktad ledtråd säger om det är tonhöjden eller ljudstyrkan som inte stämmer, och efter två försök pulserar rätt pil. 15 uppgifter i tre nivåer, ungefär fem minuter för en hel runda. Frågan skrivs och läses upp med färdiga svenska röstfiler, så appen fungerar med ljudet avstängt. Ingen tidsgräns, inget som tar slut, ingen inloggning, ingen reklam och inga länkar ut. Faktan bygger på ljudläran för åk 7–9; källan för kunskapskravet är Skolverket, Lgr22.

## Läroplanen

Ljudlabbet följer Lgr22 och tränar det här centrala innehållet:

- **Fysik, åk 7–9 – Fysiken i naturen och samhället:** Hur ljud uppstår, breder ut sig och kan registreras på olika sätt. (FY.7-9.1.7)

## Om Skolappar

Ljudlabbet är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Ljudlabbet körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
cd public && python3 -m http.server 8080
```

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
