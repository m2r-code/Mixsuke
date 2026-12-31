import { FlavorOption, MenuCategory, Product, SweetnessOption } from '../types';

export const STORE_INFO = {
  name: 'Mixsuke',
  tagline: 'Manis · Gurih · Bikin Nagih',
  address: 'Seberang Setu Cilodong, Depok',
  city: 'Cilodong, Kota Depok, Jawa Barat',
  danaNumber: '089619774464',
  danaAccountName: 'Mixsuke Setu Cilodong',
  whatsappNumber: '6289619774464',
  whatsappDisplay: '0896-1977-4464',
  openHours: 'Setiap Hari · 10.00 – 21.00 WIB',
  menuPosterImage: './assets/aistudio/Mixsuke_Menu_with_Corn__Citrus__and_Tansuke_59793155.png',
};

export const MENU_CATEGORIES: { id: MenuCategory; label: string }[] = [
  { id: 'semua', label: 'Semua Menu' },
  { id: 'jasuke', label: 'Jasuke' },
  { id: 'ketan', label: 'Tansuke' },
  { id: 'paket', label: 'Paket Hemat' },
  { id: 'minuman', label: 'Jeruk Peras' },
];

const JASUKE_FLAVORS: FlavorOption[] = [
  {
    id: 'original',
    name: 'Original Susu Keju',
    extraPrice: 0,
    description: 'Susu kental manis creamy dan parutan keju cheddar melimpah',
  },
  {
    id: 'cokelat',
    name: 'Cokelat Meses',
    extraPrice: 2000,
    description: 'Tambahan taburan cokelat meses manis gurih di atas keju',
  },
  {
    id: 'tiramisu',
    name: 'Tiramisu Creamy',
    extraPrice: 2000,
    description: 'Glaze tiramisu lembut dengan aroma kopi manis ringan',
  },
  {
    id: 'matcha',
    name: 'Matcha Greentea',
    extraPrice: 2000,
    description: 'Saus matcha Jepang creamy berpadu gurihnya keju cheddar',
  },
  {
    id: 'oreo',
    name: 'Oreo Crumble',
    extraPrice: 2000,
    description: 'Remahan biskuit cokelat renyah di atas lapisan susu keju',
  },
  {
    id: 'mozzarella',
    name: 'Keju Mozzarella Lumer',
    extraPrice: 3000,
    description: 'Ekstra lelehan keju mozzarella hangat yang mulur gurih',
  },
];

const FOOD_SWEETNESS: SweetnessOption[] = [
  { id: 'normal', name: 'Manis Normal', extraPrice: 0 },
  { id: 'less', name: 'Sedikit Manis', extraPrice: 0 },
  { id: 'extra-milk', name: 'Ekstra Susu Creamy', extraPrice: 1000 },
];

const DRINK_FLAVORS: FlavorOption[] = [
  {
    id: 'es-jeruk',
    name: 'Es Jeruk Peras (Dingin)',
    extraPrice: 0,
    description: 'Perasan jeruk murni dingin dengan es batu kristal segar',
  },
  {
    id: 'jeruk-hangat',
    name: 'Jeruk Peras Hangat',
    extraPrice: 0,
    description: 'Perasan jeruk murni diseduh air hangat pas untuk sore hari',
  },
  {
    id: 'es-sedikit',
    name: 'Es Jeruk Sedikit Es',
    extraPrice: 0,
    description: 'Rasa jeruk peras lebih pekat dengan es batu minimal',
  },
];

const DRINK_SWEETNESS: SweetnessOption[] = [
  { id: 'normal-sugar', name: 'Gula Normal', extraPrice: 0 },
  { id: 'less-sugar', name: 'Sedikit Gula', extraPrice: 0 },
  { id: 'no-sugar', name: 'Murni Tanpa Gula', extraPrice: 0 },
];

const PAKET_SWEETNESS: SweetnessOption[] = [
  { id: 'normal-es', name: 'Jasuke Normal · Es Jeruk Normal', extraPrice: 0 },
  { id: 'less-es', name: 'Jasuke Normal · Sedikit Es', extraPrice: 0 },
  { id: 'hangat-jeruk', name: 'Jasuke Normal · Jeruk Hangat', extraPrice: 0 },
  { id: 'extra-susu-paket', name: 'Ekstra Susu · Es Jeruk Normal', extraPrice: 1000 },
];

export const PRODUCTS: Product[] = [
  {
    id: 'jasuke-original',
    name: 'Jasuke Original',
    subtitle: 'Jagung Manis · Susu · Keju',
    category: 'jasuke',
    categoryLabel: 'Jasuke',
    price: 8000,
    image: './assets/aistudio/Jasuke_Original_6b342055.png',
    description:
      'Jagung manis pipil pilihan yang dikukus hangat hingga lembut, disiram saus susu kental manis creamy dan ditaburi parutan keju cheddar melimpah.',
    portionInfo: 'Cup 12 oz · Disajikan hangat',
    ingredients: ['Jagung manis kukus', 'Susu kental manis', 'Mentega gurih', 'Keju cheddar parut'],
    flavors: JASUKE_FLAVORS,
    sweetnessOptions: FOOD_SWEETNESS,
    isBestSeller: true,
  },
  {
    id: 'tansuke',
    name: 'Tansuke',
    subtitle: 'Ketan Hitam Susu Keju',
    category: 'ketan',
    categoryLabel: 'Tansuke',
    price: 10000,
    image: './assets/aistudio/Ketan_Hitam_with_Milk_and_Cheese_b79bf434.png',
    description:
      'Ketan hitam pulen legit khas Mixsuke yang dimasak perlahan, berpadu sempurna dengan siraman susu creamy dan keju cheddar parut gurih.',
    portionInfo: 'Cup 12 oz · Pulen & legit',
    ingredients: ['Ketan hitam pilihan', 'Susu kental manis', 'Saus creamy', 'Keju cheddar parut'],
    flavors: JASUKE_FLAVORS,
    sweetnessOptions: FOOD_SWEETNESS,
  },
  {
    id: 'jasuke-pisang',
    name: 'Jasuke Pisang',
    subtitle: 'Jagung Manis · Pisang Karamel · Keju',
    category: 'jasuke',
    categoryLabel: 'Jasuke',
    price: 12000,
    image: './assets/aistudio/Layered_Corn__Berry_Rice__and_Caramelized_Banana_Dessert_eedfbd21.png',
    imageClassName: 'object-right',
    description:
      'Perpaduan jagung manis kukus hangat dengan potongan pisang karamel lembut yang wangi, dibalut susu creamy dan parutan keju melimpah.',
    portionInfo: 'Box spesial · Hangat & wangi',
    ingredients: ['Jagung manis kukus', 'Pisang karamel', 'Susu creamy', 'Keju cheddar parut'],
    flavors: JASUKE_FLAVORS,
    sweetnessOptions: FOOD_SWEETNESS,
  },
  {
    id: 'jasuke-ketan-hitam',
    name: 'Jasuke Ketan Hitam',
    subtitle: 'Lapisan Jagung · Ketan Hitam · Keju',
    category: 'jasuke',
    categoryLabel: 'Jasuke',
    price: 13000,
    image: './assets/aistudio/Jasuke_Ketan_Hitam_Dessert_Cup_e8a0b49c.png',
    description:
      'Dua kenikmatan dalam satu cup: dasar jagung manis lembut dengan lapisan ketan hitam legit di atasnya, disiram susu creamy dan keju parut tebal.',
    portionInfo: 'Cup 14 oz · 2 lapis nikmat',
    ingredients: ['Jagung manis kukus', 'Ketan hitam pulen', 'Susu kental manis', 'Keju parut tebal'],
    flavors: JASUKE_FLAVORS,
    sweetnessOptions: FOOD_SWEETNESS,
    isBestSeller: true,
  },
  {
    id: 'jasuke-komplit',
    name: 'Jasuke Komplit',
    subtitle: 'Ketan Hitam + Pisang + Jagung + Keju',
    category: 'jasuke',
    categoryLabel: 'Menu Spesial',
    price: 15000,
    image: './assets/aistudio/Layered_Corn__Berry_Rice__and_Caramelized_Banana_Dessert_eedfbd21.png',
    description:
      'Menu andalan Mixsuke dalam boks porsi puas: jagung manis hangat, ketan hitam pulen, dan pisang karamel dalam satu sajian bertabur keju melimpah.',
    portionInfo: 'Box besar 500 ml · Paling lengkap',
    ingredients: ['Jagung manis', 'Ketan hitam pulen', 'Pisang karamel', 'Susu creamy', 'Keju ekstra'],
    flavors: JASUKE_FLAVORS,
    sweetnessOptions: FOOD_SWEETNESS,
    isBestSeller: true,
  },
  {
    id: 'paket-hemat-jasuke-jeruk',
    name: 'Jasuke Original + Es Jeruk Peras',
    subtitle: 'Paket Hemat Favorit Setu Cilodong',
    category: 'paket',
    categoryLabel: 'Paket Hemat',
    price: 12000,
    originalPrice: 13000,
    image: './assets/aistudio/Jasuke_original___Jeruk_Peras_414ba53d.png',
    description:
      'Paket hemat paling laris: seporsi Jasuke Original hangat berpadu kesegaran Es Jeruk Peras murni. Lebih hemat Rp 1.000 dibanding beli satuan.',
    portionInfo: '1 Cup Jasuke Original + 1 Cup Es Jeruk Peras',
    ingredients: ['Jasuke Original hangat', 'Es Jeruk Peras murni', 'Keju cheddar parut'],
    flavors: JASUKE_FLAVORS.slice(0, 5),
    sweetnessOptions: PAKET_SWEETNESS,
    isBestSeller: true,
    isPaketHemat: true,
  },
  {
    id: 'jeruk-peras-saja',
    name: 'Jeruk Peras Saja',
    subtitle: 'Segar Murni Peras Langsung',
    category: 'minuman',
    categoryLabel: 'Minuman',
    price: 5000,
    image: './assets/aistudio/Jeruk_Peras_6b4b7872.png',
    description:
      'Minuman jeruk peras segar yang diperas langsung saat pesanan dibuat. Cocok dinikmati dingin dengan es batu atau hangat saat santai di Setu Cilodong.',
    portionInfo: 'Cup 14 oz · Diperas langsung',
    ingredients: ['Jeruk peras segar pilihan', 'Gula cair murni', 'Es batu / air hangat'],
    flavors: DRINK_FLAVORS,
    sweetnessOptions: DRINK_SWEETNESS,
  },
];
