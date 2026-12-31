import { ProductCategory, ProductDef, CharacterTrait, MarketListing } from '../types';

export const BASE_CATEGORIES: ProductCategory[] = [
  { id: 'iphone', name: 'iPhone', kind: 'phone' },
  { id: 'samsung', name: 'Samsung', kind: 'phone' },
  { id: 'xiaomi', name: 'Xiaomi', kind: 'phone' },
  { id: 'honor_huawei', name: 'Honor и Huawei', kind: 'phone' },
  { id: 'bbk', name: 'OPPO, realme, vivo', kind: 'phone' },
  { id: 'oneplus', name: 'OnePlus', kind: 'phone' },
  { id: 'pixel', name: 'Google Pixel', kind: 'phone' },
  { id: 'nothing', name: 'Nothing', kind: 'phone' },
  { id: 'motorola', name: 'Motorola', kind: 'phone' },
  { id: 'gaming_phone', name: 'Игровые', kind: 'phone' },
  { id: 'transsion', name: 'Tecno, Infinix, itel', kind: 'phone' },
  { id: 'keypad', name: 'Кнопочные', kind: 'phone' },
  { id: 'tv', name: 'Телевизоры (TV)', kind: 'tv' },
  { id: 'tablets', name: 'Планшеты', kind: 'tablet' },
  { id: 'laptops', name: 'Ноутбуки', kind: 'laptop' },
  { id: 'pcs', name: 'Компьютеры', kind: 'pc' },
  { id: 'monitors', name: 'Мониторы', kind: 'monitor' },
  { id: 'playstation', name: 'PlayStation', kind: 'console' },
  { id: 'consoles', name: 'Приставки', kind: 'console' },
  { id: 'gamepads', name: 'Геймпады', kind: 'gamepad' },
  { id: 'audio', name: 'Наушники и звук', kind: 'audio' },
  { id: 'watches', name: 'Смарт-часы', kind: 'watch' },
  { id: 'accessories', name: 'Аксессуары', kind: 'accessory' },
];

export const BASE_PRODUCTS: ProductDef[] = [
  // iPhone
  { id: 'ip7', name: 'iPhone 7 32 ГБ', brand: 'Apple', categoryId: 'iphone', kind: 'phone', basePrice: 3100, color: '#2b2d34', accent: '#6d727e', storage: '32 ГБ', specs: '4.7", Touch ID' },
  { id: 'ipxr', name: 'iPhone XR 64 ГБ', brand: 'Apple', categoryId: 'iphone', kind: 'phone', basePrice: 6800, color: '#d92638', accent: '#ff5263', storage: '64 ГБ', specs: '6.1" IPS, Face ID' },
  { id: 'ip11', name: 'iPhone 11 128 ГБ', brand: 'Apple', categoryId: 'iphone', kind: 'phone', basePrice: 10900, color: '#262930', accent: '#5a616e', storage: '128 ГБ', specs: 'A13 Bionic, 2 камеры' },
  { id: 'ip12', name: 'iPhone 12 128 ГБ', brand: 'Apple', categoryId: 'iphone', kind: 'phone', basePrice: 14500, color: '#2c4c7c', accent: '#5c82ba', storage: '128 ГБ', specs: 'OLED, 5G' },
  { id: 'ip13p', name: 'iPhone 13 Pro 256 ГБ', brand: 'Apple', categoryId: 'iphone', kind: 'phone', basePrice: 24500, color: '#7091aa', accent: '#9cc0dc', storage: '256 ГБ', specs: '120 Гц, 3 камеры' },
  { id: 'ip14pm', name: 'iPhone 14 Pro Max 256 ГБ', brand: 'Apple', categoryId: 'iphone', kind: 'phone', basePrice: 32500, color: '#463759', accent: '#75608f', storage: '256 ГБ', specs: 'Dynamic Island, 48 Мп' },
  { id: 'ip15p', name: 'iPhone 15 Pro 128 ГБ', brand: 'Apple', categoryId: 'iphone', kind: 'phone', basePrice: 36000, color: '#8f8b82', accent: '#c2bdb2', storage: '128 ГБ', specs: 'Титан, USB-C, A17 Pro' },
  { id: 'ip16', name: 'iPhone 16 128 ГБ', brand: 'Apple', categoryId: 'iphone', kind: 'phone', basePrice: 34500, color: '#3b6fe0', accent: '#7ea4f8', storage: '128 ГБ', specs: 'A18, Action Button' },

  // Samsung
  { id: 's_a12', name: 'Galaxy A12 32 ГБ', brand: 'Samsung', categoryId: 'samsung', kind: 'phone', basePrice: 2400, color: '#3b65a8', accent: '#628cd1', storage: '32 ГБ', specs: '6.5", 5000 мАч' },
  { id: 's_a52', name: 'Galaxy A52 128 ГБ', brand: 'Samsung', categoryId: 'samsung', kind: 'phone', basePrice: 5400, color: '#5869a6', accent: '#8b9bd4', storage: '128 ГБ', specs: 'AMOLED 90 Гц, IP67' },
  { id: 's_a54', name: 'Galaxy A54 5G 128 ГБ', brand: 'Samsung', categoryId: 'samsung', kind: 'phone', basePrice: 9200, color: '#b4e356', accent: '#d2f58c', storage: '128 ГБ', specs: 'AMOLED 120 Гц' },
  { id: 's_s21', name: 'Galaxy S21 128 ГБ', brand: 'Samsung', categoryId: 'samsung', kind: 'phone', basePrice: 9800, color: '#6b6f7a', accent: '#a2a7b5', storage: '128 ГБ', specs: '120 Гц, флагман' },
  { id: 's_s23u', name: 'Galaxy S23 Ultra 256 ГБ', brand: 'Samsung', categoryId: 'samsung', kind: 'phone', basePrice: 28900, color: '#475948', accent: '#718a73', storage: '256 ГБ', specs: '200 Мп, S-Pen' },
  { id: 's_s24u', name: 'Galaxy S24 Ultra 512 ГБ', brand: 'Samsung', categoryId: 'samsung', kind: 'phone', basePrice: 41000, color: '#7a7770', accent: '#ada99f', storage: '512 ГБ', specs: 'Титан, Galaxy AI' },

  // Xiaomi
  { id: 'x_rn10', name: 'Redmi Note 10 64 ГБ', brand: 'Xiaomi', categoryId: 'xiaomi', kind: 'phone', basePrice: 3600, color: '#d7e3ee', accent: '#9bb5cc', storage: '64 ГБ', specs: 'AMOLED 6.43"' },
  { id: 'x_rn12', name: 'Redmi Note 12 128 ГБ', brand: 'Xiaomi', categoryId: 'xiaomi', kind: 'phone', basePrice: 5200, color: '#2b7ba8', accent: '#60b0db', storage: '128 ГБ', specs: '120 Гц AMOLED' },
  { id: 'x_poco_x5', name: 'POCO X5 Pro 256 ГБ', brand: 'Xiaomi', categoryId: 'xiaomi', kind: 'phone', basePrice: 8400, color: '#f2c938', accent: '#ffdf6b', storage: '256 ГБ', specs: 'Snapdragon 778G' },
  { id: 'x_13t', name: 'Xiaomi 13T 256 ГБ', brand: 'Xiaomi', categoryId: 'xiaomi', kind: 'phone', basePrice: 13900, color: '#23262e', accent: '#5a6275', storage: '256 ГБ', specs: 'Leica, 144 Гц' },
  { id: 'x_14', name: 'Xiaomi 14 256 ГБ', brand: 'Xiaomi', categoryId: 'xiaomi', kind: 'phone', basePrice: 24500, color: '#508a6f', accent: '#80ba9f', storage: '256 ГБ', specs: 'Snapdragon 8 Gen 3' },

  // Other phone brands
  { id: 'h_p40', name: 'Huawei P40 Lite 128 ГБ', brand: 'Huawei', categoryId: 'honor_huawei', kind: 'phone', basePrice: 3900, color: '#458f74', accent: '#79c7aa', storage: '128 ГБ', specs: '4 камеры, 40 Вт' },
  { id: 'h_m90', name: 'Honor 90 256 ГБ', brand: 'Honor', categoryId: 'honor_huawei', kind: 'phone', basePrice: 11200, color: '#6ea8a1', accent: '#9ed1ca', storage: '256 ГБ', specs: '200 Мп, OLED' },
  { id: 'bbk_r11', name: 'realme 11 Pro 256 ГБ', brand: 'realme', categoryId: 'bbk', kind: 'phone', basePrice: 9100, color: '#c4a678', accent: '#e3cba6', storage: '256 ГБ', specs: 'Экокожа, 120 Гц' },
  { id: 'op_11', name: 'OnePlus 11 256 ГБ', brand: 'OnePlus', categoryId: 'oneplus', kind: 'phone', basePrice: 17500, color: '#2a4536', accent: '#548067', storage: '256 ГБ', specs: 'Hasselblad, 100 Вт' },
  { id: 'px_7', name: 'Google Pixel 7 128 ГБ', brand: 'Google', categoryId: 'pixel', kind: 'phone', basePrice: 13200, color: '#3a3d42', accent: '#797f8a', storage: '128 ГБ', specs: 'Tensor G2, топ камера' },
  { id: 'px_8p', name: 'Google Pixel 8 Pro 256 ГБ', brand: 'Google', categoryId: 'pixel', kind: 'phone', basePrice: 25800, color: '#6ea6cc', accent: '#a0cbe8', storage: '256 ГБ', specs: 'Tensor G3, AI фото' },
  { id: 'nt_2', name: 'Nothing Phone (2) 256 ГБ', brand: 'Nothing', categoryId: 'nothing', kind: 'phone', basePrice: 16900, color: '#d8dbe2', accent: '#9aa2b2', storage: '256 ГБ', specs: 'Glyph подсветка' },
  { id: 'mt_e40', name: 'Motorola Edge 40 256 ГБ', brand: 'Motorola', categoryId: 'motorola', kind: 'phone', basePrice: 9800, color: '#274239', accent: '#4d7a6b', storage: '256 ГБ', specs: 'IP68, 144 Гц' },
  { id: 'gm_rog7', name: 'ASUS ROG Phone 7 512 ГБ', brand: 'ASUS', categoryId: 'gaming_phone', kind: 'phone', basePrice: 27900, color: '#252936', accent: '#4dd0e1', storage: '512 ГБ', specs: '165 Гц, триггеры' },
  { id: 'tr_itel', name: 'itel A70 64 ГБ', brand: 'itel', categoryId: 'transsion', kind: 'phone', basePrice: 3300, color: '#9fc5ff', accent: '#c9e0ff', storage: '64 ГБ', specs: '6.6" IPS, Type-C' },
  { id: 'tr_tecno', name: 'Tecno Spark 20 128 ГБ', brand: 'Tecno', categoryId: 'transsion', kind: 'phone', basePrice: 4100, color: '#39414f', accent: '#758299', storage: '128 ГБ', specs: '90 Гц, NFC' },
  { id: 'kp_3310', name: 'Nokia 3310 Classic', brand: 'Nokia', categoryId: 'keypad', kind: 'phone', basePrice: 850, color: '#2d4778', accent: '#6281ba', storage: '16 МБ', specs: 'Легенда, змейка!' },

  // TVs
  { id: 'tv_mi43', name: 'Xiaomi TV A2 43" 4K', brand: 'Xiaomi', categoryId: 'tv', kind: 'tv', basePrice: 10500, color: '#1b1e24', accent: '#569cd6', specs: '43", 4K HDR, Android TV' },
  { id: 'tv_sam55', name: 'Samsung QLED Q60C 55"', brand: 'Samsung', categoryId: 'tv', kind: 'tv', basePrice: 21500, color: '#181a20', accent: '#4ec9b0', specs: '55", QLED 4K, Tizen' },
  { id: 'tv_lgc3', name: 'LG OLED C3 55" 120 Гц', brand: 'LG', categoryId: 'tv', kind: 'tv', basePrice: 43500, color: '#15171c', accent: '#ff70a6', specs: '55", OLED evo, HDMI 2.1' },
  { id: 'tv_tcl50', name: 'TCL C645 50" QLED', brand: 'TCL', categoryId: 'tv', kind: 'tv', basePrice: 14200, color: '#1d2026', accent: '#ffd166', specs: '50", Google TV, Game Master' },

  // Tablets
  { id: 'tab_ip9', name: 'iPad 9 64 ГБ Wi-Fi', brand: 'Apple', categoryId: 'tablets', kind: 'tablet', basePrice: 11200, color: '#b5bac2', accent: '#e0e3e8', specs: '10.2", A13 Bionic' },
  { id: 'tab_ipair5', name: 'iPad Air M1 256 ГБ', brand: 'Apple', categoryId: 'tablets', kind: 'tablet', basePrice: 23500, color: '#5b7aa8', accent: '#8db0e0', specs: '10.9", Apple M1' },
  { id: 'tab_s9fe', name: 'Galaxy Tab S9 FE 128 ГБ', brand: 'Samsung', categoryId: 'tablets', kind: 'tablet', basePrice: 15800, color: '#6b7e75', accent: '#9ab0a6', specs: 'S-Pen в комплекте, IP68' },
  { id: 'tab_mip6', name: 'Xiaomi Pad 6 256 ГБ', brand: 'Xiaomi', categoryId: 'tablets', kind: 'tablet', basePrice: 12900, color: '#39414a', accent: '#758291', specs: '144 Гц, Snapdragon 870' },

  // Laptops
  { id: 'lap_mba_m1', name: 'MacBook Air M1 256 ГБ', brand: 'Apple', categoryId: 'laptops', kind: 'laptop', basePrice: 28500, color: '#7a7e85', accent: '#b7bcc4', specs: '13.3", M1, 8/256 ГБ' },
  { id: 'lap_mbp_m2', name: 'MacBook Pro 14 M2 Pro', brand: 'Apple', categoryId: 'laptops', kind: 'laptop', basePrice: 58000, color: '#4d5057', accent: '#8f949e', specs: '14.2" mini-LED, 16/512 ГБ' },
  { id: 'lap_legion', name: 'Lenovo Legion 5 RTX 4060', brand: 'Lenovo', categoryId: 'laptops', kind: 'laptop', basePrice: 39500, color: '#2b2f38', accent: '#62b0ff', specs: 'Ryzen 7, 16 ГБ, 165 Гц' },
  { id: 'lap_rog', name: 'ASUS ROG Zephyrus G14', brand: 'ASUS', categoryId: 'laptops', kind: 'laptop', basePrice: 46500, color: '#d4d8df', accent: '#ff5277', specs: 'RTX 4060, OLED 120 Гц' },
  { id: 'lap_think', name: 'ThinkPad T14 Gen 2', brand: 'Lenovo', categoryId: 'laptops', kind: 'laptop', basePrice: 16800, color: '#1f2126', accent: '#e03e3e', specs: 'i5-1135G7, 16/512 ГБ' },
  { id: 'lap_acer', name: 'Acer Aspire 5 i5', brand: 'Acer', categoryId: 'laptops', kind: 'laptop', basePrice: 12900, color: '#6b7280', accent: '#a8b0bd', specs: '15.6" IPS, 8/512 ГБ' },

  // PCs
  { id: 'pc_office', name: 'Офисный ПК i3 / 16 ГБ', brand: 'Custom PC', categoryId: 'pcs', kind: 'pc', basePrice: 8200, color: '#242730', accent: '#569cd6', specs: 'i3-12100, SSD 512 ГБ' },
  { id: 'pc_mid', name: 'Игровой ПК RTX 3060', brand: 'Custom PC', categoryId: 'pcs', kind: 'pc', basePrice: 24500, color: '#1e2129', accent: '#4ed28a', specs: 'Ryzen 5 5600, 16 ГБ, RTX 3060' },
  { id: 'pc_pro', name: 'Монстр ПК RTX 4080 Super', brand: 'Custom PC', categoryId: 'pcs', kind: 'pc', basePrice: 68500, color: '#16181f', accent: '#ff70a6', specs: 'i7-14700K, 32 ГБ DDR5' },
  { id: 'pc_macmini', name: 'Mac mini M2 16/256', brand: 'Apple', categoryId: 'pcs', kind: 'pc', basePrice: 24000, color: '#c4c8cf', accent: '#8e95a0', specs: 'Компактный, бесшумный' },

  // Monitors
  { id: 'mon_aoc24', name: 'AOC 24G2 144 Гц IPS', brand: 'AOC', categoryId: 'monitors', kind: 'monitor', basePrice: 4900, color: '#1d1f24', accent: '#e03e3e', specs: '24", Full HD, 1 мс' },
  { id: 'mon_lg27', name: 'LG UltraGear 27" 2K 165 Гц', brand: 'LG', categoryId: 'monitors', kind: 'monitor', basePrice: 10200, color: '#1a1d24', accent: '#ff4f79', specs: '27", Nano IPS, QHD' },
  { id: 'mon_sam34', name: 'Samsung Odyssey G5 34"', brand: 'Samsung', categoryId: 'monitors', kind: 'monitor', basePrice: 13800, color: '#17191f', accent: '#56b6ff', specs: 'Изогнутый, 165 Гц' },

  // PlayStation & Consoles
  { id: 'ps1', name: 'PlayStation 1 Classic', brand: 'Sony', categoryId: 'playstation', kind: 'console', basePrice: 3200, color: '#d5d8de', accent: '#8d94a3', specs: 'Ретро легенда, 2 джойстика' },
  { id: 'ps2', name: 'PlayStation 2 Fat', brand: 'Sony', categoryId: 'playstation', kind: 'console', basePrice: 4100, color: '#1f232b', accent: '#3c78d8', specs: 'Чипованная, карта памяти' },
  { id: 'ps4', name: 'PlayStation 4 Slim 1 ТБ', brand: 'Sony', categoryId: 'playstation', kind: 'console', basePrice: 8900, color: '#22262e', accent: '#4f86f7', specs: '1 ТБ, 1 DualShock 4' },
  { id: 'ps5', name: 'PlayStation 5 Disc 825 ГБ', brand: 'Sony', categoryId: 'playstation', kind: 'console', basePrice: 19800, color: '#e6e9ef', accent: '#4a85ff', specs: '4K 120 Гц, DualSense' },
  { id: 'xb_s', name: 'Xbox Series S 512 ГБ', brand: 'Microsoft', categoryId: 'consoles', kind: 'console', basePrice: 10600, color: '#eff2f6', accent: '#252930', specs: 'Game Pass, компактная' },
  { id: 'ns_oled', name: 'Nintendo Switch OLED', brand: 'Nintendo', categoryId: 'consoles', kind: 'console', basePrice: 11800, color: '#e8ebf0', accent: '#ff5252', specs: '7" OLED, Joy-Con' },
  { id: 'sd_512', name: 'Steam Deck 512 ГБ', brand: 'Valve', categoryId: 'consoles', kind: 'console', basePrice: 18500, color: '#21242b', accent: '#62b0ff', specs: 'Портативный ПК для игр' },

  // Gamepads
  { id: 'gp_ds4', name: 'DualShock 4 v2', brand: 'Sony', categoryId: 'gamepads', kind: 'gamepad', basePrice: 1450, color: '#262a33', accent: '#528dff', specs: 'Оригинал, не дрифтит' },
  { id: 'gp_ds', name: 'DualSense White', brand: 'Sony', categoryId: 'gamepads', kind: 'gamepad', basePrice: 2400, color: '#e5e8ed', accent: '#4c88ff', specs: 'PS5, адаптивные триггеры' },
  { id: 'gp_xb', name: 'Xbox Wireless Controller', brand: 'Microsoft', categoryId: 'gamepads', kind: 'gamepad', basePrice: 2100, color: '#292d34', accent: '#4ed28a', specs: 'Bluetooth, PC/Xbox' },

  // Audio & Watches & Accessories
  { id: 'au_ap2', name: 'AirPods Pro 2 USB-C', brand: 'Apple', categoryId: 'audio', kind: 'audio', basePrice: 8200, color: '#edf0f5', accent: '#9ea6b5', specs: 'ANC, MagSafe кейс' },
  { id: 'au_xm5', name: 'Sony WH-1000XM5', brand: 'Sony', categoryId: 'audio', kind: 'audio', basePrice: 11500, color: '#2b2d34', accent: '#676e7d', specs: 'Лучшее шумоподавление' },
  { id: 'au_jbl', name: 'JBL Charge 5', brand: 'JBL', categoryId: 'audio', kind: 'audio', basePrice: 4400, color: '#2c5985', accent: '#ff7043', specs: 'IP67, PowerBank' },
  { id: 'wt_aw8', name: 'Apple Watch Series 8 45mm', brand: 'Apple', categoryId: 'watches', kind: 'watch', basePrice: 11200, color: '#2a2d36', accent: '#569cd6', specs: 'Always-On, ЭКГ' },
  { id: 'wt_gw6', name: 'Galaxy Watch 6 44mm', brand: 'Samsung', categoryId: 'watches', kind: 'watch', basePrice: 7900, color: '#393e4a', accent: '#75829c', specs: 'Wear OS, NFC' },
  { id: 'acc_gan', name: 'Зарядка GaN 65W Type-C', brand: 'Anker', categoryId: 'accessories', kind: 'accessory', basePrice: 950, color: '#252830', accent: '#4ed28a', specs: 'Для телефона и ноутбука' },
  { id: 'acc_pb', name: 'PowerBank 20000 mAh', brand: 'Baseus', categoryId: 'accessories', kind: 'accessory', basePrice: 1150, color: '#1f232b', accent: '#ff9f4a', specs: 'Быстрая зарядка 22.5 Вт' },
];

export const NPC_NAMES = [
  'Илья', 'Костя', 'Оксана', 'Диана', 'Марина', 'Артём', 'Влад', 'Настя',
  'Вика', 'Сергей', 'Тарас', 'Богдан', 'Дарина', 'Юля', 'Роман', 'Максим',
  'Зоя Михайловна', 'Денис', 'София', 'Егор', 'Олег', 'Катя',
];

export const TRAITS: CharacterTrait[] = [
  'жадный', 'технарь', 'сомневается', 'простая душа',
  'деловая', 'перекуп', 'щедрый', 'недоверчивый',
];

export const DEFECTS = [
  { name: 'треснут экран', penalty: 0.25 },
  { name: 'болтается разъём', penalty: 0.12 },
  { name: 'слабая батарея', penalty: 0.15 },
  { name: 'потёртости на корпусе', penalty: 0.08 },
  { name: 'нет коробки', penalty: 0.05 },
  { name: 'глючит динамик', penalty: 0.14 },
  { name: 'выгорела матрица', penalty: 0.22 },
  { name: 'дрифт стика', penalty: 0.18 },
];

export const CITIES = ['Киев', 'Львов', 'Одесса', 'Харьков', 'Днепр', 'Запорожье', 'Винница', 'Москва', 'Казань'];

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateMarketListings(
  allProducts: ProductDef[],
  count = 14,
  city = 'Киев',
  trends: Record<string, number> = {}
): MarketListing[] {
  const result: MarketListing[] = [];
  for (let i = 0; i < count; i++) {
    const p = pickRandom(allProducts);
    const hasDefect = Math.random() < 0.35;
    const def = hasDefect ? pickRandom(DEFECTS) : undefined;
    const trend = trends[p.brand] ?? 1;
    // Some listings are great flips (75% - 108% of value)
    const mult = 0.72 + Math.random() * 0.36;
    const defectMult = def ? 1 - def.penalty : 1;
    const price = Math.max(200, Math.round((p.basePrice * trend * mult * defectMult) / 50) * 50);
    const condition = def
      ? def.penalty >= 0.2 ? 'под ремонт' : 'среднее'
      : Math.random() < 0.45 ? 'идеал' : 'хорошее';
    const hour = 8 + Math.floor(Math.random() * 14);
    const min = Math.floor(Math.random() * 60);
    result.push({
      id: `lst_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
      productId: p.id,
      sellerName: pickRandom(NPC_NAMES),
      trait: pickRandom(TRAITS),
      price,
      condition,
      defect: def?.name,
      city: Math.random() < 0.65 ? city : pickRandom(CITIES),
      postedTime: `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
      description: def
        ? `Продаю ${p.name}. Из нюансов: ${def.name}. Проверка при встрече, возможен разумный торг.`
        : `Отличный ${p.name}, состояние ${condition}. ${p.specs ?? ''} Всё работает идеально!`,
      isRecommended: i < 5,
    });
  }
  return result;
}
