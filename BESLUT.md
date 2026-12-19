# Pixelskolan – beslut

## 1.5 / appen 1.3 – Expansion E1–E6 «Årskurs 4» (2026-12-14)

Startsignal från Kontrolltornet (Carls klick): utbyggnad i alla dimensioner E1–E6 i samma version.
Innehållet släpps som självuppdatering (webben 1.5.0, når appen 1.2 direkt). De nya pluginen (köp,
påminnelser, Game Center) kräver appen 1.3, som byggs hemma och skickas in.

Rekommenderade val (ingen fråga till Carl):

- **E1 Ny värld:** *Årskurs 4* med 59 nivåer (51 i `uppgifter4.js` + 8 i Gånger: tabellerna 6–9, 11, 12,
  blandat 1–12, division med tabellerna). Åk 2 har 60 och åk 3 81 nivåer, så +42 %. Svårigheten stiger
  inom varje ämne (talen till 10 000 → ekvationer och problemlösning i flera steg). Väljs i början och
  under 🧑 Figur och klass; sparas som `matte4`, `ganger4` … (åk 2 och 3 rörs inte). Underrubriken i
  App Store blir «Gångertabell & klockan åk 2–4».
- **E2 Nya figurer:** sex husdjur som låses upp med stjärnor (10, 30, 60, 100, 150, 220 ⭐) och bor i
  klassrummet, plus draken Glöd (hela albumet) och katten Morris (Fyrans paket). Pixelkartor i koden,
  ingen GPU-kö behövdes.
- **E3 Samlingar och kosmetika:** klistermärkesalbumet (24 märken, 4 sidor; full sida 1 000 kr, hela
  albumet Regnbågskritan + draken + 3 000 kr) och kritlådan (8 kritor som färgar tavlan, 4 köps för
  kronor i spelet).
- **E4 Köp:** fyra nya köp, bara i appen 1.3 och **bara på föräldrasidan bakom en föräldraspärr**
  (tvåsiffrigt gånger tvåsiffrigt). Startpaketet 0,99 USD, Fyrans paket 2,99 USD («Populärast»),
  Allt-paketet 4,99 USD («Bäst värde»), Pengapåse 0,99 USD (förbrukningsbar). Inga befintliga köp fanns,
  så inget pris ändras. *Avsteg från grundreglerna:* ingen startpaketsruta vid start (G2) och ingen
  19,99-nivå – Pixelskolan är en läxapp för barn i åk 2–4 (marknadsföringslagen, Apples 1.3 och G7).
  Ingen figur säger «köp». Allt lärande är gratis.
- **E5 Uppdrag och Game Center:** tre dagliga uppdrag (300–400 kr, alla tre +500 kr och ett märke),
  12 prestationer (även i Game Center) och topplistan «Flest stjärnor». In-App Event «Årskurs 4 öppnar»
  (MAJOR_UPDATE) lanserar utbyggnaden.
- **E6 Nytt:** NYTT-märken på Ryggsäcken, flikarna, nya djur och Årskurs 4; «🎉 Nytt i Pixelskolan»
  en gång för den som spelat förut; lokala påminnelser (frågan i rastrutan efter andra lektionen, högst en
  om dagen kl. 16, av/på på föräldrasidan); «Nyheter i versionen» på svenska (appens enda språk).
- **Ljud:** de befintliga ljuden (`play('ok')`, `play('click')`) räcker. Inget nytt ljud i kön.
- **Statistik (grundregel 10):** läggs inte till. Det skulle ändra App Privacy («ingen insamling av data»)
  i en barnapp. Game Center och påminnelserna lämnar inget till oss.
- **Kommat på tavlan:** kritans komma var två pixlar och såg ut som en punkt. Nu tre pixlar med en
  tydlig svans (decimaltalen i åk 4).

### Provspel (Playwright, `tools/utbyggnad-prov.cjs`, 32 av 32 ✓) och `tools/ak4-prov.mjs` (51 nivåer × 400 uppgifter, 0 fel)

| | |
|---|---|
| ![](docs/utbyggnad-1.5/02-ak4-ekvation.png) Åk 4: ekvationer | ![](docs/utbyggnad-1.5/03-ak4-division.png) Gånger: division med tabellerna |
| ![](docs/utbyggnad-1.5/05-rast-klistermarke.png) Rasten: nytt klistermärke | ![](docs/utbyggnad-1.5/06-ryggsack-album.png) Albumet |
| ![](docs/utbyggnad-1.5/07-husdjur.png) Husdjuren | ![](docs/utbyggnad-1.5/08-kaninen-i-klassrummet.png) Kaninen i klassrummet |
| ![](docs/utbyggnad-1.5/06-ryggsack-kritor.png) Kritlådan | ![](docs/utbyggnad-1.5/06-ryggsack-uppdrag.png) Dagens uppdrag |
| ![](docs/utbyggnad-1.5/09-notisfraga.png) Frågan om påminnelser | ![](docs/utbyggnad-1.5/11-sparr.png) Föräldraspärren |
| ![](docs/utbyggnad-1.5/12-extrapaket.png) Extrapaketen | ![](docs/utbyggnad-1.5/13-nyheter.png) Nytt i Pixelskolan |

### Släpp och inskick (2026-12-14)
- **Webben 1.5.0** ute som självuppdatering (tagg v1.5.0, OTA-paket på GitHub-releasen).
- **App 1.3 bygge 4** byggt hemma (xtool, byggkön job-000069), VALID 16:20. Inskickskoll 0 fel, 1 varning (iPad: 5 iPad 13"-bilder finns). TestFlight: IN_BETA_TESTING, Carl INSTALLED.
- **Inskick 85675411** (WAITING_FOR_REVIEW, AFTER_APPROVAL): version 1.3 + köpen startpaket, fyranpaket, allt, pengar3000.
- **Eventet «Årskurs 4 öppnar» i ett eget inskick 9ef33a85** (WAITING_FOR_REVIEW). Apple kräver deepLink vid inskick, men bygge 4 saknar URL-schema. Rekommenderat val: länken går till webbversionen (https://8bitcat.github.io/pixelskolan/), som i Jupiter Incident. `pixelskolan://` (CFBundleURLTypes) ligger nu i ios-linux/mall/Info.plist och följer med nästa bygge, och då byts länken.
- 2026-12-14 22:38 · **1.3 är ute i App Store.** Inget nytt inskick nu (rekommenderat val): att bara lägga till `pixelskolan://` är inte värt en granskning. Händelsen går med webblänken till 16 jan. Schemat följer med nästa riktiga version.
- 2026-12-14 23:40 · **Djuplänken in i appen (Carl: «gör om så att det funkar med appen»).** Länken `pixelskolan://arskurs4` registreras som URL-schema, och @capacitor/app tar emot den (djuplank.js). Appen öppnar då rutan «Nytt i Pixelskolan» om årskurs 4, för den som redan har en figur. Provet E i utbyggnad-prov är grönt, bild 16-djuplank.png.
  - Webben 1.5.1 är ute som självuppdatering.
  - App 1.3.1, bygge 5: VALID, och TestFlight IN_BETA_TESTING med Carl INSTALLED.
  - Inskick 011e4566, AFTER_APPROVAL.
  - **Händelsens deepLink byts till `pixelskolan://arskurs4` när 1.3.1 är ute** (`lank` i app/tools/asc-event.mjs + `asc-event.mjs skapa ak4`). Byts den innan går länken inte att öppna för den som har 1.3.
- 2026-12-15 02:15 · **1.3.1 är ute i App Store.** Händelsens länk kunde inte bytas: «Årskurs 4 öppnar» (6847172389) är APPROVED, och Apple tillåter då bara ändring av tider och prioritet (409 UPDATE_APP_EVENT_LIMITED_UPDATE_ALLOWED). Rekommenderat val: händelsen går som den är, med webblänken, 16 dec–16 jan. Att göra en ny händelse med djuplänken skulle kräva ny granskning och ge två likadana händelser samtidigt. Inget nytt inskick behövs. Nästa händelse får `pixelskolan://` från början.
- 2026-12-15 02:45 · **Tornets uppdrag «🔗 Dela + Fler spel».** Pixelskolan räknas som utbildning, så bara delningen gäller, och rutan bara för att den redan fanns.
  - **Dela:** appen delar ingenting (ingen dela-knapp, ingen länk till någon annan). Inget att rätta. `flerspel8.js` är inkopierad oförändrad, så `flerspel8.dela({ id: '6821125548', … })` finns om en delning byggs.
  - **Fler spel:** rutan låg öppet på föräldrasidan, som barnen når via ?. Den ligger nu bakom föräldraspärren (`sparr.js`, samma spärr som Extrapaketen) under knappen «🎮 Fler spel». Listan hämtas med `flerspel8.hamta` (appar.8bitcat.io, bara spel som är ute). Inbyggd reservlista utan nät.
  - **Rekommenderat val om åldern:** tjänsten säger inget om åldersgränsen. Därför visas bara appar med 4+ i App Store (`ALDER_OK` i flerspel.js, kollat 15 dec). Imperium (9+) åker ut. Ett nytt spel kommer med först när det läggs in där.
  - Ingen CSP i index.html, så inget att lägga till där.
  - Prov: `tools/betyg-prov.cjs` ALLT GRÖNT (spärren, fel svar, hämtad lista, utan nät), `tools/utbyggnad-prov.cjs` ALLT OK. Bilder i `docs/flerspel-1.5.2/`.
  - Släpps som självuppdatering 1.5.2. Granskningsnoten i app/appstore.md följer med nästa version.
- 2026-12-15 03:15 · **Fler spel sållas på tjänstens åldersgräns.** Tjänsten /flerspel skickar nu `alder` på varje spel (tornets förslag, genomfört). `flerspel8.js` får inte ändras och skickar inte `maxalder`, så Pixelskolan sållar själv på `alder === '4+'`, med samma resultat. ALDER_OK gäller bara när fältet saknas (reservlistan, en sparad lista från före 15 dec). Nya 4+-spel kommer nu med av sig själva: i dag 22 st, bild `docs/flerspel-1.5.2/flerspel-live-iphone.png`. Prov: betyg-prov ALLT GRÖNT, med ett 4+-spel utanför ALDER_OK som ska med och 9+ och 12+ som ska bort. Släpps som självuppdatering 1.5.3.
- 2026-12-16 · **Ljudfixen (tornet, superprio: «ljudet fungerar inte»).** På iPhone var musiken tyst: Capacitors filserver svarar mp3 med status 0, och `defaultLoad` i sf/js/core/music.js kastade filen (`!res.ok`). Rättat i f23ba48 (`!res.ok && res.status !== 0`). Det är spelets enda ljudhämtning. Effekterna (sound.js) är syntetiserade och berördes aldrig. Nytt prov `tools/ljud-status0-prov.cjs`: varje mp3-svar görs till status 0, och alla tio låtar laddas. Motprovet visar att den gamla raden gav tyst. betyg-prov ALLT GRÖNT, utbyggnad-prov ALLT OK, ak4-prov 0 fel. **Rekommenderat val:** släpps som självuppdatering 1.5.4 (tagg v1.5.4, paketet 7,0 MB på releasen, webbens version.json = 1.5.4, paketets music.js har rättningen). Inget nytt App Store-bygge: 1.3.1 hämtar 1.5.4 vid start och byter när barnet inte är mitt i något. Kvar: lyssna på telefonen. Jag kan inte höra iPhonen härifrån, så det gör Carl (starta appen, vänta på «ny version», starta om, och musiken ska höras i rummet och i staden).
- 2026-12-17 16:10 · **Apprapporten (tornet, Carl: «gör den för de appar som inte fått den … och genomför allt den kommer fram till»).** https://kingensdator.taildec823.ts.net/rapport/pixelskolan/ (fem flikar, 29 förslag). Störst: på iPhone ligger figurskaparens namnfält under kanten, «Ja tack»/«Nej tack» till påminnelser ligger bakom «En lektion till» i andra rasten, guiden har «Nästa» i stället för att barnet trycker på knappen (grundregel 1c), och lektionsknapparna är 18–30 punkter. Försäljning: 0 nedladdningar sedan 14 nov trots 1 115 visningar, och 0 av 74 som öppnade sidan hämtade. Rekommenderat val: alla förslag byggs utom de som kräver ny grafik (ingen) och Apple Search Ads (kräver Carls ja). Ingen kod ändrad i rapporten.
- 2026-12-17 17:40 · u1 Figurskaparen: namnet överst, åtta flikar med text och «⋯ Mer» (resten av flikarna och namnskyltens färger), ✕ 44×40 i alla rutor. Avvikelse: «Mer» visar de övriga flikarna i en andra rad i stället för en lista, så att allt nås med ett tryck. Bara på låga skärmar (≤540 hög); iPad oförändrad.
- 2026-12-17 18:30 · u3 Guiden enligt grundregel 1c: ingen Nästa på steg som pekar på en knapp. Skärmen tonas runt knappen, guiden går vidare när barnet trycker. Ordning: Sätt dig → svara på tavlan (första Klar) → flikarna (förklarar, har Nästa) → efter första rasten: Ryggsäcken → Figur och klass → Gallerian. Bubblan ligger på listen under lektionen så att tavlan syns.
- 2026-12-17 19:05 · u4 Lektionen på telefonen (bilden ≤760 bred): ämnena under «📚 Matte ▾» (öppnas i rutan, inte som ruta ovanpå), sifferknapparna 44 hög, svarsknapparna 40, Nivåer/Läs upp/Res dig 30. Tavlan provritar texten: får sista raden inte plats ritas allt med mindre krita (gäller tavlor med text, alla skärmar).
- 2026-12-17 19:45 · u5 Listen: «🚪 Ut till gallerian» i alla butiker, «❓ Hjälp» och «🔊 Ljud på/🔇 Ljud av» med text, ↺ borta ur listen. «↺ Börja om» ligger på föräldrasidan och kräver föräldraspärren (spärren ersätter confirm-rutan). Helt nya spelare får inga NYTT-märken (ak4, ryggsäcken, flikarna). Listen på telefonen liggande är 110 bred med 36 höga knappar som får bryta rad (förut 90 + nowrap, som drog ut den till ~130).
- 2026-12-17 20:30 · u6 Långa rutor: «▼ mer» (klistrad längst ner, ett tryck rullar) i alla rutor som har mer under kanten. På låga skärmar (≤540): rutan 780 bred, rubrik och text mindre, Extrapaket och uppdragen i två kolumner, föräldrasidan i två spalter, nivåkorten täta (numret bredvid namnet). Mätt på 726×369: Ryggsäcken 127→100 %, Föräldrar 157→100 %, Extrapaket 147→100 %, Nivåer 348→174 % (med «▼ mer»). Din klass görs kortare i m1.
- 2026-12-17 20:30 · Känt fel i tools/betyg-prov.cjs (fanns före rapportens ändringar, första körningen efter u1): «E iphone: utan nät den inbyggda listan med egna ikoner» – ikonerna laddas inte i provets nätlösa läge. Övriga kontroller gröna. Rörs inte nu.
- 2026-12-17 21:00 · m1 Din klass: fröken och kompisarna ligger under «✏️ Döp klassen» (alltid hopfällt när rutan öppnas, även från 🧑 Figur och klass – ett tryck öppnar). Bara en «↺ Gör om figuren» (i figurkortet), knappen i foten är borta. Låga skärmar: figuren till vänster, årskurs och klass till höger – 393 % → 100 % på 726×369.
- 2026-12-17 21:20 · m2 Välkommen tillbaka: 3 s efter «VÄLKOMMEN TILLBAKA» säger fröken «DAGENS UPPDRAG: <första oklara>. TITTA I RYGGSÄCKEN!» (bara om man står i klassrummet). 🎒 lyser (guldram som blinkar) tills ryggsäcken öppnats i dag eller alla uppdrag är klara (`oppnadDag` i utbyggnadens sparfil).
- 2026-12-17 21:45 · m3 Hemma: tomt förråd → «Köp en möbel i Möbeljätten» + knappen «🛋️ Till Möbeljätten» (går rakt in i butiken; ut-knappen lämnar på plan 2). Första möbeln lyser tills något ställts ut; när man valt den visar en pil «PÅ GOLVET»/«PÅ VÄGGEN» var den kan stå (bara innan första möbeln står ute).
- 2026-12-17 22:10 · a1 Rätt svar: en grön kritbock ritas på 0,3 s bredvid «RÄTT!» med gnistor i 0,7 s, rutan i stapeln poppar (skala 1,7), Klar studsar. Tre rätt på första försöket i rad → en ⭐ flyger från tavlan till rutan i stapeln (ljudet «coin»). Ingen extra belöning, bara känsla. Filmat med pausad klocka.
- 2026-12-17 22:30 · a2 Beskeden: kö i toast() (sf/js/core/ui.js) – ett i taget, 2 s när fler väntar annars 3 s. De glider in från höger nere i hörnet (telefon liggande: över listen, 104 bred). Med en ruta öppen ligger de i rutans rubrikrad till vänster om ✕ (rubrikerna är vänsterställda).
- 2026-12-17 22:50 · a3 Rasten: nivåns stjärnor tänds en i taget (0,38 s isär, «coin»), sedan räknas kronorna upp från 0 på 0,7 s och «+300 kr» flyger till plånboken i skylten, som poppar («buy»). Av med «minska rörelse».
- 2026-12-17 23:10 · a4 Pratbubblorna i närbilden: bredare (≤230 bildpunkter) och högst två rader, så att de ryms i listen under tavlan. Ingen bubbla lyfts längre upp över tavlan; får de inte plats bredvid varandra visas frökens och de nyaste.
- 2026-12-17 23:25 · a6 Lektionsrutan glider upp från nederkanten (0,38 s) när figuren satt sig, samtidigt som bilden tonas in. Bara när man sätter sig, inte vid varje ny uppgift. Av med «minska rörelse».
- 2026-12-17 23:50 · a5 Husdjuret flyttar in: valet stänger ryggsäcken, figuren går till djuret (står man i klassrummet) och säger «VÄLKOMMEN!»; då hoppar djuret tre gånger och ett pixelhjärta stiger (1,8 s). Sitter man i bänken sker hoppet direkt. Avvikelse: ingen kameraåkning – klassrummet rullar inte, hela rummet syns redan.
- 2026-12-17 s1 Föräldrarapporten: «📊 Veckans rapport» på föräldrasidan: lektioner, stjärnor och minuter senaste 7 dagarna, staplar per dag, ämnen/nivåer och felen flest gånger. Sparas bara i enheten (minne.js, localStorage pixelskolan_logg).
- 2026-12-17 s3 Fröken minns fel: en uppgift som blev fel på första försöket kommer tillbaka som uppgift 2 eller 4 i nästa lektion (fröken säger det) och igen dagen efter; den räknas som inlärd efter två rätt på första försöket olika dagar. Inte i läsförståelsen. Max 30 sparade.
- 2026-12-17 s2 Veckans läxa: «📝 Veckans läxa» på föräldrasidan bakom spärren (ämne + nivå i nuvarande årskurs). Läxan står först i 🎒 Uppdrag varje dag tills den byts, ger 600 kr (dubbla) en gång per dag, «Gör läxan» sätter barnet vid bänken på rätt nivå, fröken säger den vid start. Räknas inte in i de tre uppdragens bonus.
- 2026-12-17 s5 Jullovskalendern: «🎄 Julkalendern» i klassrummets lista 20 dec–6 jan (lyser när en lucka väntar, fröken säger det vid start). 18 luckor, 1–2 öppna direkt, sedan en per dag; missade går att ta igen. Luckan öppnas med en fråga med svarsknappar ur en nivå barnet redan nått, och ger ett klistermärke (200 kr när albumet är fullt). Provdag: localStorage pixelskolan_testdag.
- 2026-12-17 s4 Veckans ord: «✏️ Veckans ord» på föräldrasidan bakom spärren (textruta, högst 15 ord med a–ö, högst 14 bokstäver). Under Svenska i lektionsrutan: «✏️ Stavningsförhör» (lyser när orden är nya). Fröken läser upp varje ord, barnet skriver med bokstavsknapparna, efter två fel stavas ordet högt och på tavlan. 1–3 stjärnor, bästa resultat visas.
- 2026-12-17 s6 Nivåtest: erbjuds en gång när man sätter sig efter första lektionen och finns alltid som «🧭 Nivåtest» i 🎯 Nivåer. Två uppgifter per ämne (Matte, Gånger, Klockan, Svenska, Engelska; NO/SO och läsförståelsen är inte med): mittennivån först, sedan upp eller ner. Nivåerna följer skolårets ordning, så testet väljer hur långt i året barnet kommit. Resultattabell och 1–3 stjärnor.
- 2026-12-17 p4 Betygsätt och tipsa: «💛 Betygsätt och tipsa» på föräldrasidan, bakom spärren: «⭐ Betygsätt i App Store» (action=write-review) och «✉️ Tipsa en annan förälder» (delningsrutan, annars mejl) med App Store-länk ct=tipsa. Föräldrasidans knappar mindre på låg skärm (nio knappar).
- 2026-12-17 Släppt 1.5.8 (OTA): a4–a6, s1–s6, p4. Första release.mjs stannade i app/paket.mjs (build.mjs stoppar bokstavliga https-länkar), rättat i flerspel.js och paketet uppladdat separat.
- 2026-12-17 p3 In-App Event «Jullovskalendern» (6848756494, SPECIAL_EVENT, HIGH): publiceras 18 dec 09:00, går 20 dec–6 jan svensk tid, djuplänk pixelskolan://julkalendern (släppt i 1.5.9 OTA, öppnar kalendern i klassrummet). Bilder i app/store/event-jul (kort 1920×1080 med fröken «LUCKA 5 I JULKALENDERN VÄNTAR», sida 1080×1920 med kalendern). Inskickad: reviewSubmission 0a3252f2, WAITING_FOR_REVIEW. 174 länder (utan Kina).
- 2026-12-17 p2 Länder: appen är bara på svenska, så den finns nu bara i Sverige och Finland (asc-app.mjs lander --bara SWE,FIN, 172 länder avstängda). Tillbaka till alla utom Kina: asc-app.mjs lander + slå på länderna igen.
- 2026-12-17 p1 App Store-bilder: sex stående bilder med rapportens rubriker («Gångertabellen som i läxan», «Skriv svaret på tavlan», «Stjärnorna blir pengar i gallerian», «Veckans ord och läxa», «Åk 2, 3 och 4: 200 nivåer», «Shoppa för stjärnorna»), iPhone 6,3" + iPad 13", uppladdade till 1.4 (gamla 5 borttagna). Rubriken krymper själv om ett ord inte ryms.
- 2026-12-17 p5 Förhandsfilm: 18 s, 1920×886 (IPHONE_65 liggande), 30 bilder/s, tyst AAC-spår: sätta sig, två rätt svar, rasten med stjärnor och kronor, gå till gallerian. Filmad bild för bild (pausad klocka), app/store/film/forhand-1.4.mp4. COMPLETE hos Apple.
- 2026-12-17 Namnval: Pixelskolan står inte i NAMNVAL.md → namnet behålls.
- 2026-12-17 Appversion 1.4 bygge 6 (hemma, xtool): VALID, TestFlight IN_BETA_TESTING, Carl INSTALLED. Game Center kopplat (asc-gamecenter koppla 1.4). Granskningsnoten uppdaterad (Tipsa = enda delningen, bakom spärren; djuplänken julkalendern). Inskickad AFTER_APPROVAL, inskick 5a1be185, WAITING_FOR_REVIEW. inskickskoll 0 fel (1 varning: iPad, bilder finns).
- 2026-12-17 s7 Syskon på samma enhet: elever.js (importeras före iso.js). Upp till 4 elever; den aktiva elevens nycklar ligger som förut i localStorage, de andras i `pixelskolan_elever`. Bytet sker vid start (bytElev skriver vem som ska spela och laddar om; modulen byter nycklarna innan något annat läser dem), så inget minne kan skriva över fel elev. Delat: köpen (pixelskolan_kop), betygsfrågan, påminnelserna, repair1, testdag. kopStart lämnar ut paketens kritor och katt lokalt till varje elev. «Vem spelar?» visas vid start när det finns ≥2 elever (inte direkt efter ett byte); «👥 Byt elev» i Din klass; «👥 Syskon» på föräldrasidan (lägg till, ta bort med bekräftelse). Lägg till syskon från «Vem spelar?» kräver föräldraspärren.
- 2026-12-17 s8 Årskurs 1: uppgifter1.js, 51 nivåer (matte 18: talen till 10 och 20, större/mindre med < > =, plus/minus till 10 och 20, tiokompisar, talrader, udda/jämnt, pengar, former, jämföra, plus över tiotalet; Skutt 6 (fliken Gånger heter Skutt i åk 1, utan huvudräkning/meddelande); klockan 7: hel, halv, ställ klockan, veckodagar, dygnet; svenska 11: första/sista bokstaven, stor och liten bokstav (små bokstäver på knapparna, kritan har bara versaler), vokal/konsonant, alfabetet, räkna bokstäver, ljuda ihop, rim, läsa meningar, skiljetecken, skriv ordet; engelska 5; NO/SO 4). Kritan fick < och >. Nycklarna matte1 … (LVKEY). Totalt 251 nivåer.
- 2026-12-17 Rättat i alla årskurser: «Ställ klockan på klockan sex» → «på sex»; i Skriv ordet hamnade svarsrutan under tavlans kant på liggande iPhone (raderna under ordet kortas när tavlan är låg).
- 2026-12-17 Släppt v1.6.0 «Årskurs 1 och syskon» (självuppdatering, paketet 7,05 MB). «Nytt i Pixelskolan» (nyheter16) visas en gång för den som spelat förut; nya spelare får den inte. Rekommenderat val: App Store-texterna (åk 2–4) ändras först med nästa appversion – 1.4 ligger redan hos App Review och ska inte dras tillbaka för det.
- 2026-12-18 Appversion 1.4 bygge 6 är godkänd och ute (READY_FOR_SALE), och julhändelsen 6848756494 är PUBLISHED. p6 Apple Ads stryks: ny regel 18 dec, Apple Ads föreslås aldrig.

### Servernotiser (tornet 19 dec, grundregel 5 + bonus 15)
- 2026-12-19 **Servernotiser i Pixelskolan (Carls klick i tornet «Grundregler: Servernotiser»).** Det ändrar beslutet från 14 dec om att inget ska lämna enheten. Rekommenderade val för en barnapp:
  - **Server:** `pixelskolan.8bitcat.io` (Cloudflare gratisnivå, `server/`, `tools/server-deploy.sh`). Den sparar bara pushkoden, tidszonen och när appen senast öppnades. Inget namn och inget konto. En kod som varit tyst i 5 veckor glöms.
  - **Ingen kompisfunktion** («din kompis spelar»): barnen ska inte se eller nå andra barn. Bara kom-tillbaka-notiser och nyheter.
  - **Kom tillbaka (bonus 15):** notiser från fröken efter 3, 7 och 14 dagar utan att appen öppnats, kl. 16–18 i telefonens tid (efter skolan). Sedan är det tyst. Högst en om dygnet, aldrig reklam. Larm i Durable Object varje timme (kontots cron-kvot är slut), högst 45 per varv.
  - **Nyheter (E6):** `node tools/push-nyhet.mjs <id> "<titel>" "<text>" [--tyst N] [--prov]`, bara 9–19 i telefonens tid, samma id skickas aldrig två gånger.
  - **Lov:** ingen ny fråga. Pushkoden skickas bara när påminnelserna är på (frågan i rasten efter andra lektionen, av/på på föräldrasidan), med samma iOS-lov. Av = koden tas bort på servern.
  - **Inga dubbletter:** med servernotiser läggs bara den lokala påminnelsen dag 2. Servern tar dag 3, 7 och 14. Den lokala dag 5-texten handlar nu om årskurs 1 och syskonen (gällde årskurs 4).
  - **Välkommen tillbaka-gåvan:** den som kommer tillbaka efter minst 3 dagar får 300 kr av fröken (per elev, vid start eller när appen kommer fram). Fungerar också i 1.4 via självuppdateringen.
  - **App Privacy:** Device ID, App Functionality, inte kopplat, ingen spårning (`tools/privacy-push.rb lagg-till`), sätts vid inskicket. Integritetssidan är omskriven (pushkoden; den sa felaktigt «inga köp» och «åk 2 och 3»).
  - **Appversion 1.5:** push-pluginet och `aps-environment` kräver ett nytt bygge. App Store-texterna ändras samtidigt till åk 1–4 och syskon (överlämningens nästa steg). Undertiteln är nu «Gångertabell & klockan åk 1–4». App Store-bilderna står kvar (rubriken «Åk 2, 3 och 4» stämmer fortfarande, inget nytt bygge av bilder nu).
  - Prov: `node server/test.mjs` SERVERTEST GODKÄNT (17/17, Apple godtar JWT:n för topic io.eightbitcat.pixelskolan), `node tools/push-prov.cjs` ALLT OK (14/14). Bild `docs/push-1.5/01-gava.png`.
- 2026-12-19 Självuppdatering 1.6.1 «Välkommen tillbaka-gåvan och påminnelser från fröken» ute (paketet 7,05 MB). Regressionsprov: syskon ALLT OK, utbyggnad ALLT OK, betyg ALLT GRÖNT.
- 2026-12-19 Appversion 1.5 bygge 7 (hemma, byggkön job-000329): ny App Store-profil med push (den gamla blev ogiltig när push slogs på), inskickskoll 0 fel (1 varning: iPad, bilderna finns). VALID, TestFlight IN_BETA_TESTING, Carl INSTALLED. App Privacy: Device ID · App Functionality · inte kopplat (publicerad). Undertitel «Gångertabell & klockan åk 1–4», texter med syskon, granskningsnoten kortad till 3634 tecken. Game Center kopplat. Inskickad AFTER_APPROVAL, inskick 9a0ddf5b. Inga nya köp. Apples timkvot för den delade API-nyckeln var slut i över en timme (429), så stegen fick vänta.
- 2026-12-19 Notistexterna från servern gjordes neutrala efter tornets granskning (barnapp, 4.5.4/1.3): inga gåvor, pengar eller gallerian nämns, bara fröken, klassen och en ny uppgift. Gåvan ges fortfarande i appen. Driftsatt, servertestet godkänt. Frågan om lov kommer bara efter «Ja tack» i rasten efter andra lektionen (aldrig vid start).
