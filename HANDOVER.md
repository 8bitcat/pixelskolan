# Överlämning – Pixelskolan: Matte & läxor (2026-12-14, kväll)

## Läget nu
- **App Store:** 1.3 är ute (READY_FOR_SALE sedan 14 dec 22:38). Den innehåller utbyggnaden «Årskurs 4» (E1–E6), 4 köp bakom föräldraspärren, Game Center, påminnelser och guiden.
- **Hos Apple:** 1.3.1, bygge 5. Inskick `011e4566-6cd3-4d96-87f2-4b136af9a957`, WAITING_FOR_REVIEW, AFTER_APPROVAL. Det enda nya är djuplänken `pixelskolan://arskurs4`, som öppnar appen och rutan «Nytt i Pixelskolan».
- **Webben:** 1.5.1 är ute som självuppdatering (tagg v1.5.1, paketet på GitHub-releasen).
- **TestFlight:** bygge 5 är IN_BETA_TESTING och Carl har det installerat (INSTALLED).
- **In-App Event** «Årskurs 4 öppnar» (6847172389), 17 dec–16 jan. Den har webblänken `https://8bitcat.github.io/pixelskolan/` tills 1.3.1 är ute.

## Väntar på
- **Apple:** granskningen av 1.3.1. Inget väntar i byggkön eller på grafikkortet.

## Nästa steg (när 1.3.1 är READY_FOR_SALE)
1. I `app/tools/asc-event.mjs` (EVENTS.ak4): ändra `lank` till `'pixelskolan://arskurs4'`.
2. Kör `node app/tools/asc-event.mjs skapa ak4`. Kräver Apple ny granskning av händelsen, skicka den med `asc-event.mjs skicka ak4`.
3. Skriv en rad i BESLUT.md och committa.
   - Byt inte länken innan 1.3.1 är ute. 1.3 saknar URL-schemat, så länken går inte att öppna där.
4. Blir 1.3.1 avslagen: rätta, bygg nästa bygge (se nedan) och skicka in igen.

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
