# Överlämning – Pixelskolan: Matte & läxor (2026-12-16)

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
