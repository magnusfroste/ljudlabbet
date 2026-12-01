/* data.js – Ljudlabbet. Tonhöjd, ljudstyrka och ljudvågen. Verifieras av verify.cjs mot faktatabellen. */
(function () {
  /* Tonhöjden bestäms av frekvensen (svängningar per sekund, hertz).
     Fler svängningar per sekund = högre (ljusare) ton. */
  const FREKVENS = [
    { namn: 'låg',       hz: 220,  cykler: 1 },
    { namn: 'mellanlåg', hz: 440,  cykler: 2 },
    { namn: 'mellanhög', hz: 880,  cykler: 4 },
    { namn: 'hög',       hz: 1760, cykler: 8 }
  ];

  /* Ljudstyrkan bestäms av amplituden (utsvängningens storlek).
     Stor utsvängning = starkt ljud, liten utsvängning = svagt ljud. */
  const STYRKA = [
    { namn: 'svag',         amp: 12 },
    { namn: 'lagom',        amp: 20 },
    { namn: 'stark',        amp: 28 },
    { namn: 'mycket stark', amp: 36 }
  ];

  /* varje uppgift: ett mål (refFrekvens, refStyrka), vilka rattar som är låsta,
     fråga och förklaring med faktan. lasFrekvens = tonhöjden är låst. */
  const UPPGIFTER = [
    /* Nivå 1 – bara tonhöjden ändras (styrkan är låst) */
    { niva:1, refFrekvens:0, refStyrka:1, lasFrekvens:false, lasStyrka:true,
      fraga:'Målet är en mörk ton. Ställ in samma tonhöjd.',
      forklaring:'Målet svänger 220 gånger i sekunden. En långsam svängning ger en mörk, låg ton.' },
    { niva:1, refFrekvens:3, refStyrka:1, lasFrekvens:false, lasStyrka:true,
      fraga:'Målet är en ljus ton. Ställ in samma tonhöjd.',
      forklaring:'Målet svänger 1 760 gånger i sekunden. En snabb svängning ger en ljus, hög ton.' },
    { niva:1, refFrekvens:1, refStyrka:1, lasFrekvens:false, lasStyrka:true,
      fraga:'Ställ in samma tonhöjd som målet.',
      forklaring:'Tonhöjden bestäms av hur många svängningar källan gör varje sekund. Här är det 440 hertz.' },
    { niva:1, refFrekvens:2, refStyrka:1, lasFrekvens:false, lasStyrka:true,
      fraga:'Ställ in samma tonhöjd som målet.',
      forklaring:'880 svängningar i sekunden ger en ton mitt emellan. Frekvensen mäts i hertz, förkortat Hz.' },
    { niva:1, refFrekvens:3, refStyrka:1, lasFrekvens:false, lasStyrka:true,
      fraga:'En fågel kvittrar en ljus ton. Ställ in samma tonhöjd.',
      forklaring:'En liten, snabb svängning ger en ljus ton. Ljudet når örat som svängningar i luften.' },

    /* Nivå 2 – bara ljudstyrkan ändras (tonhöjden är låst) */
    { niva:2, refFrekvens:1, refStyrka:3, lasFrekvens:true, lasStyrka:false,
      fraga:'Målet är starkt. Ställ in samma ljudstyrka.',
      forklaring:'En stark ton uppstår när källan svänger med stor utsvängning. Amplituden är stor och ljudet blir starkt.' },
    { niva:2, refFrekvens:1, refStyrka:0, lasFrekvens:true, lasStyrka:false,
      fraga:'Målet är svagt. Ställ in samma ljudstyrka.',
      forklaring:'En svag ton har liten amplitud: källan svänger bara lite. Tonhöjden är densamma, men ljudet är svagare.' },
    { niva:2, refFrekvens:1, refStyrka:2, lasFrekvens:true, lasStyrka:false,
      fraga:'Ställ in samma ljudstyrka som målet.',
      forklaring:'Amplituden bestämmer ljudstyrkan. Ju större utsvängning, desto starkare ljud – oavsett tonhöjd.' },
    { niva:2, refFrekvens:1, refStyrka:1, lasFrekvens:true, lasStyrka:false,
      fraga:'Ställ in samma ljudstyrka som målet.',
      forklaring:'En mikrofon registrerar svängningarna och ritar dem som en våg. Hög våg betyder starkt ljud.' },
    { niva:2, refFrekvens:1, refStyrka:3, lasFrekvens:true, lasStyrka:false,
      fraga:'Ett tåg tutar starkt. Ställ in samma ljudstyrka.',
      forklaring:'Ett starkt ljud har stor amplitud och bär längre genom luften innan det tunnas ut.' },

    /* Nivå 3 – både tonhöjd och ljudstyrka är fria */
    { niva:3, refFrekvens:3, refStyrka:3, lasFrekvens:false, lasStyrka:false,
      fraga:'Nu är båda rattarna fria. Gör din ton lika hög och lika stark som målet.',
      forklaring:'Ljus ton = hög frekvens, stark ton = stor amplitud. Båda syns i vågen: tätt mellan topparna och höga toppar.' },
    { niva:3, refFrekvens:0, refStyrka:2, lasFrekvens:false, lasStyrka:false,
      fraga:'Gör din ton lika mörk och lika stark som målet.',
      forklaring:'Låg frekvens ger en mörk ton och stor amplitud ger ett starkt ljud. Vågen ligger glest och är hög.' },
    { niva:3, refFrekvens:2, refStyrka:0, lasFrekvens:false, lasStyrka:false,
      fraga:'Gör din ton lika hög som målet, men svagare.',
      forklaring:'En hög, svag ton: vågen ligger tätt mellan topparna men topparna är låga. Källan svänger snabbt men lite.' },
    { niva:3, refFrekvens:1, refStyrka:1, lasFrekvens:false, lasStyrka:false,
      fraga:'Ställ in din ton så att vågen ser ut precis som målets.',
      forklaring:'Samma tonhöjd och samma styrka ger en våg som liknar målets. Ljudet kan registreras och jämföras i ett oscilloskop.' },
    { niva:3, refFrekvens:0, refStyrka:0, lasFrekvens:false, lasStyrka:false,
      fraga:'Gör din ton lika mörk och lika svag som målet.',
      forklaring:'Låg frekvens och liten amplitud: vågen ligger glest och är låg. Ljudet är mörkt och svagt.' }
  ];

  const FRASER = {
    start: 'Ljudlabbet. Ställ in din ton så att vågen liknar målets. Ändra tonhöjden och ljudstyrkan och tryck Kolla.',
    niva: ['Nivå 1. Nu tränar du tonhöjden.',
           'Nivå 2. Nu tränar du ljudstyrkan.',
           'Nivå 3. Nu är både tonhöjd och ljudstyrka fria.'],
    ratt: 'Rätt! Vågen liknar målets.',
    felTon: 'Inte riktigt. Titta på hur tätt vågorna ligger – är tonhöjden rätt?',
    felStyrka: 'Inte riktigt. Titta på hur höga vågorna är – är ljudstyrkan rätt?',
    felBada: 'Inte riktigt. Jämför både hur tätt och hur höga vågorna är.',
    ledtrad: 'Tryck på den pil som pulserar.',
    klarniva: 'Nivån är klar!',
    klar: 'Alla nivåer klara!'
  };

  window.LJUD = { FREKVENS, STYRKA, UPPGIFTER, FRASER };
})();
