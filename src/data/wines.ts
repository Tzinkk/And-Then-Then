export type WineCategory =
  | 'red'
  | 'white'
  | 'natural_red'
  | 'natural_white'
  | 'orange'
  | 'rose'
  | 'pet_nat'
  | 'sparkling';
export type StockStatus = 'in_stock' | 'out_of_stock';

export interface WineItem {
  id: string;
  name: string;
  vintage: string;
  category: WineCategory;
  producer: string;
  region: string;
  subRegion: string;
  country: string;
  appellation: string;
  varietal: string;
  volumeMl: number;
  abv: string;
  priceThb: number;
  stockStatus: StockStatus;
  servingTemp: string;
  decanting: string;
  image: string;
  shortNote: string;
  tastingNotes: {
    nose: string;
    palate: string;
    finish: string;
    keyDescriptors: string[];
  };
  structure: {
    body: number; // 1–5
    acidity: number; // 1–5
    tanninOrDrynessLabel: 'Tannin' | 'Dryness';
    tanninOrDryness: number; // 1–5
  };
  pairings: string[];
  producerNote: string;
  regionNote: string;
  sortOrder?: number;
}

export interface WineFormInput {
  name: string;
  vintage: string;
  category: WineCategory;
  producer: string;
  region: string;
  subRegion: string;
  country: string;
  appellation: string;
  varietal: string;
  volumeMl: number;
  abv: string;
  priceThb: number;
  stockStatus: StockStatus;
  servingTemp: string;
  decanting: string;
  image: string;
  shortNote: string;
  nose: string;
  palate: string;
  finish: string;
  keyDescriptors: string[];
  body: number;
  acidity: number;
  tanninOrDrynessLabel: 'Tannin' | 'Dryness';
  tanninOrDryness: number;
  pairings: string[];
  producerNote: string;
  regionNote: string;
}

// Validation limits synced directly with firebase-blueprint.json
export const WINE_LIMITS = {
  NAME_MAX: 140,
  VINTAGE_MAX: 12,
  PRODUCER_MAX: 120,
  REGION_MAX: 80,
  SUB_REGION_MAX: 80,
  COUNTRY_MAX: 60,
  APPELLATION_MAX: 80,
  VARIETAL_MAX: 120,
  ABV_MAX: 12,
  SERVING_TEMP_MAX: 24,
  DECANTING_MAX: 160,
  IMAGE_MAX: 200000,
  SHORT_NOTE_MAX: 300,
  LONG_NOTE_MAX: 600,
  LIST_MAX_ITEMS: 6,
  PRICE_MAX: 10000000,
  VOLUME_MIN: 50,
  VOLUME_MAX: 15000,
} as const;

export const BOTTLE_PRESETS = [
  {
    label: 'Burgundy Red',
    category: 'red' as WineCategory,
    url: '/src/assets/images/bottle_burgundy_pinot_1798435008882.jpg',
  },
  {
    label: 'Barolo Red',
    category: 'red' as WineCategory,
    url: '/src/assets/images/bottle_barolo_nebbiolo_1798435009239.jpg',
  },
  {
    label: 'Napa Cabernet',
    category: 'red' as WineCategory,
    url: '/src/assets/images/bottle_napa_cabernet_1798435007534.jpg',
  },
  {
    label: 'Chablis White',
    category: 'white' as WineCategory,
    url: '/src/assets/images/bottle_chablis_chardonnay_1798435006697.jpg',
  },
  {
    label: 'Provence Rosé',
    category: 'rose' as WineCategory,
    url: '/src/assets/images/bottle_provence_rose_1798435011053.jpg',
  },
  {
    label: 'Champagne Brut',
    category: 'sparkling' as WineCategory,
    url: '/src/assets/images/bottle_champagne_brut_1798435010925.jpg',
  },
];

export const STARTER_WINES: WineItem[] = [
  {
    id: 'grands-echezeaux-2019',
    name: 'Grands Échezeaux Grand Cru',
    vintage: '2019',
    category: 'red',
    producer: 'Domaine Serene',
    region: 'Burgundy',
    subRegion: 'Vosne-Romanée',
    country: 'France',
    appellation: 'Grand Cru',
    varietal: 'Pinot Noir',
    volumeMl: 750,
    abv: '13.5%',
    priceThb: 10500,
    stockStatus: 'out_of_stock',
    servingTemp: '15–16°C',
    decanting: '45 minutes before serving',
    image: '/src/assets/images/bottle_burgundy_pinot_1798435008882.jpg',
    shortNote:
      'Silky wild raspberry, crushed rose petal, forest floor, and lingering cedar spice.',
    tastingNotes: {
      nose: 'Fragrant layers of wild red cherry, dried violet, crushed rose petal, and damp woodland floor lifted by sweet French oak.',
      palate:
        'Medium-bodied with satin precision. Bright cranberry and pomegranate give way to savory truffle, clove, and fine mineral tension.',
      finish:
        'Remarkably long and poised with velvet tannins, graphite salinity, and fading red berry perfume.',
      keyDescriptors: ['Wild Cherry', 'Rose Petal', 'Forest Floor', 'Fine Spice'],
    },
    structure: {
      body: 3,
      acidity: 4,
      tanninOrDrynessLabel: 'Tannin',
      tanninOrDryness: 3,
    },
    pairings: ['Roasted duck breast', 'Wild mushroom risotto', 'Aged Époisses or Comté'],
    producerNote:
      'Known for meticulous hand-harvested Pinot Noir with patient barrel aging, yielding expressive aromatics and refined cellar longevity.',
    regionNote:
      'Vosne-Romanée lies in the heart of Burgundy’s Côte de Nuits, celebrated for limestone-rich soils that give Pinot Noir haunting floral depth.',
    sortOrder: 1,
  },
  {
    id: 'barolo-borgogno-2018',
    name: 'Barolo DOCG Annata',
    vintage: '2018',
    category: 'red',
    producer: 'Giacomo Borgogno & Figli',
    region: 'Piedmont',
    subRegion: 'Barolo',
    country: 'Italy',
    appellation: 'DOCG',
    varietal: 'Nebbiolo',
    volumeMl: 750,
    abv: '14.0%',
    priceThb: 4800,
    stockStatus: 'in_stock',
    servingTemp: '16–18°C',
    decanting: '60 minutes in a wide decanter',
    image: '/src/assets/images/bottle_barolo_nebbiolo_1798435009239.jpg',
    shortNote:
      'Tar and dried roses, sour red cherry, licorice root, and structured alpine tannins.',
    tastingNotes: {
      nose: 'Classic Nebbiolo bouquet of dried red rose, crushed sour cherry, blood orange peel, sweet tar, and faint aniseed.',
      palate:
        'Firm yet polished structure layered with pomegranate, dried fig, leather, and earthy sage carried by lively acidity.',
      finish:
        'Broad, persistent finish marked by noble chalky tannins, cocoa nib, and warm spiced cherry.',
      keyDescriptors: ['Dried Rose', 'Sour Cherry', 'Licorice', 'Orange Peel'],
    },
    structure: {
      body: 4,
      acidity: 5,
      tanninOrDrynessLabel: 'Tannin',
      tanninOrDryness: 5,
    },
    pairings: ['Braised beef short ribs', 'Truffle tagliolini', 'Aged Parmigiano-Reggiano'],
    producerNote:
      'Founded in 1761, Borgogno is among Barolo’s oldest historic houses, aging wine patiently in large Slavonian oak casks.',
    regionNote:
      'The fog-wrapped hills of Piedmont yield Nebbiolo wines prized worldwide for combining translucent color with monumental aging power.',
    sortOrder: 2,
  },
  {
    id: 'aethelred-oakville-2019',
    name: 'Oakville District Cabernet Sauvignon',
    vintage: '2019',
    category: 'red',
    producer: 'Aethelred',
    region: 'Napa Valley',
    subRegion: 'Oakville',
    country: 'USA',
    appellation: 'Estate Bottled',
    varietal: 'Cabernet Sauvignon',
    volumeMl: 750,
    abv: '14.5%',
    priceThb: 5900,
    stockStatus: 'in_stock',
    servingTemp: '16–18°C',
    decanting: '30–45 minutes before serving',
    image: '/src/assets/images/bottle_napa_cabernet_1798435007534.jpg',
    shortNote:
      'Blackcurrant cassis, dark plum, roasted espresso bean, graphite, and supple cocoa tannins.',
    tastingNotes: {
      nose: 'Concentrated aromas of blackcurrant liqueur, ripe blackberry, shaved cedarwood, crushed graphite, and subtle dark roast espresso.',
      palate:
        'Full-bodied and plush across the mid-palate with juicy black plum, bittersweet dark chocolate, vanilla bean, and savory tobacco leaf.',
      finish:
        'Seamless, velvet-textured finish balancing rich dark fruit against crisp Napa benchland minerality.',
      keyDescriptors: ['Blackcurrant', 'Dark Plum', 'Espresso', 'Cedarwood'],
    },
    structure: {
      body: 5,
      acidity: 3,
      tanninOrDrynessLabel: 'Tannin',
      tanninOrDryness: 4,
    },
    pairings: ['Chargrilled ribeye steak', 'Herb-crusted rack of lamb', 'Dark chocolate tart'],
    producerNote:
      'An estate-driven Napa Valley producer dedicated to small-lot Oakville Cabernet crafted with restrained oak and volcanic soil clarity.',
    regionNote:
      'Oakville’s warm sunny afternoons and cooling San Pablo Bay fog produce structured, deeply textured Cabernet Sauvignon.',
    sortOrder: 3,
  },
  {
    id: 'chablis-butteaux-2022',
    name: 'Chablis Premier Cru Butteaux',
    vintage: '2022',
    category: 'white',
    producer: 'Domaine Louis Michel & Fils',
    region: 'Burgundy',
    subRegion: 'Chablis',
    country: 'France',
    appellation: 'Premier Cru',
    varietal: 'Chardonnay',
    volumeMl: 750,
    abv: '13.0%',
    priceThb: 3000,
    stockStatus: 'in_stock',
    servingTemp: '9–11°C',
    decanting: 'Serve chilled; opens nicely in glass',
    image: '/src/assets/images/bottle_chablis_chardonnay_1798435006697.jpg',
    shortNote:
      'Chiseled green apple, lemon zest, crushed oyster shell, wet flint, and crisp saline finish.',
    tastingNotes: {
      nose: 'Pure, unoaked aromatics of crisp green pear, lemon blossom, crushed chalk, and delicate sea breeze salinity.',
      palate:
        'Razor-sharp energy balanced by silky lees texture, revealing white peach, grapefruit pith, and distinctive Kimmeridgian wet stone.',
      finish:
        'Clean, mouth-watering finish carrying oyster-shell minerality and bright citrus zest.',
      keyDescriptors: ['Green Apple', 'Lemon Zest', 'Oyster Shell', 'Crisp Chalk'],
    },
    structure: {
      body: 2,
      acidity: 5,
      tanninOrDrynessLabel: 'Dryness',
      tanninOrDryness: 5,
    },
    pairings: ['Fresh oysters & crudo', 'Grilled sea bass', 'Fresh goat cheese'],
    producerNote:
      'Louis Michel ferments exclusively in stainless steel to preserve the unadulterated mineral precision of each historic Chablis vineyard.',
    regionNote:
      'Northern Burgundy’s ancient fossilized marine soils give Chablis its unmistakable razor-clean citrus and oyster-shell character.',
    sortOrder: 4,
  },
  {
    id: 'chateau-l-aube-rose-2023',
    name: 'Dry Rosé',
    vintage: '2023',
    category: 'rose',
    producer: "Château de l'Aube",
    region: 'Provence',
    subRegion: 'Côtes de Provence',
    country: 'France',
    appellation: 'AOP',
    varietal: 'Grenache, Cinsault & Syrah',
    volumeMl: 750,
    abv: '13.0%',
    priceThb: 1550,
    stockStatus: 'in_stock',
    servingTemp: '7–9°C',
    decanting: 'Best poured straight from chill',
    image: '/src/assets/images/bottle_provence_rose_1798435011053.jpg',
    shortNote:
      'Pale wild strawberry, white nectarine, pink grapefruit, fresh thyme, and dry breezy finish.',
    tastingNotes: {
      nose: 'Delicate lifted scents of wild strawberry, white nectarine, crushed lavender, and sun-warmed Mediterranean herbs.',
      palate:
        'Bone-dry and featherlight on the tongue with vibrant pink grapefruit, red currant, crisp melon, and subtle wet-stone refreshment.',
      finish:
        'Brisk, crystalline finish with delicate herbal lift tailored for warm afternoons.',
      keyDescriptors: ['Wild Strawberry', 'White Nectarine', 'Pink Grapefruit', 'Fresh Herbs'],
    },
    structure: {
      body: 2,
      acidity: 4,
      tanninOrDrynessLabel: 'Dryness',
      tanninOrDryness: 5,
    },
    pairings: ['Grilled prawns & squid', 'Tomato & burrata salad', 'Light dim sum or sushi'],
    producerNote:
      "Harvested at dawn to preserve delicate aromatics, Château de l'Aube presses directly for luminous pale salmon clarity.",
    regionNote:
      'Southern France’s Côtes de Provence combines cool Mistral breezes with limestone hillsides for crisp, gastronomic dry rosé.',
    sortOrder: 5,
  },
  {
    id: 'leroy-beaulieu-champagne-nv',
    name: 'Grande Réserve Blanc de Blancs Brut',
    vintage: 'NV',
    category: 'sparkling',
    producer: 'Maison Leroy-Beaulieu',
    region: 'Champagne',
    subRegion: 'Côte des Blancs',
    country: 'France',
    appellation: 'Premier Cru',
    varietal: 'Chardonnay',
    volumeMl: 750,
    abv: '12.5%',
    priceThb: 3750,
    stockStatus: 'in_stock',
    servingTemp: '6–8°C',
    decanting: 'Chill thoroughly and pour in a tulip glass',
    image: '/src/assets/images/bottle_champagne_brut_1798435010925.jpg',
    shortNote:
      'Fine pinpoint bubbles, toasted brioche, lemon curd, crisp pear, and chalky tension.',
    tastingNotes: {
      nose: 'Inviting bouquet of freshly baked brioche, blanched almond, golden pear, and zesty candied lemon peel.',
      palate:
        'Pinpoint mousse carries vibrant Meyer lemon curd, crisp white apple, hazelnut cream, and focused chalky acidity.',
      finish:
        'Refined, persistent finish balancing crisp saline minerality with lingering warm pastry elegance.',
      keyDescriptors: ['Toasted Brioche', 'Lemon Curd', 'Blanched Almond', 'Fine Mousse'],
    },
    structure: {
      body: 2,
      acidity: 5,
      tanninOrDrynessLabel: 'Dryness',
      tanninOrDryness: 4,
    },
    pairings: ['Crispy fried appetizers', 'Sashimi & scallops', 'Roast chicken with herbs'],
    producerNote:
      'An artisanal grower-producer bottling 100% Premier Cru Chardonnay aged patiently on the lees for depth and silky effervescence.',
    regionNote:
      'Pure chalk subsoils of the Côte des Blancs give Blanc de Blancs Champagne its electric finesse and trademark longevity.',
    sortOrder: 6,
  },
];

export function formatBaht(amount: number): string {
  return `฿${amount.toLocaleString('en-US')}`;
}

export const CATEGORY_LABELS: Record<'all' | WineCategory, string> = {
  all: 'All',
  red: 'Red',
  white: 'White',
  natural_red: 'Natural Red',
  natural_white: 'Natural White',
  orange: 'Orange',
  rose: 'Rose',
  pet_nat: 'Pet Nat',
  sparkling: 'Sparkling',
};

export const CATEGORY_ORDER: WineCategory[] = [
  'red',
  'white',
  'natural_red',
  'natural_white',
  'orange',
  'rose',
  'pet_nat',
  'sparkling',
];

export function sanitizeImagePath(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > WINE_LIMITS.IMAGE_MAX) return null;
  if (/^\/src\/assets\/images\/[a-zA-Z0-9_\-.]+$/.test(trimmed)) return trimmed;
  if (/^https:\/\/.+/.test(trimmed)) return trimmed;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) return trimmed;
  return null;
}

export function slugifyWineId(name: string, vintage: string): string {
  const base = `${name}-${vintage}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'wine'}-${suffix}`;
}

export function wineFromFirestoreDoc(id: string, data: Record<string, unknown>): WineItem {
  const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback);
  const num = (v: unknown, fallback = 0) =>
    typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  const arr = (v: unknown) =>
    Array.isArray(v) ? v.filter((item): item is string => typeof item === 'string') : [];

  const categoryRaw = str(data.category, 'red');
  const category: WineCategory = CATEGORY_ORDER.includes(categoryRaw as WineCategory)
    ? (categoryRaw as WineCategory)
    : 'red';

  const stockRaw = str(data.stockStatus, 'in_stock');
  const stockStatus: StockStatus = stockRaw === 'out_of_stock' ? 'out_of_stock' : 'in_stock';

  const labelRaw = str(
    data.tanninOrDrynessLabel,
    category === 'red' || category === 'natural_red' ? 'Tannin' : 'Dryness'
  );
  const tanninOrDrynessLabel: 'Tannin' | 'Dryness' =
    labelRaw === 'Dryness' ? 'Dryness' : 'Tannin';

  return {
    id,
    name: str(data.name),
    vintage: str(data.vintage, 'NV'),
    category,
    producer: str(data.producer),
    region: str(data.region),
    subRegion: str(data.subRegion),
    country: str(data.country),
    appellation: str(data.appellation),
    varietal: str(data.varietal),
    volumeMl: num(data.volumeMl, 750),
    abv: str(data.abv, '13.0%'),
    priceThb: num(data.priceThb, 0),
    stockStatus,
    servingTemp: str(data.servingTemp, '14–16°C'),
    decanting: str(data.decanting, 'Ready to serve'),
    image: str(data.image, BOTTLE_PRESETS[0].url),
    shortNote: str(data.shortNote),
    tastingNotes: {
      nose: str(data.nose),
      palate: str(data.palate),
      finish: str(data.finish),
      keyDescriptors: arr(data.keyDescriptors),
    },
    structure: {
      body: Math.min(5, Math.max(1, num(data.body, 3))),
      acidity: Math.min(5, Math.max(1, num(data.acidity, 3))),
      tanninOrDrynessLabel,
      tanninOrDryness: Math.min(5, Math.max(1, num(data.tanninOrDryness, 3))),
    },
    pairings: arr(data.pairings),
    producerNote: str(data.producerNote),
    regionNote: str(data.regionNote),
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 1000,
  };
}

export function wineItemToFormInput(wine: WineItem): WineFormInput {
  return {
    name: wine.name,
    vintage: wine.vintage,
    category: wine.category,
    producer: wine.producer,
    region: wine.region,
    subRegion: wine.subRegion,
    country: wine.country,
    appellation: wine.appellation,
    varietal: wine.varietal,
    volumeMl: wine.volumeMl,
    abv: wine.abv,
    priceThb: wine.priceThb,
    stockStatus: wine.stockStatus,
    servingTemp: wine.servingTemp,
    decanting: wine.decanting,
    image: wine.image,
    shortNote: wine.shortNote,
    nose: wine.tastingNotes.nose,
    palate: wine.tastingNotes.palate,
    finish: wine.tastingNotes.finish,
    keyDescriptors: wine.tastingNotes.keyDescriptors,
    body: wine.structure.body,
    acidity: wine.structure.acidity,
    tanninOrDrynessLabel: wine.structure.tanninOrDrynessLabel,
    tanninOrDryness: wine.structure.tanninOrDryness,
    pairings: wine.pairings,
    producerNote: wine.producerNote,
    regionNote: wine.regionNote,
  };
}

export function sanitizeWineFields(input: WineFormInput) {
  const safeImage = sanitizeImagePath(input.image) ?? BOTTLE_PRESETS[0].url;
  const descriptors = input.keyDescriptors
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, WINE_LIMITS.LIST_MAX_ITEMS);
  const pairings = input.pairings
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, WINE_LIMITS.LIST_MAX_ITEMS);

  return {
    name: input.name.trim().slice(0, WINE_LIMITS.NAME_MAX),
    vintage: input.vintage.trim().slice(0, WINE_LIMITS.VINTAGE_MAX) || 'NV',
    category: input.category,
    producer: input.producer.trim().slice(0, WINE_LIMITS.PRODUCER_MAX),
    region: input.region.trim().slice(0, WINE_LIMITS.REGION_MAX),
    subRegion: input.subRegion.trim().slice(0, WINE_LIMITS.SUB_REGION_MAX),
    country: input.country.trim().slice(0, WINE_LIMITS.COUNTRY_MAX),
    appellation: input.appellation.trim().slice(0, WINE_LIMITS.APPELLATION_MAX),
    varietal: input.varietal.trim().slice(0, WINE_LIMITS.VARIETAL_MAX),
    volumeMl: Math.min(WINE_LIMITS.VOLUME_MAX, Math.max(WINE_LIMITS.VOLUME_MIN, Math.round(input.volumeMl || 750))),
    abv: input.abv.trim().slice(0, WINE_LIMITS.ABV_MAX),
    priceThb: Math.min(WINE_LIMITS.PRICE_MAX, Math.max(1, Math.round(input.priceThb))),
    stockStatus: input.stockStatus,
    servingTemp: input.servingTemp.trim().slice(0, WINE_LIMITS.SERVING_TEMP_MAX),
    decanting: input.decanting.trim().slice(0, WINE_LIMITS.DECANTING_MAX),
    image: safeImage,
    shortNote: input.shortNote.trim().slice(0, WINE_LIMITS.SHORT_NOTE_MAX),
    nose: input.nose.trim().slice(0, WINE_LIMITS.LONG_NOTE_MAX),
    palate: input.palate.trim().slice(0, WINE_LIMITS.LONG_NOTE_MAX),
    finish: input.finish.trim().slice(0, WINE_LIMITS.LONG_NOTE_MAX),
    keyDescriptors: descriptors,
    body: Math.min(5, Math.max(1, Math.round(input.body || 3))),
    acidity: Math.min(5, Math.max(1, Math.round(input.acidity || 3))),
    tanninOrDrynessLabel: input.tanninOrDrynessLabel,
    tanninOrDryness: Math.min(5, Math.max(1, Math.round(input.tanninOrDryness || 3))),
    pairings,
    producerNote: input.producerNote.trim().slice(0, WINE_LIMITS.LONG_NOTE_MAX),
    regionNote: input.regionNote.trim().slice(0, WINE_LIMITS.LONG_NOTE_MAX),
  };
}
