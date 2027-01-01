import { BASE_PRODUCTS, generateMarketListings } from '../data/catalog';
import { GameState } from '../types';

export const SAVE_KEY = 'olx_perekup_save_v1';

export function formatTime(minuteOfDay: number): string {
  const m = ((minuteOfDay % 1440) + 1440) % 1440;
  const hh = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function formatMoney(amount: number, currency = '₴'): string {
  return `${Math.round(amount).toLocaleString('ru-RU')} ${currency}`;
}

export function createInitialState(): GameState {
  const trends: Record<string, number> = {
    Apple: 1.06,
    Samsung: 1.02,
    Xiaomi: 0.97,
    Sony: 1.08,
    ASUS: 1.05,
    Lenovo: 1.01,
    LG: 1.04,
  };

  return {
    version: '1.2.0',
    playerName: 'Перекуп',
    city: 'Киев',
    day: 1,
    minuteOfDay: 11 * 60 + 17, // 11:17
    balance: 12500,
    xp: 62,
    level: 1,
    rating: 5.0,
    reviews: 7,
    warehouseSlots: 6,
    promotionLevel: 0,
    promotionDaysLeft: 0,
    buyoutEnabled: true,
    streakDay: 1,
    dailyGiftClaimedDay: 0,
    inventory: [
      {
        uid: 'inv_start_1',
        productId: 'tr_itel',
        boughtPrice: 3600,
        marketValue: 3300,
        defect: 'болтается разъём',
        defectPenalty: 0.12,
        condition: 'среднее',
        addedDay: 1,
      },
      {
        uid: 'inv_start_2',
        productId: 'ipxr',
        boughtPrice: 6700,
        marketValue: 6800,
        defect: 'треснут экран',
        defectPenalty: 0.25,
        condition: 'под ремонт',
        isMyPhone: true,
        addedDay: 1,
      },
    ],
    listings: generateMarketListings(BASE_PRODUCTS, 18, 'Киев', trends),
    chats: [
      {
        id: 'chat_seed_1',
        kind: 'buying',
        npcName: 'Илья',
        trait: 'жадный',
        productId: 'ps1',
        productName: 'PlayStation 1',
        agreedPrice: 3600,
        initialPrice: 3600,
        status: 'новое',
        unread: 2,
        lastTime: '09:18',
        mood: 60,
        messages: [
          { id: 'm1', sender: 'npc', text: 'PlayStation 1 оригинал, 2 джойстика. Отдам за 3 600.', time: '09:15' },
          { id: 'm2', sender: 'npc', text: 'Так берёшь?', time: '09:18' },
        ],
      },
      {
        id: 'chat_seed_2',
        kind: 'buying',
        npcName: 'Костя',
        trait: 'технарь',
        productId: 'ps2',
        productName: 'PlayStation 2',
        agreedPrice: 4100,
        initialPrice: 4300,
        status: 'ты на встрече',
        unread: 0,
        lastTime: '22:03',
        mood: 72,
        messages: [
          { id: 'm3', sender: 'me', text: 'Может за 3 800?', time: '22:01' },
          { id: 'm4', sender: 'npc', text: 'Аргументов не вижу. 4 100.', time: '22:03' },
        ],
      },
      {
        id: 'chat_seed_3',
        kind: 'buying',
        npcName: 'Оксана',
        trait: 'сомневается',
        productId: 's_a12',
        productName: 'Galaxy A12 32 ГБ',
        agreedPrice: 2400,
        initialPrice: 2600,
        status: 'ты на встрече',
        unread: 0,
        lastTime: '23:25',
        mood: 68,
        messages: [
          { id: 'm5', sender: 'npc', text: 'Наверное, 2 400. Да, 2 400.', time: '23:25' },
        ],
      },
      {
        id: 'chat_seed_4',
        kind: 'buying',
        npcName: 'Диана',
        trait: 'простая душа',
        productId: 'ps1',
        productName: 'PlayStation 1',
        agreedPrice: 3200,
        initialPrice: 3200,
        status: 'закрыт',
        unread: 0,
        lastTime: '10:02',
        mood: 50,
        messages: [
          { id: 'm6', sender: 'npc', text: 'Аппарат ушёл другому 😔', time: '10:02' },
        ],
      },
      {
        id: 'chat_seed_5',
        kind: 'selling',
        npcName: 'Марина',
        trait: 'деловая',
        productId: 'ps1',
        productName: 'PlayStation 1',
        agreedPrice: 3300,
        initialPrice: 3300,
        status: 'обмен',
        unread: 0,
        lastTime: '10:02',
        mood: 85,
        isSwapped: true,
        isSold: true,
        messages: [
          { id: 'm7', sender: 'npc', text: 'Обменялись: PlayStation 1 на itel A70', time: '10:02' },
        ],
      },
    ],
    journal: [
      {
        id: 'j1',
        day: 1,
        time: '09:00',
        type: 'system',
        title: 'Добро пожаловать в Оликс Перекуп!',
        detail: 'Подсказка для внимательных: в игре спрятано 14 промокодов. Первый — слово OLX + START (слитно)!',
      },
      {
        id: 'j2',
        day: 1,
        time: '10:02',
        type: 'swap',
        title: 'Обмен с Мариной',
        detail: 'PlayStation 1 → itel A70 64 ГБ',
      },
    ],
    customCategories: [],
    customProducts: [],
    redeemedPromoHashes: [],
    collectedProductIds: ['tr_itel', 'ipxr', 'ps1', 'ps2', 's_a12', 'ip7', 's_a52', 'tv_mi43'],
    regularClients: [
      { name: 'Вика', bought: 'iPhone 7', bonus: 4 },
      { name: 'Зоя Михайловна', bought: 'Galaxy A52', bonus: 5 },
    ],
    quests: [
      { id: 'q1', title: 'Закрой 2 сделки (покупка/продажа)', goal: 2, progress: 0, reward: 1500, claimed: false },
      { id: 'q2', title: 'Создай 1 товар или категорию с ИИ', goal: 1, progress: 0, reward: 1200, claimed: false },
      { id: 'q3', title: 'Почини дефект в Сервисе', goal: 1, progress: 0, reward: 900, claimed: false },
    ],
    rewards: [
      { id: 'r1', title: 'Первый флип', desc: 'Купи первый товар с рук', unlocked: true },
      { id: 'r2', title: 'Бог торга', desc: 'Сторгуйся в чате 3 раза', unlocked: false },
      { id: 'r3', title: 'Мастер ИИ', desc: 'Создай товар или мод с помощью ИИ', unlocked: false },
      { id: 'r4', title: 'Моддер', desc: 'Установи или сгенерируй мод (.zip)', unlocked: false },
      { id: 'r5', title: 'ТВ и Ноутбуки', desc: 'Собери 3+ типа техники', unlocked: false },
      { id: 'r6', title: 'Охотник за кодами', desc: 'Активируй 3 промокода', unlocked: false },
    ],
    roomItems: ['Полка для коробок', 'Светодиодная лента'],
    loanDebt: 0,
    depositBalance: 0,
    skills: { bargaining: 1, repair: 1, marketing: 1, aiMastery: 1 },
    settings: {
      quickReplies: true,
      topNotifications: true,
      sounds: true,
      music: false,
      vibration: true,
      confirmBeforeSell: true,
      theme: 'light',
      accent: 'blue',
      chatTempo: 'normal',
      currency: '₴',
      autoBuyout: true,
    },
    ideas: [
      { id: 'idea_1', text: 'Добавить дроны DJI и экшн-камеры GoPro', kind: 'category', done: false, createdAt: Date.now() },
      { id: 'idea_2', text: 'Видеокарта RTX 4070 Super для сборки ПК', kind: 'product', done: false, createdAt: Date.now() },
    ],
    apiAi: {
      provider: 'gemini',
      apiKey: '',
      model: 'gemini-2.0-flash',
      enabled: false,
    },
    uiVersion: 2,
    favorites: [],
    recentViewed: [],
    recentSearches: [],
    savedSearches: [],
    selectedLocalModelId: 'qwen2.5-0.5b',
    downloadedLocalModelIds: [],
    selectedVoiceModelId: 'whisper-tiny-int8',
    downloadedVoiceModelIds: [],
    downloadPromptAnswered: false,
    downloadPromptDeclined: false,
    safeMode: false,
    crashedModIds: [],
    brandTrends: trends,
    stats: {
      buys: 1,
      sells: 1,
      swaps: 1,
      repairs: 0,
      aiCreated: 0,
      modsCreated: 0,
    },
  };
}

/** Дополняет старое сохранение новыми полями. */
export function normalizeState(parsed: any): GameState {
  const base = createInitialState();
  const state: GameState = {
    ...base,
    ...parsed,
    settings: { ...base.settings, ...(parsed.settings || {}) },
    apiAi: { ...base.apiAi, ...(parsed.apiAi || {}) },
    skills: { ...base.skills, ...(parsed.skills || {}) },
    stats: { ...base.stats, ...(parsed.stats || {}) },
  };
  // Один раз переключаем старые сохранения на новый светлый вид
  if (!parsed.uiVersion) {
    state.settings.theme = 'light';
    // раньше «Скачать» ничего не скачивало, поэтому сбрасываем отметки
    state.downloadedLocalModelIds = [];
    state.selectedLocalModelId = base.selectedLocalModelId;
  }
  return state;
}

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? normalizeState(JSON.parse(raw)) : createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveState(state: GameState): boolean {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
