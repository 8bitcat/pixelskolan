# Överlämning – Pixelskolan: Matte & läxor (2026-12-19)

## Läget nu
- **Servernotiser (tornet 19 dec, grundregel 5 + bonus 15):**
  - Servern `pixelskolan.8bitcat.io` är igång (`server/`, `bash tools/server-deploy.sh`). `node server/test.mjs` är godkänt.
  - Notiser från fröken efter 3, 7 och 14 dagar utan att appen öppnats, kl. 16–18. Ingen kompisfunktion.
  - Nyheter till alla: `node tools/push-nyhet.mjs <id> "<titel>" "<text>" [--tyst N] [--prov]`.
- **Självuppdatering 1.6.1** är ute: välkommen tillbaka-gåvan (300 kr efter minst 3 dagar) och pushkoden i notiser.js.
- **Appversion 1.5** (push-pluginet, aps-environment, App Store-texter åk 1–4 och syskon) är inskickad: se «Väntar på».
- **App Store:** 1.4 (bygge 6) är ute. Julhändelsen 6848756494 är PUBLISHED (20 dec–6 jan).

## Väntar på
- **Apple:** 1.5 bygge 7, inskick 9a0ddf5b (WAITING_FOR_REVIEW, AFTER_APPROVAL). TestFlight: bygge 7 IN_BETA_TESTING, Carl INSTALLED. App Privacy är redan publicerad (Device ID, App Functionality).
- När 1.5 är ute: kolla att `GET https://pixelskolan.8bitcat.io/` visar `koder` > 0 (de första pushkoderna).

## Klart i den här sessionen
- **UX:** u1–u6 och m1–m3.
- **Animationer:** a1–a6.
- **Utbyggnad:**
  - s1 Veckans rapport, s2 Veckans läxa, s3 Fröken minns, s4 Veckans ord, s5 Jullovskalendern och s6 Nivåtest.
  - s7 Syskon: `elever.js`, upp till 4 elever. Bytet görs vid start, och elever.js importeras före iso.js.
  - s8 Årskurs 1: `uppgifter1.js`, 51 nivåer, fliken Skutt.
- **Försäljning:**
  - p1: nya App Store-bilder med rubriker.
  - p2: bara Sverige och Finland.
  - p3: djuplänken till julkalendern och julhändelsen.
  - p4: Betygsätt och tipsa.
  - p5: förhandsfilm.
- **Rättat i alla årskurser:**
  - «Ställ klockan på klockan sex» heter nu «på sex».
  - Svarsrutan i Skriv ordet på låg tavla.

## Nästa steg
- Inget mer planerat. Apple meddelar tornet beslutet om 1.5.
- **Klart i den här sessionen** nedan gäller 17–18 dec (rapporten).

## Öppna frågor
- Inga.

## Bevis
- **BESLUT.md:** alla val med datum, inklusive s1–s8, p1–p5, 1.6.0 och namnvalet (behålls, Pixelskolan står inte i NAMNVAL.md).
- **Prov:** BASE är `http://127.0.0.1:8824/`, och skripten lägger själva till index.html.
  - `node tools/syskon-prov.cjs`: 17 ✓, ALLT OK.
  - `node tools/ak1-prov.mjs`: 51 nivåer, 20 400 uppgifter, 0 fel.
  - `node tools/utbyggnad-prov.cjs`: 40 ✓, ALLT OK.
  - `node tools/betyg-prov.cjs`: ALLT GRÖNT.
- **Commits:**
  - 422c4ec … b2d3876 (s1–s6, p4) och 1716106 (v1.5.8).
  - f11d186 (1.4 inskickad).
  - f8388fb och 65a8ce5 (s7, s8), 7f6ea5c (v1.6.0) och f43f492.
  - Allt är pushat till 8bitcat/pixelskolan.

## Så görs det
- **Bygge:** `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg …` ger `bygg:<nr>`. Kör sedan `jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/pixelskolan/ios-linux/bygg.sh ps <version>`.
- **Efter VALID:**
  - `node D:/GamesProjects/mobilfabriken/app/tools/asc-testflight.mjs --bundle io.eightbitcat.pixelskolan`
  - `asc-app.mjs bygge`, sedan `koll` och sist `skicka`. Kör `skicka` bara en gång.
- **Push och OTA:** `T=$(gh auth token --user 8bitcat)`, credential.helper-tricket och `node tools/release.mjs <ver> "<rubrik>"` med `GH_TOKEN=$T`.
- **ASC-nyckeln delas av alla sessioner.** Ett anrop i taget, och vänta 60 s vid 429.
