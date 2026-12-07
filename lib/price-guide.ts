/**
 * Cjenovnik radova za Crnu Goru — javne stranice /cijene i /cijene/[slug].
 *
 * SVE CIJENE SU OKVIRNE (EUR), procjena za tržište Crne Gore.
 * Da ispravite cijenu: promijenite `min` / `max` ovdje i objavite — stranice se same ažuriraju.
 * `labor: true` = samo rad (bez materijala); inače stavka uključuje i materijal (piše u `note`).
 */

export const PRICE_GUIDE_UPDATED = "decembar 2026.";

export type PriceUnit = "m²" | "m" | "kom" | "paušal" | "sat" | "km";

export type PriceItem = {
  id: string;
  label: string;
  unit: PriceUnit;
  min: number;
  max: number;
  /** Početna količina u kalkulatoru (0 = stavka isključena dok korisnik ne unese). */
  defaultQty: number;
  labor?: boolean;
  note?: string;
};

export type PriceGuide = {
  slug: string;
  /** Kratak naziv posla (lista, breadcrumbs). */
  name: string;
  /** Slug kategorije iz lib/categories.ts (za zahtjev i povezane stranice). */
  categorySlug: string;
  /** Okvirni raspon za tipičan posao — prikazuje se odmah ispod naslova. */
  headline: { min: number; max: number; text: string };
  intro: string;
  items: PriceItem[];
  factors: string[];
  faqs: { q: string; a: string }[];
};

export const PRICE_GUIDES: PriceGuide[] = [
  {
    slug: "renoviranje-kupatila",
    name: "Renoviranje kupatila",
    categorySlug: "keramicar",
    headline: { min: 2500, max: 6500, text: "kompletno kupatilo 4–6 m², rad i materijal srednje klase" },
    intro:
      "Kompletno renoviranje kupatila je jedan od najskupljih radova u stanu, jer obuhvata rušenje, vodu i struju, hidroizolaciju, pločice i sanitarije. Cijena po m² je kod malih kupatila veća nego kod velikih, jer se isti poslovi (vodoinstalacija, sanitarije) plaćaju bez obzira na kvadraturu.",
    items: [
      { id: "demontaza", label: "Demontaža stare sanitarije (WC, umivaonik, kada/tuš)", unit: "kom", min: 25, max: 45, defaultQty: 3, labor: true },
      { id: "rusenje", label: "Skidanje starih pločica (pod i zidovi)", unit: "m²", min: 6, max: 11, defaultQty: 25, labor: true },
      { id: "voda", label: "Nova vodovodna i kanalizaciona instalacija kupatila", unit: "paušal", min: 350, max: 750, defaultQty: 1, note: "sa cijevima i spojnim materijalom" },
      { id: "hidro", label: "Hidroizolacija (pod i zona tuša)", unit: "m²", min: 10, max: 18, defaultQty: 8, note: "sa materijalom" },
      { id: "plocice-rad", label: "Postavljanje pločica — rad", unit: "m²", min: 15, max: 26, defaultQty: 25, labor: true },
      { id: "plocice-mat", label: "Pločice i ljepak — materijal srednje klase", unit: "m²", min: 15, max: 35, defaultQty: 27 },
      { id: "sanitarije", label: "Sanitarije i baterije (WC, umivaonik, tuš set) — srednja klasa", unit: "paušal", min: 600, max: 1600, defaultQty: 1 },
      { id: "montaza", label: "Montaža sanitarija i galanterije", unit: "kom", min: 25, max: 50, defaultQty: 5, labor: true },
      { id: "sut", label: "Odvoz šuta", unit: "paušal", min: 60, max: 150, defaultQty: 1 },
    ],
    factors: [
      "Kvadratura i visina zidova koje se oblažu pločicama.",
      "Klasa pločica i sanitarija — razlika između jeftinih i premium može biti više hiljada eura.",
      "Da li se mijenjaju cijevi i struja ili samo obloge.",
      "Tuš kabina sa slivnikom u podu (walk-in) je skuplja od kade.",
      "Primorje i ljetna sezona su po pravilu skuplji od kontinentalnog dijela.",
    ],
    faqs: [
      { q: "Koliko traje renoviranje kupatila?", a: "Kompletno kupatilo obično traje 7–15 radnih dana, zavisno od veličine, sušenja hidroizolacije i dostupnosti materijala." },
      { q: "Može li se postaviti nova pločica preko stare?", a: "Ponekad može, ako je stara pločica čvrsta i ravna, ali gubite visinu i ne vidite stanje cijevi ispod. Većina majstora preporučuje skidanje do zida." },
      { q: "Da li je cijena po m² ili po kupatilu?", a: "Majstori najčešće računaju pločice po m², a vodoinstalaciju i montažu po komadu ili paušalno. Zato je najbolje tražiti ponudu za cijelo kupatilo." },
    ],
  },
  {
    slug: "postavljanje-plocica",
    name: "Postavljanje pločica",
    categorySlug: "keramicar",
    headline: { min: 13, max: 25, text: "po m², samo rad keramičara" },
    intro:
      "Cijena postavljanja pločica zavisi od formata pločice, podloge i da li se radi pod ili zid. Veliki formati (60×120 i veći) i mozaik traže više vremena, pa su skuplji po m².",
    items: [
      { id: "pod", label: "Postavljanje podnih pločica — rad", unit: "m²", min: 12, max: 20, defaultQty: 20, labor: true },
      { id: "zid", label: "Postavljanje zidnih pločica — rad", unit: "m²", min: 14, max: 24, defaultQty: 0, labor: true },
      { id: "veliki", label: "Doplata za veliki format (60×120 i veći)", unit: "m²", min: 5, max: 12, defaultQty: 0, labor: true },
      { id: "lajsne", label: "Sokla / lajsne od pločica", unit: "m", min: 4, max: 8, defaultQty: 15, labor: true },
      { id: "izravnavanje", label: "Izravnavanje podloge (masa za izravnavanje)", unit: "m²", min: 6, max: 12, defaultQty: 0, note: "sa materijalom" },
      { id: "ljepak", label: "Ljepak i fug masa", unit: "m²", min: 3, max: 6, defaultQty: 20 },
    ],
    factors: [
      "Format pločice — mali i vrlo veliki formati su skuplji za postavljanje.",
      "Ravnost podloge — ako treba izravnavanje, to se plaća posebno.",
      "Dijagonalno slaganje i sječenje oko mnogo uglova povećavaju cijenu.",
    ],
    faqs: [
      { q: "Da li je fugovanje uračunato?", a: "Kod većine keramičara jeste, ali provjerite u ponudi — neki fugovanje i silikoniranje računaju posebno." },
      { q: "Koliko pločica da kupim viška?", a: "Obično 5–10% više od kvadrature, a za dijagonalno slaganje i do 15%, zbog sječenja i loma." },
    ],
  },
  {
    slug: "krecenje-stana",
    name: "Krečenje stana",
    categorySlug: "moler",
    headline: { min: 200, max: 450, text: "stan 50–60 m² u bijelo (zidovi i plafoni), sa materijalom" },
    intro:
      "Krečenje se računa po m² zidne površine (zidovi + plafoni), a ne po kvadraturi stana. Za stan od 50 m² to je okvirno 125–175 m² za bojenje. Molerske firme u Podgorici objavljuju krečenje u bijelo sa materijalom od oko 1,20–1,50 €/m².",
    items: [
      { id: "bijelo", label: "Krečenje u bijelo, 2 sloja (rad + boja)", unit: "m²", min: 1.2, max: 1.8, defaultQty: 150 },
      { id: "ton", label: "Krečenje u tonu / boji (rad + boja)", unit: "m²", min: 1.4, max: 2.5, defaultQty: 0 },
      { id: "gletovanje", label: "Gletovanje (izravnavanje zidova)", unit: "m²", min: 2, max: 5, defaultQty: 0, note: "zavisi od stanja zida" },
      { id: "pukotine", label: "Sanacija pukotina i oštećenja", unit: "paušal", min: 20, max: 80, defaultQty: 1 },
      { id: "zastita", label: "Zaštita podova i namještaja (folija, traka)", unit: "paušal", min: 0, max: 40, defaultQty: 1, note: "kod mnogih molera uračunato" },
    ],
    factors: [
      "Da li je stan prazan ili namješten — pomjeranje i zaštita namještaja traže vrijeme.",
      "Stanje zidova — vlaga, buđ i pukotine se saniraju prije bojenja.",
      "Tamne boje i tapete traže dodatne slojeve.",
    ],
    faqs: [
      { q: "Koliko traje krečenje stana?", a: "Prazan stan od 50–60 m² obično 2–4 dana. Namješten stan i gletovanje produžavaju posao." },
      { q: "Kako izračunati zidnu površinu?", a: "Obim prostorije × visina zida, plus plafon, minus prozori i vrata. Za brzu procjenu pomnožite kvadraturu stana sa 3." },
    ],
  },
  {
    slug: "gipsani-radovi",
    name: "Gipsani radovi (spušteni plafon, pregradni zid)",
    categorySlug: "gipsar",
    headline: { min: 20, max: 35, text: "po m² spuštenog plafona ili pregradnog zida, sa materijalom" },
    intro:
      "Gips-karton se koristi za spuštene plafone, pregradne zidove i obloge. Cijena obično uključuje konstrukciju, ploče i bandažiranje spojeva, a gletovanje i bojenje se računaju posebno.",
    items: [
      { id: "plafon", label: "Spušteni plafon (konstrukcija + ploče + bandažiranje)", unit: "m²", min: 18, max: 30, defaultQty: 15 },
      { id: "zid", label: "Pregradni zid sa izolacijom", unit: "m²", min: 22, max: 38, defaultQty: 0 },
      { id: "obloga", label: "Obloga zida gips pločama", unit: "m²", min: 14, max: 24, defaultQty: 0 },
      { id: "led", label: "Kaseta / žljeb za LED traku", unit: "m", min: 12, max: 25, defaultQty: 0 },
      { id: "glet", label: "Gletovanje gips površine", unit: "m²", min: 2, max: 5, defaultQty: 15 },
    ],
    factors: [
      "Kombinacija nivoa, kaseta i LED rasvjete povećava cijenu.",
      "Vlagootporne ploče (za kupatilo) su skuplje od standardnih.",
      "Visina prostora — rad sa skele je sporiji.",
    ],
    faqs: [
      { q: "Da li je spušteni plafon skuplji od krečenja?", a: "Jeste, ali rješava neravne plafone, skriva instalacije i omogućava ugradnu rasvjetu." },
    ],
  },
  {
    slug: "elektroinstalacije",
    name: "Elektroinstalacije",
    categorySlug: "elektricar",
    headline: { min: 25, max: 45, text: "po m² stana za kompletnu novu instalaciju" },
    intro:
      "Kompletna nova elektroinstalacija stana se najčešće računa po m², a sitne intervencije po komadu ili izlasku. Cijena zavisi od broja tačaka (utičnice, prekidači, rasvjeta) i da li se štema zid.",
    items: [
      { id: "kompletno", label: "Kompletna nova instalacija stana (štemovanje, kablovi, kutije)", unit: "m²", min: 25, max: 45, defaultQty: 0 },
      { id: "tabla", label: "Nova razvodna tabla sa osiguračima i FID sklopkom", unit: "paušal", min: 150, max: 380, defaultQty: 0 },
      { id: "uticnica", label: "Nova utičnica ili prekidač (ugradnja)", unit: "kom", min: 10, max: 22, defaultQty: 5, labor: true },
      { id: "rasvjeta", label: "Montaža lustera / lampe", unit: "kom", min: 15, max: 35, defaultQty: 2, labor: true },
      { id: "izlazak", label: "Izlazak i dijagnostika kvara", unit: "paušal", min: 15, max: 35, defaultQty: 1 },
    ],
    factors: [
      "Broj tačaka — svaka utičnica, prekidač i rasvjeta se računa.",
      "Štemovanje betonskih zidova je sporije od gips zidova.",
      "Pametne instalacije (pametni prekidači, video interfon) su skuplje.",
    ],
    faqs: [
      { q: "Kada treba mijenjati elektroinstalaciju?", a: "Ako je instalacija starija od 30–40 godina, aluminijumska, ili osigurači često izbacuju — preporučuje se zamjena zbog sigurnosti." },
    ],
  },
  {
    slug: "vodoinstalaterske-usluge",
    name: "Vodoinstalaterske usluge",
    categorySlug: "vodoinstalater",
    headline: { min: 20, max: 70, text: "za uobičajenu intervenciju (izlazak + rad), bez dijelova" },
    intro:
      "Vodoinstalateri sitne poslove najčešće naplaćuju po intervenciji, a veće radove (nova instalacija kupatila ili kuhinje) paušalno. Hitni izlasci noću i vikendom su skuplji.",
    items: [
      { id: "izlazak", label: "Izlazak i pregled", unit: "paušal", min: 15, max: 30, defaultQty: 1 },
      { id: "slavina", label: "Zamjena slavine / baterije", unit: "kom", min: 20, max: 40, defaultQty: 1, labor: true },
      { id: "odgusenje", label: "Odgušenje odvoda / kanalizacije", unit: "kom", min: 30, max: 80, defaultQty: 0, labor: true },
      { id: "wc", label: "Zamjena WC šolje ili vodokotlića", unit: "kom", min: 35, max: 70, defaultQty: 0, labor: true },
      { id: "bojler", label: "Montaža bojlera", unit: "kom", min: 40, max: 80, defaultQty: 0, labor: true },
      { id: "curenje", label: "Lociranje i sanacija curenja", unit: "paušal", min: 40, max: 150, defaultQty: 0, labor: true },
    ],
    factors: [
      "Hitne intervencije noću, vikendom i praznikom se naplaćuju i do duplo.",
      "Pristup cijevima — ako treba štemovati zid ili pod, cijena raste.",
      "Dijelovi (slavina, ventil, sifon) se plaćaju posebno.",
    ],
    faqs: [
      { q: "Koliko košta hitni vodoinstalater?", a: "Hitan izlazak van radnog vremena je obično 30–60 € plus rad, zavisno od grada i doba dana." },
    ],
  },
  {
    slug: "ugradnja-klime",
    name: "Ugradnja i servis klime",
    categorySlug: "klima-servis",
    headline: { min: 100, max: 230, text: "standardna ugradnja split klime (do 3 m cijevi), bez uređaja" },
    intro:
      "Standardna ugradnja obično uključuje do 3 metra bakarnih cijevi, nosače i bušenje jednog otvora. Svaki dodatni metar, kanalica i rad na visini se naplaćuju posebno. Pred ljeto su termini puni, pa je pametno zakazati ranije.",
    items: [
      { id: "ugradnja-12", label: "Ugradnja split klime 9–12k BTU", unit: "kom", min: 100, max: 160, defaultQty: 1 },
      { id: "ugradnja-24", label: "Ugradnja split klime 18–24k BTU", unit: "kom", min: 150, max: 230, defaultQty: 0 },
      { id: "cijev", label: "Dodatni metar instalacije (cijevi, kabl, izolacija)", unit: "m", min: 15, max: 25, defaultQty: 0 },
      { id: "servis", label: "Servis i dubinsko čišćenje", unit: "kom", min: 30, max: 55, defaultQty: 0, labor: true },
      { id: "freon", label: "Dopuna freona", unit: "kom", min: 40, max: 90, defaultQty: 0 },
      { id: "demontaza", label: "Demontaža stare klime", unit: "kom", min: 30, max: 60, defaultQty: 0, labor: true },
    ],
    factors: [
      "Dužina instalacije između unutrašnje i spoljne jedinice.",
      "Rad na visini (alpinisti, korpa) za više spratove.",
      "Sezona — u maju i junu su gužve i cijene više.",
    ],
    faqs: [
      { q: "Koliko često servisirati klimu?", a: "Preporuka je jednom godišnje, prije sezone hlađenja, a kod intenzivnog korišćenja i dva puta." },
    ],
  },
  {
    slug: "servis-bojlera",
    name: "Servis bojlera",
    categorySlug: "servis-bojlera",
    headline: { min: 30, max: 60, text: "čišćenje kamenca i provjera, bez dijelova" },
    intro:
      "Servis bojlera najčešće podrazumijeva pražnjenje, čišćenje kamenca, provjeru grijača i zamjenu anode. Na primorju je voda tvrda pa se kamenac brže skuplja.",
    items: [
      { id: "ciscenje", label: "Čišćenje kamenca i servis", unit: "kom", min: 30, max: 55, defaultQty: 1, labor: true },
      { id: "grijac", label: "Zamjena grijača (rad)", unit: "kom", min: 30, max: 50, defaultQty: 0, labor: true },
      { id: "anoda", label: "Zamjena anode (sa dijelom)", unit: "kom", min: 15, max: 30, defaultQty: 0 },
      { id: "termostat", label: "Zamjena termostata (sa dijelom)", unit: "kom", min: 25, max: 45, defaultQty: 0 },
    ],
    factors: ["Zapremina bojlera i koliko je kamenca.", "Da li je bojler teško dostupan (iznad WC-a, u plafonu)."],
    faqs: [
      { q: "Koliko često čistiti bojler?", a: "Na primorju svake 1–2 godine, u kontinentalnom dijelu svake 2–3 godine." },
    ],
  },
  {
    slug: "parket-i-laminat",
    name: "Parket i laminat",
    categorySlug: "parketar",
    headline: { min: 6, max: 18, text: "po m² za postavljanje, samo rad" },
    intro:
      "Laminat se postavlja brže i jeftinije od parketa. Kod starog parketa često se isplati hoblovanje i lakiranje umjesto zamjene.",
    items: [
      { id: "laminat", label: "Postavljanje laminata (sa podlogom)", unit: "m²", min: 5, max: 9, defaultQty: 30, labor: true },
      { id: "parket", label: "Postavljanje parketa (lijepljenje)", unit: "m²", min: 10, max: 18, defaultQty: 0, labor: true },
      { id: "hoblovanje", label: "Hoblovanje i lakiranje parketa (sa lakom)", unit: "m²", min: 10, max: 18, defaultQty: 0 },
      { id: "lajsne", label: "Postavljanje lajsni", unit: "m", min: 2, max: 4, defaultQty: 35, labor: true },
      { id: "skidanje", label: "Skidanje starog poda", unit: "m²", min: 2, max: 5, defaultQty: 0, labor: true },
    ],
    factors: ["Ravnost podloge.", "Način slaganja (riblja kost je skuplja).", "Broj prelaza i pragova između prostorija."],
    faqs: [
      { q: "Laminat ili parket?", a: "Laminat je jeftiniji i otporniji na ogrebotine, a parket traje decenijama i može se više puta obnoviti hoblovanjem." },
    ],
  },
  {
    slug: "fasada",
    name: "Fasada i izolacija",
    categorySlug: "fasader",
    headline: { min: 25, max: 45, text: "po m² demit fasade sa materijalom (stiropor 5–10 cm)" },
    intro:
      "Termofasada (demit) se računa po m² i najčešće uključuje stiropor ili vunu, mrežicu, ljepak i završni sloj. Skela se često plaća posebno.",
    items: [
      { id: "demit", label: "Demit fasada sa stiroporom (komplet sa materijalom)", unit: "m²", min: 25, max: 40, defaultQty: 150 },
      { id: "vuna", label: "Doplata za kamenu vunu umjesto stiropora", unit: "m²", min: 6, max: 12, defaultQty: 0 },
      { id: "bavalit", label: "Samo završni sloj (bavalit) na postojeću fasadu", unit: "m²", min: 8, max: 15, defaultQty: 0 },
      { id: "skela", label: "Skela (postavljanje i najam)", unit: "m²", min: 2, max: 5, defaultQty: 150 },
      { id: "spalete", label: "Obrada špaleta oko prozora", unit: "m", min: 5, max: 10, defaultQty: 40 },
    ],
    factors: ["Debljina i vrsta izolacije.", "Visina objekta i pristup skeli.", "Broj prozora i uglova (špalete)."],
    faqs: [
      { q: "Koliko se uštedi na grijanju sa demit fasadom?", a: "Zavisno od objekta, najčešće 20–40% troškova grijanja i hlađenja." },
    ],
  },
  {
    slug: "pvc-prozori",
    name: "PVC prozori i vrata",
    categorySlug: "pvc-stolarija",
    headline: { min: 180, max: 350, text: "standardni PVC prozor ~100×140 cm sa ugradnjom" },
    intro:
      "Cijena PVC stolarije zavisi od profila (broja komora), stakla (dvostruko ili trostruko), okova i roletni. Najčešće se daje komplet cijena sa ugradnjom.",
    items: [
      { id: "prozor", label: "PVC prozor ~100×140 cm sa ugradnjom", unit: "kom", min: 180, max: 350, defaultQty: 4 },
      { id: "balkonska", label: "Balkonska vrata ~80×220 cm sa ugradnjom", unit: "kom", min: 300, max: 520, defaultQty: 1 },
      { id: "roletna", label: "Roletna (spoljna, PVC lamele)", unit: "kom", min: 70, max: 160, defaultQty: 0 },
      { id: "komarnik", label: "Komarnik", unit: "kom", min: 25, max: 60, defaultQty: 0 },
      { id: "demontaza", label: "Demontaža starog prozora i odvoz", unit: "kom", min: 15, max: 35, defaultQty: 5, labor: true },
    ],
    factors: ["Broj komora profila i vrsta stakla.", "Dimenzije i otvaranje (kip-drej je skuplji od fiksnog).", "Boja profila — imitacija drveta je skuplja od bijele."],
    faqs: [
      { q: "Koliko traje ugradnja PVC prozora?", a: "Izrada traje 1–3 sedmice, a ugradnja jednog prozora 1–3 sata." },
    ],
  },
  {
    slug: "krov",
    name: "Krovopokrivački radovi",
    categorySlug: "krovopokrivac",
    headline: { min: 15, max: 45, text: "po m² krova, zavisno od vrste radova" },
    intro:
      "Krovni radovi se računaju po m² krovne površine. Prepokrivanje postojećeg krova je jeftinije od nove konstrukcije, a lim i oluci se računaju posebno.",
    items: [
      { id: "prepokrivanje", label: "Prepokrivanje crijepom — rad", unit: "m²", min: 12, max: 25, defaultQty: 100, labor: true },
      { id: "crijep", label: "Crijep (materijal)", unit: "m²", min: 10, max: 25, defaultQty: 100 },
      { id: "lim", label: "Limeni krov (panel/trapezni lim) sa materijalom", unit: "m²", min: 25, max: 45, defaultQty: 0 },
      { id: "oluci", label: "Oluci i olučne vertikale sa materijalom", unit: "m", min: 12, max: 22, defaultQty: 30 },
      { id: "folija", label: "Hidroizolaciona folija", unit: "m²", min: 3, max: 6, defaultQty: 100 },
    ],
    factors: ["Nagib i složenost krova.", "Stanje drvene konstrukcije.", "Visina objekta i potreba za skelom."],
    faqs: [
      { q: "Kada je najbolje raditi krov?", a: "Od proljeća do jeseni, u suvom periodu. Hitne sanacije curenja rade se tokom cijele godine." },
    ],
  },
  {
    slug: "bravarski-radovi",
    name: "Bravarski radovi (kapije, ograde, gelenderi)",
    categorySlug: "bravar",
    headline: { min: 60, max: 150, text: "po m² kapije ili ograde, sa materijalom i farbanjem" },
    intro:
      "Bravarski radovi se računaju po m² ili dužnom metru, zavisno od proizvoda. Cijenu najviše određuju profil (dimenzija i debljina), ispuna, zaštita (farbanje ili plastifikacija) i automatika.",
    items: [
      { id: "kapija", label: "Klizna ili krilna kapija (profil + ispuna, farbana)", unit: "m²", min: 80, max: 160, defaultQty: 0 },
      { id: "ograda", label: "Ograda od profila (farbana)", unit: "m", min: 45, max: 100, defaultQty: 0 },
      { id: "gelender", label: "Gelender za stepenice/terasu", unit: "m", min: 60, max: 140, defaultQty: 0 },
      { id: "nadstresnica", label: "Metalna nadstrešnica (bez pokrivača)", unit: "m²", min: 50, max: 110, defaultQty: 0 },
      { id: "plastifikacija", label: "Doplata za plastifikaciju umjesto farbanja", unit: "m²", min: 10, max: 25, defaultQty: 0 },
      { id: "automatika", label: "Automatika za kliznu kapiju (sa ugradnjom)", unit: "kom", min: 300, max: 700, defaultQty: 0 },
    ],
    factors: ["Dimenzija i debljina profila.", "Gustina i vrsta ispune (profil, lim, kovani elementi).", "Farbanje ili plastifikacija i pocinčavanje."],
    faqs: [
      { q: "Farbanje ili plastifikacija?", a: "Plastifikacija je skuplja, ali traje znatno duže i ne treba je ponovo farbati svakih par godina." },
    ],
  },
  {
    slug: "stolarija-po-mjeri",
    name: "Namještaj i stolarija po mjeri",
    categorySlug: "stolar",
    headline: { min: 300, max: 650, text: "po dužnom metru kuhinje (donji + gornji elementi), sa ugradnjom" },
    intro:
      "Kuhinje i plakari po mjeri se najčešće računaju po dužnom metru ili m² fronta. Cijenu određuju materijal (iverica, medijapan, furnir), okovi i radna ploča.",
    items: [
      { id: "kuhinja", label: "Kuhinja po mjeri (donji + gornji elementi)", unit: "m", min: 300, max: 650, defaultQty: 0 },
      { id: "plakar", label: "Plakar / ugradni orman", unit: "m²", min: 120, max: 260, defaultQty: 0 },
      { id: "vrata", label: "Unutrašnja vrata sa štokom i ugradnjom", unit: "kom", min: 150, max: 320, defaultQty: 0 },
      { id: "ploca", label: "Radna ploča (iverica/kompakt)", unit: "m", min: 40, max: 140, defaultQty: 0 },
    ],
    factors: ["Materijal fronta (iverica je jeftinija od farbanog medijapana).", "Kvalitet okova (ladice sa usporivačem).", "Ugradni aparati i složeni uglovi."],
    faqs: [
      { q: "Koliko traje izrada kuhinje po mjeri?", a: "Najčešće 2–5 sedmica od mjerenja do montaže." },
    ],
  },
  {
    slug: "gradjevinski-radovi",
    name: "Grubi građevinski radovi",
    categorySlug: "grubi-gradjevinski-radovi",
    headline: { min: 8, max: 50, text: "po m², zavisno od vrste radova" },
    intro:
      "Grubi radovi (zidanje, malterisanje, betoniranje, rušenje) najčešće se računaju po m² ili m³. Materijal se često nabavlja posebno, pa provjerite da li je u cijeni.",
    items: [
      { id: "zidanje", label: "Zidanje blokom — rad", unit: "m²", min: 15, max: 25, defaultQty: 0, labor: true },
      { id: "malter", label: "Malterisanje (mašinsko) sa materijalom", unit: "m²", min: 8, max: 14, defaultQty: 0 },
      { id: "kosuljica", label: "Cementna košuljica sa materijalom", unit: "m²", min: 10, max: 18, defaultQty: 0 },
      { id: "betonska", label: "Betonska ploča (dvorište, temelj) sa materijalom", unit: "m²", min: 30, max: 55, defaultQty: 0 },
      { id: "rusenje", label: "Rušenje zida i odvoz šuta", unit: "m²", min: 10, max: 25, defaultQty: 0 },
    ],
    factors: ["Pristup gradilištu za mješalicu i kamion.", "Količina — veći poslovi su jeftiniji po m².", "Da li je materijal uključen."],
    faqs: [
      { q: "Da li treba dozvola za grube radove?", a: "Za izmjene nosivih zidova i dogradnju je potrebna dokumentacija. Provjerite sa opštinom prije početka radova." },
    ],
  },
  {
    slug: "selidbe",
    name: "Selidbe",
    categorySlug: "selidbe",
    headline: { min: 120, max: 350, text: "selidba stana 50–60 m² u istom gradu" },
    intro:
      "Selidbe se naplaćuju po satu (vozilo + radnici) ili paušalno za cijeli posao. Sprat bez lifta, rastavljanje namještaja i udaljenost povećavaju cijenu.",
    items: [
      { id: "sat", label: "Kombi + 2 radnika", unit: "sat", min: 25, max: 45, defaultQty: 5 },
      { id: "sprat", label: "Doplata po spratu bez lifta", unit: "kom", min: 5, max: 15, defaultQty: 0 },
      { id: "montaza", label: "Rastavljanje i sklapanje namještaja", unit: "kom", min: 15, max: 40, defaultQty: 2, labor: true },
      { id: "km", label: "Prevoz van grada", unit: "km", min: 0.8, max: 1.5, defaultQty: 0 },
    ],
    factors: ["Količina stvari i broj tura.", "Spratnost i lift.", "Udaljenost između adresa."],
    faqs: [
      { q: "Da li je pakovanje uključeno?", a: "Najčešće nije — kutije, folija i pakovanje se dogovaraju posebno." },
    ],
  },
  {
    slug: "ciscenje",
    name: "Čišćenje stana i kuće",
    categorySlug: "ciscenje",
    headline: { min: 1.5, max: 4, text: "po m² za generalno čišćenje" },
    intro:
      "Generalno čišćenje se najčešće računa po m², a redovno održavanje po satu. Čišćenje poslije renoviranja je skuplje zbog prašine i ostataka materijala.",
    items: [
      { id: "generalno", label: "Generalno čišćenje stana", unit: "m²", min: 1.5, max: 3, defaultQty: 60 },
      { id: "renoviranje", label: "Čišćenje poslije renoviranja", unit: "m²", min: 2.5, max: 4.5, defaultQty: 0 },
      { id: "prozori", label: "Pranje prozora (obostrano)", unit: "kom", min: 4, max: 10, defaultQty: 0 },
      { id: "sat", label: "Redovno održavanje", unit: "sat", min: 7, max: 12, defaultQty: 0 },
    ],
    factors: ["Stanje prostora.", "Sredstva i oprema — da li ih donosi firma.", "Apartmani između gostiju se često ugovaraju mjesečno."],
    faqs: [
      { q: "Koliko traje generalno čišćenje stana?", a: "Stan od 50–60 m² obično 4–7 sati za dvije osobe." },
    ],
  },
  {
    slug: "dvoriste-i-basta",
    name: "Dvorište i bašta",
    categorySlug: "bastovanstvo",
    headline: { min: 25, max: 80, text: "za uobičajeno uređenje manjeg dvorišta" },
    intro:
      "Košenje i održavanje dvorišta se naplaćuje po izlasku, po satu ili po m². Sezonsko održavanje se često ugovara mjesečno.",
    items: [
      { id: "kosenje", label: "Košenje trave", unit: "m²", min: 0.1, max: 0.25, defaultQty: 300 },
      { id: "orezivanje", label: "Orezivanje žive ograde", unit: "m", min: 1.5, max: 4, defaultQty: 0 },
      { id: "drvo", label: "Orezivanje / rušenje drveta", unit: "kom", min: 30, max: 150, defaultQty: 0 },
      { id: "odvoz", label: "Odvoz zelenog otpada", unit: "paušal", min: 20, max: 60, defaultQty: 1 },
    ],
    factors: ["Zapuštenost terena.", "Nagib i pristup.", "Odvoz otpada."],
    faqs: [
      { q: "Koliko često kositi travu?", a: "U sezoni rasta obično na 7–14 dana." },
    ],
  },
  {
    slug: "sitni-kucni-poslovi",
    name: "Sitni kućni poslovi (majstor za sve)",
    categorySlug: "sitni-kucni-poslovi",
    headline: { min: 15, max: 30, text: "po satu rada majstora za sitne poslove" },
    intro:
      "Za sitne poslove (montaža namještaja, polica, TV-a, karniša, sitne popravke) majstori najčešće naplaćuju po satu ili po komadu, uz minimalnu cijenu izlaska.",
    items: [
      { id: "sat", label: "Rad majstora", unit: "sat", min: 15, max: 30, defaultQty: 2, labor: true },
      { id: "namjestaj", label: "Sklapanje namještaja (ormar, krevet, komoda)", unit: "kom", min: 15, max: 45, defaultQty: 0, labor: true },
      { id: "tv", label: "Montaža TV-a na zid", unit: "kom", min: 20, max: 40, defaultQty: 0, labor: true },
      { id: "karnise", label: "Montaža karniše / police", unit: "kom", min: 10, max: 25, defaultQty: 0, labor: true },
    ],
    factors: ["Minimalna cijena izlaska (često 1 sat).", "Vrsta zida (beton, cigla, gips)."],
    faqs: [
      { q: "Da li se naplaćuje dolazak?", a: "Najčešće se naplaćuje minimum od jednog sata, u koji je uračunat i dolazak." },
    ],
  },
];

export function getPriceGuide(slug: string): PriceGuide | undefined {
  return PRICE_GUIDES.find((g) => g.slug === slug);
}

export function getPriceGuidesForCategory(categorySlug: string): PriceGuide[] {
  return PRICE_GUIDES.filter((g) => g.categorySlug === categorySlug);
}

export function formatEur(n: number): string {
  const rounded = n >= 100 ? Math.round(n / 10) * 10 : Math.round(n * 10) / 10;
  return `${rounded.toLocaleString("sr-Latn-ME")} €`;
}
