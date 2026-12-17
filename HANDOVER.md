# Överlämning – Pixelskolan: Matte & läxor (2026-12-17)

## 17 dec: hela rapporten är genomförd (29 av 29 förslag; p6 Apple Ads hoppades, kräver Carls ja)
- **Rapporten:** https://kingensdator.taildec823.ts.net/rapport/pixelskolan/
- **App Store:** 1.4 (bygge 6) är inskickad, AFTER_APPROVAL (inskick 5a1be185), status WAITING_FOR_REVIEW.
  - Innehåll: nya App Store-bilder med rubriker (p1), förhandsfilm (p5) och nya texter.
  - TestFlight: bygge 6 är IN_BETA_TESTING och Carl är INSTALLED.
  - Appen finns bara i Sverige och Finland (p2). Tillbaka till alla länder utom Kina: `asc-app.mjs lander`.
- **In-App Event «Jullovskalendern»** (6848756494) väntar på granskning. Länken är `pixelskolan://julkalendern` och händelsen går 20 dec–6 jan.
- **Självuppdatering 1.6.0 är ute:** årskurs 1 (s8) och syskon (s7). Före den släpptes 1.5.8 (s1–s6, p4, a4–a6) och 1.5.9 (djuplänken p3).
- **Nytt i koden:**
  - `elever.js`: syskonen. Importeras före iso.js och byter sparfilerna vid start.
  - `uppgifter1.js`: åk 1, 51 nivåer.
  - `minne.js`: rapporten och repetitionerna.
  - Läxa, julkalender, veckans ord och nivåtest ligger i `utbyggnad.js` och `skola.js`.
- **Prov:**
  - `tools/syskon-prov.cjs`: 17 ✓.
  - `tools/ak1-prov.mjs`: 51 nivåer, 0 fel.
  - `tools/utbyggnad-prov.cjs`: 40 ✓.
  - `tools/betyg-prov.cjs`: ALLT GRÖNT.
  - Alla körs med BASE `http://127.0.0.1:8824/`. Prov-skripten lägger själva till index.html.
- **Väntar på:**
  - Apples granskning av 1.4 och av händelsen.
  - 1.4 innehåller redan självuppdateringen, så 1.6.0 kommer till alla via OTA.
- **Nästa gång en appversion görs:** App Store-texterna säger «åk 2, 3 och 4». Ändra till 1–4 och nämn syskonen (app/appstore.md).

---

## 16 dec: ljudfixen
- **Självuppdatering 1.5.4 är ute:** musiken spelas på iPhone (status 0 från Capacitors filserver, f23ba48). Prov: `tools/ljud-status0-prov.cjs`.
- Effekterna är syntetiserade och var aldrig drabbade. Inget nytt App Store-bygge behövs.
- **Kvar:** Carl lyssnar på telefonen (appen hämtar 1.5.4 vid start).

---


## Läget nu
- **App Store:** 1.3.1 är ute (bygge 5).
  - Nytt i 1.3.1: djuplänken `pixelskolan://arskurs4`, som öppnar rutan «Nytt i Pixelskolan».
  - Från 1.3: «Årskurs 4» (E1–E6), 4 köp bakom föräldraspärren, Game Center, påminnelser och guiden.
- **Webben och appens självuppdatering:** 1.5.3 är ute (tagg v1.5.3, paketet på GitHub-releasen).
  - «🎮 Fler spel» på föräldrasidan ligger bakom föräldraspärren (`sparr.js`, samma spärr som Extrapaketen).
  - Listan hämtas med `flerspel8.hamta` från appar.8bitcat.io. Den visar bara appar med 4+: fältet `alder` från tjänsten, eller `ALDER_OK` i flerspel.js när fältet saknas. I dag är det 22 spel.
  - Appen delar ingenting. `flerspel8.js` är inkopierad oförändrad och ska förbli det (tornet 15 dec).
- **In-App Event** «Årskurs 4 öppnar» (6847172389) är APPROVED och går 16 dec–16 jan med webblänken `https://8bitcat.github.io/pixelskolan/`.
  - Länken går inte att byta. Apple låser deepLink och texterna på en godkänd händelse (409, bara tider och prioritet får ändras).

## Klart i den här sessionen
- 1.3.1 ute. Försökte byta händelsens länk, men det gick inte (se ovan). Rekommenderat val: händelsen går som den är.
- Tornets uppdrag «🔗 Dela + Fler spel»: 1.5.2 lade Fler spel bakom spärren, och 1.5.3 sållar listan på tjänstens åldersgräns. Tornet har kvitterat.

## Väntar på
- Inget. Inget ligger hos Apple, i byggkön eller på grafikkortet.

## Nästa steg
- Inget planerat.
- Nästa In-App Event får `lank: 'pixelskolan://…'` från början (app/tools/asc-event.mjs).
- Granskningsnoten i app/appstore.md beskriver redan spärren framför Fler spel och följer med nästa appversion.

## Så görs det
- **Bygge:** först `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg --session <namn> --jobb "…" --tid "~15 min"`, som ger `bygg:<nr>`. Sedan `jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/pixelskolan/ios-linux/bygg.sh ps <version>`.
- **Efter VALID:**
  - `node D:/GamesProjects/mobilfabriken/app/tools/asc-testflight.mjs --bundle io.eightbitcat.pixelskolan`
  - `node app/tools/asc-app.mjs bygge`, sedan `koll` och sist `skicka`. Kör `skicka` bara en gång, ett andra varv lämnar ett tomt inskick.
- **Push och självuppdatering:**
  - Kräver 8bitcat-kontot: `T=$(gh auth token --user 8bitcat)`, sedan `git -c credential.helper= -c "credential.helper=!f() { echo username=8bitcat; echo password=$T; }; f" push`.
  - `node tools/release.mjs <ver> "<rubrik>"` körs med `GH_TOKEN=$T` och `GIT_CONFIG_COUNT`-variablerna för credential.helper.
- **ASC-nyckeln delas av alla sessioner.** Ett anrop i taget, och vänta 60 s vid 429.

## Öppna frågor
- Inga.

## Bevis
- **BESLUT.md:** alla val med tider (15 dec: händelsens länk, Dela + Fler spel, sållning på alder).
- **Skärmbilder:**
  - `docs/flerspel-1.5.2/`: spärren, Fler spel på iPad och iPhone, och den riktiga listan i `flerspel-live-iphone.png`.
  - `docs/utbyggnad-1.5/`: utbyggnaden. Bild 16-djuplank.png visar djuplänken.
- **Prov:**
  - `node tools/betyg-prov.cjs http://localhost:8824/`: ALLT GRÖNT.
  - `node tools/utbyggnad-prov.cjs http://localhost:8824/`: ALLT OK.
  - `node tools/ak4-prov.mjs`: 0 fel.
- **Commits:** 9d65315, a016a19, 32d33ca (v1.5.2), 2d7fcec och 1f6fe43 (v1.5.3). Allt är pushat till 8bitcat/pixelskolan.
