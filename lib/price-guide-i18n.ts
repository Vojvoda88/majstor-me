import type { AppLocale } from "@/lib/i18n/config";
import { PRICE_GUIDE_UPDATED, type PriceGuide, type PriceUnit } from "@/lib/price-guide";
import { PRICE_GUIDES_EN } from "@/lib/price-guide-en";

/** Sadržaj vodiča: srpski original, za ostale jezike engleski prevod (cijene ostaju iste). */
export function localizePriceGuide(guide: PriceGuide, locale: AppLocale): PriceGuide {
  if (locale === "sr") return guide;
  const tr = PRICE_GUIDES_EN[guide.slug];
  if (!tr) return guide;
  return {
    ...guide,
    name: tr.name,
    headline: { ...guide.headline, text: tr.headlineText },
    intro: tr.intro,
    items: guide.items.map((i) => {
      const it = tr.items[i.id];
      if (!it) return i;
      return { ...i, label: it.label, note: i.note ? (it.note ?? i.note) : undefined };
    }),
    factors: tr.factors,
    faqs: tr.faqs,
  };
}

const UNIT_LABELS: Record<AppLocale, Record<PriceUnit, string>> = {
  sr: { "m²": "m²", m: "m", kom: "kom", paušal: "paušal", sat: "sat", km: "km" },
  en: { "m²": "m²", m: "m", kom: "pc", paušal: "flat fee", sat: "hr", km: "km" },
  ru: { "m²": "м²", m: "м", kom: "шт", paušal: "фикс.", sat: "час", km: "км" },
  tr: { "m²": "m²", m: "m", kom: "adet", paušal: "sabit", sat: "saat", km: "km" },
};

export function unitLabel(unit: PriceUnit, locale: AppLocale): string {
  return (UNIT_LABELS[locale] ?? UNIT_LABELS.sr)[unit] ?? unit;
}

export type PriceGuideCopy = {
  home: string;
  prices: string;
  hubMetaTitle: (year: number) => string;
  hubMetaDescription: string;
  hubTitle: string;
  hubIntro: string;
  hubDisclaimer: (updated: string) => string;
  guideMetaTitle: (name: string, year: number) => string;
  guideMetaDescription: (name: string, range: string, text: string) => string;
  eyebrow: string;
  guideTitle: (name: string, year: number) => string;
  approx: string;
  calcTitle: string;
  calcHint: string;
  ctaTitle: string;
  ctaText: (category: string | null) => string;
  factorsTitle: string;
  faqTitle: string;
  handymenTitle: string;
  handymenSee: string;
  handymenAll: (category: string) => string;
  otherPrices: string;
  guideDisclaimer: (updated: string) => string;
  laborOnly: string;
  quantity: string;
  estimate: string;
  enterQuantities: string;
  estimateNote: string;
  updated: string;
};

const COPY: Record<AppLocale, PriceGuideCopy> = {
  sr: {
    home: "Početna",
    prices: "Cijene radova",
    hubMetaTitle: (y) => `Cijene radova u Crnoj Gori ${y} — kalkulator`,
    hubMetaDescription:
      "Koliko košta renoviranje kupatila, krečenje, pločice, klima, PVC prozori i drugi radovi u Crnoj Gori? Okvirne cijene, kalkulator i besplatne ponude majstora.",
    hubTitle: "Koliko košta? Cijene radova u Crnoj Gori",
    hubIntro:
      "Okvirne cijene najčešćih radova u stanu i kući, sa kalkulatorom. Kad znate okvirnu cijenu, lakše procijenite ponude — a tačnu cijenu dobijate besplatno od majstora preko BrziMajstor.ME.",
    hubDisclaimer: (u) =>
      `Cijene su okvirne procjene (ažurirano: ${u}). Konačnu cijenu određuje izvođač nakon uvida u posao.`,
    guideMetaTitle: (n, y) => `${n} — cijena u Crnoj Gori ${y}`,
    guideMetaDescription: (n, r, t) =>
      `${n}: okvirno ${r} (${t}). Kalkulator cijene i besplatne ponude majstora u Crnoj Gori.`,
    eyebrow: "Cijene radova · Crna Gora",
    guideTitle: (n, y) => `${n} — cijena ${y}.`,
    approx: "Okvirno",
    calcTitle: "Kalkulator — izračunajte okvirnu cijenu",
    calcHint: "Unesite količine za radove koji vam trebaju. Stavke sa nulom se ne računaju.",
    ctaTitle: "Hoćete tačnu cijenu za vaš posao?",
    ctaText: (c) =>
      `Opišite posao jednom — majstori${c ? ` (${c.toLowerCase()})` : ""} kojima odgovara javljaju se sa ponudom. Besplatno za vas, bez obaveze.`,
    factorsTitle: "Šta utiče na cijenu",
    faqTitle: "Često postavljana pitanja",
    handymenTitle: "Majstori",
    handymenSee: "Pogledajte majstore:",
    handymenAll: (c) => `${c} — cijela Crna Gora`,
    otherPrices: "Cijene drugih radova",
    guideDisclaimer: (u) =>
      `Cijene su okvirne procjene za tržište Crne Gore (ažurirano: ${u}) i služe samo kao orijentir. Konačnu cijenu određuje izvođač nakon uvida u posao; na primorju i u sezoni cijene su često više.`,
    laborOnly: "samo rad",
    quantity: "Količina",
    estimate: "Okvirna cijena",
    enterQuantities: "Unesite količine",
    estimateNote: "Procjena je informativna. Tačnu cijenu daje majstor nakon što vidi posao.",
    updated: PRICE_GUIDE_UPDATED,
  },
  en: {
    home: "Home",
    prices: "Prices",
    hubMetaTitle: (y) => `Renovation and repair prices in Montenegro ${y} — calculator`,
    hubMetaDescription:
      "How much does a bathroom renovation, painting, tiling, AC installation or PVC windows cost in Montenegro? Typical prices, a calculator and free quotes from local tradesmen.",
    hubTitle: "How much does it cost? Prices in Montenegro",
    hubIntro:
      "Typical prices for the most common jobs in flats and houses, with a calculator. Knowing the typical price helps you judge quotes — and you get an exact price for free from tradesmen on BrziMajstor.ME.",
    hubDisclaimer: (u) =>
      `Prices are rough estimates (updated: ${u}). The final price is set by the contractor after seeing the job.`,
    guideMetaTitle: (n, y) => `${n} — price in Montenegro ${y}`,
    guideMetaDescription: (n, r, t) =>
      `${n}: typically ${r} (${t}). Price calculator and free quotes from tradesmen in Montenegro.`,
    eyebrow: "Prices · Montenegro",
    guideTitle: (n, y) => `${n} — price ${y}`,
    approx: "Typical price",
    calcTitle: "Calculator — estimate your price",
    calcHint: "Enter quantities for the work you need. Items set to zero are not counted.",
    ctaTitle: "Want an exact price for your job?",
    ctaText: (c) =>
      `Describe the job once — matching tradesmen${c ? ` (${c.toLowerCase()})` : ""} reply with an offer. Free for you, no obligation.`,
    factorsTitle: "What affects the price",
    faqTitle: "Frequently asked questions",
    handymenTitle: "Tradesmen",
    handymenSee: "See tradesmen:",
    handymenAll: (c) => `${c} — all of Montenegro`,
    otherPrices: "Prices for other jobs",
    guideDisclaimer: (u) =>
      `Prices are rough estimates for the Montenegrin market (updated: ${u}) and are for guidance only. The final price is set by the contractor after seeing the job; on the coast and in season prices are often higher.`,
    laborOnly: "labour only",
    quantity: "Quantity",
    estimate: "Estimated price",
    enterQuantities: "Enter quantities",
    estimateNote: "This is only an estimate. A tradesman gives the exact price after seeing the job.",
    updated: "December 2026",
  },
  ru: {
    home: "Главная",
    prices: "Цены",
    hubMetaTitle: (y) => `Цены на ремонт в Черногории ${y} — калькулятор`,
    hubMetaDescription:
      "Сколько стоит ремонт ванной, покраска, укладка плитки, установка кондиционера или ПВХ окна в Черногории? Ориентировочные цены, калькулятор и бесплатные предложения мастеров.",
    hubTitle: "Сколько стоит? Цены на работы в Черногории",
    hubIntro:
      "Ориентировочные цены на самые частые работы в квартире и доме, с калькулятором. Зная примерную цену, легче оценить предложения — а точную цену вы бесплатно получите от мастеров на BrziMajstor.ME.",
    hubDisclaimer: (u) =>
      `Цены ориентировочные (обновлено: ${u}). Окончательную цену определяет исполнитель после осмотра работы.`,
    guideMetaTitle: (n, y) => `${n} — цена в Черногории ${y}`,
    guideMetaDescription: (n, r, t) =>
      `${n}: примерно ${r} (${t}). Калькулятор цены и бесплатные предложения мастеров в Черногории.`,
    eyebrow: "Цены · Черногория",
    guideTitle: (n, y) => `${n} — цена ${y}`,
    approx: "Примерно",
    calcTitle: "Калькулятор — рассчитайте примерную цену",
    calcHint: "Введите объём нужных работ. Позиции с нулём не учитываются.",
    ctaTitle: "Нужна точная цена для вашей работы?",
    ctaText: (c) =>
      `Опишите работу один раз — подходящие мастера${c ? ` (${c.toLowerCase()})` : ""} пришлют предложение. Бесплатно и без обязательств.`,
    factorsTitle: "Что влияет на цену",
    faqTitle: "Частые вопросы",
    handymenTitle: "Мастера",
    handymenSee: "Смотреть мастеров:",
    handymenAll: (c) => `${c} — вся Черногория`,
    otherPrices: "Цены на другие работы",
    guideDisclaimer: (u) =>
      `Цены ориентировочные для рынка Черногории (обновлено: ${u}). Окончательную цену определяет исполнитель после осмотра; на побережье и в сезон цены часто выше.`,
    laborOnly: "только работа",
    quantity: "Количество",
    estimate: "Примерная цена",
    enterQuantities: "Введите количество",
    estimateNote: "Это лишь оценка. Точную цену мастер назовёт после осмотра.",
    updated: "декабрь 2026",
  },
  tr: {
    home: "Ana sayfa",
    prices: "Fiyatlar",
    hubMetaTitle: (y) => `Karadağ'da tadilat ve tamir fiyatları ${y} — hesaplayıcı`,
    hubMetaDescription:
      "Karadağ'da banyo tadilatı, boya, fayans, klima montajı veya PVC pencere ne kadar? Ortalama fiyatlar, hesaplayıcı ve ustalardan ücretsiz teklifler.",
    hubTitle: "Ne kadar tutar? Karadağ'da iş fiyatları",
    hubIntro:
      "Daire ve evlerdeki en yaygın işlerin ortalama fiyatları ve hesaplayıcı. Ortalama fiyatı bilmek teklifleri değerlendirmeyi kolaylaştırır — kesin fiyatı ise BrziMajstor.ME üzerinden ustalardan ücretsiz alırsınız.",
    hubDisclaimer: (u) =>
      `Fiyatlar yaklaşık tahminlerdir (güncelleme: ${u}). Kesin fiyatı usta işi gördükten sonra belirler.`,
    guideMetaTitle: (n, y) => `${n} — Karadağ'da fiyat ${y}`,
    guideMetaDescription: (n, r, t) =>
      `${n}: ortalama ${r} (${t}). Fiyat hesaplayıcı ve Karadağ'daki ustalardan ücretsiz teklifler.`,
    eyebrow: "Fiyatlar · Karadağ",
    guideTitle: (n, y) => `${n} — fiyat ${y}`,
    approx: "Ortalama",
    calcTitle: "Hesaplayıcı — yaklaşık fiyatı hesaplayın",
    calcHint: "İhtiyacınız olan işlerin miktarını girin. Sıfır olan kalemler hesaba katılmaz.",
    ctaTitle: "İşiniz için kesin fiyat mı istiyorsunuz?",
    ctaText: (c) =>
      `İşi bir kez anlatın — uygun ustalar${c ? ` (${c.toLowerCase()})` : ""} teklif gönderir. Sizin için ücretsiz ve yükümlülüksüz.`,
    factorsTitle: "Fiyatı neler etkiler",
    faqTitle: "Sık sorulan sorular",
    handymenTitle: "Ustalar",
    handymenSee: "Ustaları görün:",
    handymenAll: (c) => `${c} — tüm Karadağ`,
    otherPrices: "Diğer işlerin fiyatları",
    guideDisclaimer: (u) =>
      `Fiyatlar Karadağ pazarı için yaklaşık tahminlerdir (güncelleme: ${u}) ve yalnızca fikir vermek içindir. Kesin fiyatı usta işi gördükten sonra belirler; sahilde ve sezonda fiyatlar genellikle daha yüksektir.`,
    laborOnly: "sadece işçilik",
    quantity: "Miktar",
    estimate: "Tahmini fiyat",
    enterQuantities: "Miktar girin",
    estimateNote: "Bu yalnızca bir tahmindir. Kesin fiyatı usta işi gördükten sonra verir.",
    updated: "Aralık 2026",
  },
};

export function getPriceGuideCopy(locale: AppLocale): PriceGuideCopy {
  return COPY[locale] ?? COPY.sr;
}
