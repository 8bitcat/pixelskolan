# Överlämning – Pixelskolan: Matte & läxor (2026-12-19, avslutande)

## Läget nu
- **App Store:** 1.5 bygge 7 är inskickad: inskick 9a0ddf5b, WAITING_FOR_REVIEW, AFTER_APPROVAL. 1.4 (bygge 6) är ute (READY_FOR_SALE).
- **TestFlight:** bygge 7 IN_BETA_TESTING, Carl INSTALLED.
- **Självuppdatering:** 1.6.1 är ute (tagg v1.6.1, webbens version.json = 1.6.1).
- **Servern** `pixelskolan.8bitcat.io` är igång (Cloudflare gratisnivå, Durable Object-larm varje timme). Den hade 0 pushkoder 19 dec, eftersom 1.5 inte är ute än.
- **Händelser:** Jullovskalendern 6848756494 är PUBLISHED (20 dec–6 jan). «Årskurs 4 öppnar» 6847172389 går till 16 jan.
- **Länder:** bara Sverige och Finland.

## Klart den här sessionen (tornet 19 dec: «Grundregler: Servernotiser»)
- **Grundregel 5, servernotiser:** servern `server/` (`bash tools/server-deploy.sh`).
  - Den sparar bara pushkod, tidszon och när appen senast öppnades. Koden glöms efter 5 veckor.
  - Ingen kompisfunktion, eftersom det är en barnapp.
- **Bonus 15, «vi saknar dig»:** notiser efter 3, 7 och 14 dagar utan att appen öppnats, kl. 16–18 i telefonens tid. Sedan är det tyst.
  - Texterna är neutrala, utan gåva, pengar eller köp (tornets granskning, commit 0400e83).
- **E6, nyheter:** `node tools/push-nyhet.mjs <id> "<titel>" "<text>" [--tyst N] [--prov]`.
- **Appen (notiser.js):** pushkoden skickas bara när påminnelserna är på (samma «Ja tack» och samma iOS-lov som de lokala, aldrig vid start).
  - Med servernotiser läggs bara den lokala påminnelsen dag 2.
  - Välkommen tillbaka-gåvan: 300 kr efter minst 3 dagar borta (per elev).
- **Appversion 1.5:**
  - push-pluginet, aps-environment, PUSH_NOTIFICATIONS på App ID:t och en ny profil med push;
  - App Privacy: Device ID · App Functionality · inte kopplat;
  - integritetssidan omskriven;
  - texterna åk 1–4 och syskon, undertiteln «Gångertabell & klockan åk 1–4»;
  - granskningsnoten 3634 tecken;
  - Game Center kopplat. Inga nya köp och inga prisändringar.

## Väntar på
- **Apple:** granskningen av 1.5 (inskick 9a0ddf5b). Tornet väcker sessionen när läget ändras. Ingen vakt eller loop körs, och inget ligger i byggkön eller på grafikkortet.

## Nästa steg (när du väcks)
- **1.5 godkänd och ute:** kolla `curl https://pixelskolan.8bitcat.io/`. «koder» ska bli större än 0 när barn med påminnelserna på öppnar 1.5. Skriv en rad i BESLUT.md.
- **1.5 avvisad:** läs Resolution Center och rätta.
  - Gäller det texten: ändra den i `server/src/index.js`, kör `bash tools/server-deploy.sh` och `node server/test.mjs`.
  - Gäller det appen: ändra koden, gör en självuppdatering eller ett nytt bygge, och svara Apple.
  - Dra aldrig tillbaka en version.

## Öppna frågor
- Inga.

## Bevis
- **BESLUT.md:** avsnittet «Servernotiser (tornet 19 dec)» och raderna 19 dec (1.6.1, 1.5 bygge 7, de neutrala texterna).
- **Prov** (BASE `http://127.0.0.1:8824/`):
  - `PS_SERVER=https://pixelskolan.pixelcity-kbk-push.workers.dev node server/test.mjs`: SERVERTEST GODKÄNT. Den egna domänen fungerar också. workers.dev behövdes bara när den lokala DNS:en inte hade hunnit med.
  - `node tools/push-prov.cjs`: 14 ✓, ALLT OK. Bild `docs/push-1.5/01-gava.png`.
  - syskon-prov ALLT OK, utbyggnad-prov ALLT OK, betyg-prov ALLT GRÖNT.
- **Bygget:** byggkön job-000329, inskickskoll 0 fel (1 varning: iPad, bilderna finns), VALID 19 dec.
- **Commits:** 078003c, 12a7dce, a3f5d27 (server och app), v1.6.1, 2e5d36f, 899583e, b3741d3, c2c3dbe (1.5 inskickad), 0400e83 (neutrala texter). Allt är pushat till 8bitcat/pixelskolan.
- **Minne:** `project_release_2026-12-19-servernotiser.md`.

## Så görs det
- **Bygge:** `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg …` ger `bygg:<nr>`. Kör sedan `jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/pixelskolan/ios-linux/bygg.sh ps <version>` (från Git Bash med `MSYS_NO_PATHCONV=1`).
- **Efter VALID:** `asc-testflight.mjs --bundle io.eightbitcat.pixelskolan`, sedan `node app/tools/asc-app.mjs nyversion --version X`, `info`, `version`, `granskning`, `bygge --bygge N`, `koll`, `asc-gamecenter.mjs koppla X` och sist `skicka` (en gång).
- **Push och OTA:** `GH_TOKEN=$(gh auth token --user 8bitcat)`, credential.helper via GIT_CONFIG_COUNT, och `node tools/release.mjs <ver> "<rubrik>"`.
- **ASC-nyckeln delas av alla sessioner.** Verktygen väntar 60 s vid 429 (asc-app upp till 120 gånger). Kvoten var slut i över en timme 19 dec.
- **Servern:** `bash tools/server-deploy.sh` (`--secrets` bara första gången). Nyckeln till test och nyheter ligger i `C:\Users\palss\.secrets\pixelskolan-test.txt`.
