# Överlämning – Pixelskolan: Matte & läxor (2026-12-15, natt)

## Läget nu
- **App Store:** 1.3.1 är ute (bygge 5, med djuplänken `pixelskolan://arskurs4`). Före den 1.3 med «Årskurs 4» (E1–E6), 4 köp bakom föräldraspärren, Game Center, påminnelser och guiden.
- **Webben och appens självuppdatering:** 1.5.3 är ute (tagg v1.5.3). «🎮 Fler spel» på föräldrasidan ligger bakom föräldraspärren, och listan hämtas från appar.8bitcat.io och visar bara appar med 4+ (fältet `alder` från tjänsten, `ALDER_OK` i flerspel.js när det saknas). Appen delar ingenting.
- **In-App Event** «Årskurs 4 öppnar» (6847172389): APPROVED, 16 dec–16 jan, med webblänken `https://8bitcat.github.io/pixelskolan/`. Länken går inte att byta, eftersom Apple låser deepLink när händelsen är godkänd (se BESLUT 2026-12-15).

## Väntar på
- Inget. Inget hos Apple, i byggkön eller på grafikkortet.

## Nästa steg
- Inget planerat. Nya 4+-spel kommer med under Fler spel av sig själva. Nästa händelse i `app/tools/asc-event.mjs` ska få `lank: 'pixelskolan://…'` från början.

## Så görs det
- **Bygge:** först `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg --session <namn> --jobb "…" --tid "~15 min"`, som ger `bygg:<nr>`. Sedan `jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/pixelskolan/ios-linux/bygg.sh ps <version>`.
- **Efter VALID:**
  - `node D:/GamesProjects/mobilfabriken/app/tools/asc-testflight.mjs --bundle io.eightbitcat.pixelskolan`
  - `node app/tools/asc-app.mjs bygge`, sedan `koll` och sist `skicka`. Kör `skicka` bara en gång, ett andra varv lämnar ett tomt inskick.
- **Push och release:**
  - Kräver 8bitcat-kontot, ange token per kommando: `T=$(gh auth token --user 8bitcat)` och `git -c credential.helper= -c "credential.helper=!f() { echo username=8bitcat; echo password=$T; }; f" push`.
  - `tools/release.mjs` körs med `GH_TOKEN=$T` och `GIT_CONFIG_COUNT`-variablerna för credential.helper.
- **ASC-nyckeln delas av alla sessioner.** Verktygen väntar och försöker igen vid 429. Fråga inte API:t i onödan.

## Öppna frågor
- Inga.

## Bevis
- **BESLUT.md:** alla val med tider, och skärmbilderna i `docs/utbyggnad-1.5/`. Bild 16-djuplank.png visar djuplänken.
- **Prov:**
  - `node tools/utbyggnad-prov.cjs http://localhost:8824/`: ALLT OK, med prov E för djuplänken.
  - `node tools/betyg-prov.cjs`: ALLT GRÖNT.
  - `node tools/ak4-prov.mjs`: 0 fel.
- **Commits:** a3b54ec (utbyggnaden) … 6d78d3f (djuplänken), v1.5.1 och 34386cc (BESLUT). Allt är pushat till 8bitcat/pixelskolan.
