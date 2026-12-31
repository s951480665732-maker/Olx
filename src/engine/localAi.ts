import {
  ApiAiConfig,
  BrowserEntry,
  CharacterTrait,
  LocalAiModelInfo,
  PendingPermissionRequest,
  ProductCategory,
  ProductDef,
  ProductKind,
} from '../types';
import { generateProductSvg } from './imageGen';

/**
 * Real, verified 2026 compact local AI models suitable for phones/web.
 */
export const LOCAL_AI_MODELS: LocalAiModelInfo[] = [
  {
    id: 'qwen3.5-0.8b-q4',
    name: 'Qwen3.5 0.8B (Q4_K_M)',
    family: 'Qwen3.5',
    sizeMB: 533,
    ramNeedGB: 2,
    quality: 'Лучший баланс',
    description: 'Умная компактная модель 2026 года с поддержкой инструментов, кода и диалогов.',
    url: 'https://huggingface.co/unsloth/Qwen3.5-0.8B-GGUF',
    quant: 'Q4_K_M',
  },
  {
    id: 'qwen2.5-coder-0.5b',
    name: 'Qwen2.5-Coder 0.5B',
    family: 'Qwen2.5-Coder',
    sizeMB: 491,
    ramNeedGB: 2,
    quality: 'Код и моды',
    description: 'Специализированная модель для генерации SVG-картинок, товаров и JS-модов.',
    url: 'https://huggingface.co/Qwen/Qwen2.5-Coder-0.5B-Instruct-GGUF',
    quant: 'Q4_K_M',
  },
  {
    id: 'qwen3-0.6b-q4',
    name: 'Qwen3 0.6B (Q4_K_M)',
    family: 'Qwen3',
    sizeMB: 397,
    ramNeedGB: 1.5,
    quality: 'Очень быстрая',
    description: 'Супер-лёгкая модель с мышлением и вызовом функций для слабых телефонов.',
    url: 'https://huggingface.co/unsloth/Qwen3-0.6B-GGUF',
    quant: 'Q4_K_M',
  },
  {
    id: 'gemma-3-270m',
    name: 'Gemma 3 270M IT',
    family: 'Gemma 3',
    sizeMB: 292,
    ramNeedGB: 1,
    quality: 'Минимум места',
    description: 'Самая лёгкая локалка — подходит почти для любого Android-смартфона.',
    url: 'https://huggingface.co/ggml-org/gemma-3-270m-it-GGUF',
    quant: 'Q8_0',
  },
  {
    id: 'gemma-3-1b',
    name: 'Gemma 3 1B IT',
    family: 'Gemma 3',
    sizeMB: 806,
    ramNeedGB: 3,
    quality: 'Живые чаты',
    description: 'Отлично отыгрывает характеры продавцов и покупателей на русском и украинском.',
    url: 'https://huggingface.co/ggml-org/gemma-3-1b-it-GGUF',
    quant: 'Q4_K_M',
  },
  {
    id: 'llama-3.2-1b',
    name: 'Llama 3.2 1B Instruct',
    family: 'Llama 3.2',
    sizeMB: 808,
    ramNeedGB: 3,
    quality: 'Универсальная',
    description: 'Классическая умная 1B модель от Meta для диалогов и инструкций.',
    url: 'https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF',
    quant: 'Q4_K_M',
  },
  {
    id: 'qwen2.5-coder-1.5b',
    name: 'Qwen2.5-Coder 1.5B',
    family: 'Qwen2.5-Coder',
    sizeMB: 1120,
    ramNeedGB: 4,
    quality: 'Топ для кода',
    description: 'Мощно пишет моды, новые категории, JSON и сложные SVG-изображения.',
    url: 'https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF',
    quant: 'Q4_K_M',
  },
  {
    id: 'qwen3.5-2b-q4',
    name: 'Qwen3.5 2B (Q4_K_M)',
    family: 'Qwen3.5',
    sizeMB: 1280,
    ramNeedGB: 4,
    quality: 'Максимум ума',
    description: 'Самая умная компактная модель для мощных смартфонов (6+ ГБ ОЗУ).',
    url: 'https://huggingface.co/unsloth/Qwen3.5-2B-GGUF',
    quant: 'Q4_K_M',
  },
];

export const BUILTIN_NLP_STATS = {
  words: 56685,
  intents: 160,
};

/**
 * Normalizes Russian/Ukrainian text for fuzzy intent detection (typos, slang, lowercase).
 */
function norm(s: string): string {
  return (s || '').toLowerCase().replace(/ё/g, 'е').replace(/і/g, 'и').replace(/ї/g, 'и').replace(/є/g, 'е');
}

/**
 * Detects numeric price mentioned in a chat message (e.g., "за 2500", "3к", "18 500").
 */
export function extractPriceFromText(text: string): number | null {
  const clean = text.toLowerCase().replace(/\s+/g, '');
  const kMatch = clean.match(/(\d+(?:[.,]\d+)?)[кk]/);
  if (kMatch) {
    return Math.round(parseFloat(kMatch[1].replace(',', '.')) * 1000);
  }
  const numMatch = text.replace(/[\s,]/g, '').match(/\d{3,6}/);
  if (numMatch) {
    return parseInt(numMatch[0], 10);
  }
  return null;
}

/**
 * Generates an in-character NPC reply in bargaining/swap chats.
 * Uses local fuzzy AI personality engine immediately (no API key required).
 */
export function generateNpcReply(params: {
  userText: string;
  trait: CharacterTrait;
  productName: string;
  currentPrice: number;
  initialPrice: number;
  kind: 'buying' | 'selling' | 'buyout';
  mood: number;
  currency: string;
  defect?: string;
}): { reply: string; nextPrice: number; nextMood: number; statusHint?: 'в диалоге' | 'ты на встрече' | 'закрыт' | 'сделка закрыта' } {
  const t = norm(params.userText);
  const offer = extractPriceFromText(params.userText);
  const cur = params.currency;
  let nextPrice = params.currentPrice;
  let nextMood = params.mood;

  const isGreeting = /прив|здрав|салам|хай|добр/.test(t);
  const isBargain = /торг|скин|дешев|меньше|уступ|крайн|за скольк|сброс/.test(t) || offer !== null;
  const isMeet = /встреч|приед|забер|покупаю|беру|договорил|купил|адрес|куда ехать|ок|го /.test(t);
  const isSwap = /обмен|поменя|маха|бартер/.test(t);
  const isCheck = /состоян|дефект|экран|батаре|коробк|провер|глюч|работ|оригин|iclo/.test(t);
  const isRude = /лох|дурак|скам|развод|идиот|наеб|обман|мусор/.test(t);

  if (isRude) {
    nextMood = Math.max(0, nextMood - 35);
    return {
      reply:
        params.trait === 'жадный'
          ? 'С таким тоном иди ищи дешевле в другом месте.'
          : 'Не надо хамить, сделка отменяется.',
      nextPrice,
      nextMood,
      statusHint: nextMood <= 15 ? 'закрыт' : 'в диалоге',
    };
  }

  if (isMeet && !offer) {
    const lineByTrait: Record<CharacterTrait, string> = {
      жадный: `Окей, договорились на ${nextPrice.toLocaleString('ru-RU')} ${cur}. Только без торга на месте!`,
      технарь: `Отлично. Подъезжай, проверишь всё лично. Итог: ${nextPrice.toLocaleString('ru-RU')} ${cur}.`,
      сомневается: `Ну ладно... надеюсь всё будет норм. Встречаемся, ${nextPrice.toLocaleString('ru-RU')} ${cur}.`,
      'простая душа': `Супер! Буду ждать, цена ${nextPrice.toLocaleString('ru-RU')} ${cur}, чай могу налить 🙂`,
      деловая: `Принято. Встреча подтверждена, сумма ${nextPrice.toLocaleString('ru-RU')} ${cur}.`,
      перекуп: `По рукам. Быстро проверим и закрываем за ${nextPrice.toLocaleString('ru-RU')} ${cur}.`,
      щедрый: `Договорились! Могу ещё кабель докинуть. ${nextPrice.toLocaleString('ru-RU')} ${cur}.`,
      недоверчивый: `Ладно, встречаемся в людном месте у метро. Сумма ${nextPrice.toLocaleString('ru-RU')} ${cur}.`,
    };
    return { reply: lineByTrait[params.trait], nextPrice, nextMood: Math.min(100, nextMood + 10), statusHint: 'ты на встрече' };
  }

  if (isSwap) {
    return {
      reply:
        params.trait === 'деловая' || params.trait === 'перекуп'
          ? `Обмен на ${params.productName}? Интересно! Нажми кнопку «Предложить обмен» ниже.`
          : 'Смотря на что менять. Предложи вариант через кнопку обмена, подумаю.',
      nextPrice,
      nextMood,
      statusHint: 'в диалоге',
    };
  }

  if (isCheck) {
    const defText = params.defect ? `Честно: есть нюанс — ${params.defect}.` : 'Всё чисто, без скрытых дефектов, любые проверки.';
    return {
      reply:
        params.trait === 'технарь'
          ? `${defText} По тестам железо бодрое, не вскрывалось зря.`
          : `${defText} Пользовались аккуратно, фото актуальные.`,
      nextPrice,
      nextMood: Math.min(100, nextMood + 4),
      statusHint: 'в диалоге',
    };
  }

  if (isBargain) {
    const greedFactor =
      params.trait === 'жадный' ? 0.94 :
      params.trait === 'перекуп' ? 0.92 :
      params.trait === 'технарь' ? 0.9 :
      params.trait === 'щедрый' ? 0.8 :
      params.trait === 'сомневается' ? 0.85 : 0.87;

    const minAcceptable = params.kind === 'selling'
      ? Math.round(params.initialPrice * (params.trait === 'жадный' ? 1.12 : 1.05))
      : Math.round((params.initialPrice * greedFactor) / 50) * 50;

    if (offer !== null) {
      if (params.kind === 'buying') {
        if (offer >= nextPrice) {
          nextPrice = offer;
          return {
            reply: `По рукам! За ${offer.toLocaleString('ru-RU')} ${cur} отдаю хоть сейчас. Назначаем встречу?`,
            nextPrice,
            nextMood: Math.min(100, nextMood + 12),
            statusHint: 'ты на встрече',
          };
        }
        if (offer >= minAcceptable) {
          nextPrice = Math.round(((offer + nextPrice) / 2) / 50) * 50;
          if (params.trait === 'щедрый' || offer >= minAcceptable * 1.02) nextPrice = offer;
          return {
            reply:
              nextPrice === offer
                ? `Ладно, уговорил, отдам за ${nextPrice.toLocaleString('ru-RU')} ${cur}! Берёшь?`
                : `Чуть маловато... Давай посередине — ${nextPrice.toLocaleString('ru-RU')} ${cur}, и по рукам.`,
            nextPrice,
            nextMood: Math.max(20, nextMood - 3),
            statusHint: 'в диалоге',
          };
        } else {
          nextMood = Math.max(10, nextMood - 12);
          return {
            reply:
              params.trait === 'жадный'
                ? `Не смеши. Минимум ${minAcceptable.toLocaleString('ru-RU')} ${cur}, ниже не двинусь.`
                : `Аргументов не вижу. ${minAcceptable.toLocaleString('ru-RU')} ${cur} — и забирай.`,
            nextPrice: Math.min(nextPrice, minAcceptable),
            nextMood,
            statusHint: 'в диалоге',
          };
        }
      } else {
        // Selling or buyout: user suggests higher/lower price
        if (offer <= params.initialPrice * 1.08) {
          nextPrice = offer;
          return {
            reply: `Окей, ${offer.toLocaleString('ru-RU')} ${cur} меня устраивает! Жми «Подтвердить сделку».`,
            nextPrice,
            nextMood: Math.min(100, nextMood + 10),
            statusHint: 'ты на встрече',
          };
        }
        const counter = Math.round((params.initialPrice * 0.98) / 50) * 50;
        return {
          reply: `Дороговато, брат. Готов забрать за ${counter.toLocaleString('ru-RU')} ${cur} прямо сейчас.`,
          nextPrice: counter,
          nextMood: Math.max(25, nextMood - 5),
          statusHint: 'в диалоге',
        };
      }
    }

    // Generic bargain ask without number
    if (params.kind === 'buying') {
      const lowered = Math.max(minAcceptable, Math.round((nextPrice * 0.95) / 50) * 50);
      nextPrice = lowered;
      return {
        reply:
          params.trait === 'жадный'
            ? `Ну максимум символически: ${lowered.toLocaleString('ru-RU')} ${cur}.`
            : `Если быстро заберёшь, отдам за ${lowered.toLocaleString('ru-RU')} ${cur}.`,
        nextPrice,
        nextMood,
        statusHint: 'в диалоге',
      };
    }
    return {
      reply: `Напиши конкретную цену, подумаю. Сейчас готов на ${nextPrice.toLocaleString('ru-RU')} ${cur}.`,
      nextPrice,
      nextMood,
      statusHint: 'в диалоге',
    };
  }

  if (isGreeting) {
    return {
      reply: `Привет! По «${params.productName}» актуально. Цена ${nextPrice.toLocaleString('ru-RU')} ${cur}. Что интересует?`,
      nextPrice,
      nextMood,
      statusHint: 'в диалоге',
    };
  }

  const fallbacks: Record<CharacterTrait, string[]> = {
    жадный: [`Так берёшь за ${nextPrice.toLocaleString('ru-RU')} ${cur}?`, 'Пиши по делу, цена почти край.'],
    технарь: [`Железо норм, цена ${nextPrice.toLocaleString('ru-RU')} ${cur}. Есть конкретные вопросы?`, 'Аргументов сбрасывать не вижу.'],
    сомневается: [`Наверное, ${nextPrice.toLocaleString('ru-RU')} ${cur}. Да, ${nextPrice.toLocaleString('ru-RU')} ${cur}.`, 'Не знаю даже... подумаю ещё.'],
    'простая душа': [`Всё расскажу как есть! ${nextPrice.toLocaleString('ru-RU')} ${cur}, можем договориться.`, 'Приезжай, посмотришь вживую 🙂'],
    деловая: [`Предлагаю закрывать сделку. Сумма ${nextPrice.toLocaleString('ru-RU')} ${cur}.`, 'Встреча или обмен?'],
    перекуп: [`Давай короче: ${nextPrice.toLocaleString('ru-RU')} ${cur} — по рукам?`, 'У меня ещё двое спрашивают.'],
    щедрый: [`Для хорошего человека могу уступить. Предлагай цену!`, `Цена ${nextPrice.toLocaleString('ru-RU')} ${cur}, можем обсудить.`],
    недоверчивый: [`Только личная встреча и проверка на месте. Ок?`, `Зачем так много вопросов? Берёшь за ${nextPrice.toLocaleString('ru-RU')} ${cur}?`],
  };
  const arr = fallbacks[params.trait];
  return {
    reply: arr[Math.floor(Math.random() * arr.length)],
    nextPrice,
    nextMood,
    statusHint: 'в диалоге',
  };
}

/**
 * Infers a product kind from a Russian/Ukrainian/English prompt.
 */
export function inferProductKind(text: string): { kind: ProductKind; categoryId: string; brand: string; color: string; defaultPrice: number } {
  const t = norm(text);
  if (/телевизор|тв |tv|oled|qled|lg |tcl/.test(t)) return { kind: 'tv', categoryId: 'tv', brand: /lg/.test(t) ? 'LG' : /samsung|самсунг/.test(t) ? 'Samsung' : 'Xiaomi', color: '#1b1e24', defaultPrice: 18500 };
  if (/планшет|ipad|tab |pad /.test(t)) return { kind: 'tablet', categoryId: 'tablets', brand: /ipad|айпад/.test(t) ? 'Apple' : /samsung|самсунг/.test(t) ? 'Samsung' : 'Xiaomi', color: '#4f6d9a', defaultPrice: 16500 };
  if (/ноут|laptop|macbook|макбук|rog|legion|thinkpad|acer|hp /.test(t)) return { kind: 'laptop', categoryId: 'laptops', brand: /mac|мак/.test(t) ? 'Apple' : /asus|асус|rog/.test(t) ? 'ASUS' : /lenovo|леново|legion/.test(t) ? 'Lenovo' : 'Acer', color: '#333a47', defaultPrice: 32000 };
  if (/пк|комп|rtx|системник|видюх|видеокарт/.test(t)) return { kind: 'pc', categoryId: 'pcs', brand: 'Custom PC', color: '#1c2028', defaultPrice: 28000 };
  if (/монитор|monitor|aoc|odyssey/.test(t)) return { kind: 'monitor', categoryId: 'monitors', brand: /lg/.test(t) ? 'LG' : 'Samsung', color: '#1a1d24', defaultPrice: 8900 };
  if (/ps\s?[1-5]|playstation|xbox|switch|steam deck|консол|приставк/.test(t)) return { kind: 'console', categoryId: 'consoles', brand: /ps|play/.test(t) ? 'Sony' : /xbox/.test(t) ? 'Microsoft' : 'Nintendo', color: '#d8dce3', defaultPrice: 14500 };
  if (/джойстик|геймпад|dualsense|dualshock/.test(t)) return { kind: 'gamepad', categoryId: 'gamepads', brand: 'Sony', color: '#e5e8ed', defaultPrice: 2300 };
  if (/наушн|airpods|sony wh|jbl|колонк/.test(t)) return { kind: 'audio', categoryId: 'audio', brand: /airpod/.test(t) ? 'Apple' : /jbl/.test(t) ? 'JBL' : 'Sony', color: '#2b2d34', defaultPrice: 6500 };
  if (/час|watch|браслет/.test(t)) return { kind: 'watch', categoryId: 'watches', brand: /apple/.test(t) ? 'Apple' : 'Samsung', color: '#2b303a', defaultPrice: 8900 };
  if (/заряд|кабел|powerbank|повербанк|чехол|пленк/.test(t)) return { kind: 'accessory', categoryId: 'accessories', brand: 'Anker', color: '#252933', defaultPrice: 1000 };
  if (/телефон|iphone|айфон|samsung|самсунг|xiaomi|сяоми|redmi|pixel|пиксел|poco/.test(t)) {
    const brand = /iphone|айфон/.test(t) ? 'Apple' : /samsung|самсунг/.test(t) ? 'Samsung' : /pixel|пиксел/.test(t) ? 'Google' : 'Xiaomi';
    const cat = brand === 'Apple' ? 'iphone' : brand === 'Samsung' ? 'samsung' : brand === 'Google' ? 'pixel' : 'xiaomi';
    return { kind: 'phone', categoryId: cat, brand, color: '#3b65a8', defaultPrice: 12500 };
  }
  return { kind: 'custom', categoryId: 'ai_custom', brand: 'AI Tech', color: '#3c5a78', defaultPrice: 7500 };
}

/**
 * Creates a brand-new product (and SVG image code!) from a text prompt and optional uploaded photo.
 */
export function buildProductFromPrompt(
  prompt: string,
  photoDataUrl?: string,
  dominantColor?: string
): { product: ProductDef; newCategory?: ProductCategory } {
  const info = inferProductKind(prompt);
  const priceMatch = extractPriceFromText(prompt);
  const cleanName = prompt
    .replace(/^(создай|добавь|сделай|новый|товар|с фоткой|пожалуйста|категорию)\s+/gi, '')
    .replace(/за\s+\d+[\s\dкk]*.*$/i, '')
    .trim()
    .slice(0, 42) || 'Новый гаджет от ИИ';

  const id = `ai_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
  const color = dominantColor || info.color;

  const product: ProductDef = {
    id,
    name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
    brand: info.brand,
    categoryId: info.categoryId,
    kind: info.kind,
    basePrice: priceMatch || info.defaultPrice,
    color,
    specs: 'Создано локальным ИИ с кодовым SVG-изображением',
    description: `Сгенерировано по запросу: «${prompt}».`,
    isCustom: true,
    photoDataUrl,
  };

  product.customSvg = generateProductSvg(product);

  const newCategory: ProductCategory | undefined =
    info.categoryId === 'ai_custom'
      ? { id: 'ai_custom', name: 'ИИ новинки', kind: 'custom', isCustom: true }
      : undefined;

  return { product, newCategory };
}

/**
 * Creates a custom category from a text prompt.
 */
export function buildCategoryFromPrompt(name: string): ProductCategory {
  const clean = name.replace(/^(создай|добавь|новую|категорию|категория)\s+/gi, '').trim().slice(0, 28) || 'Своя категория';
  const id = `cat_${Date.now().toString(36)}`;
  return {
    id,
    name: clean.charAt(0).toUpperCase() + clean.slice(1),
    kind: inferProductKind(clean).kind,
    isCustom: true,
  };
}

/**
 * Detects if the user asked the AI to open a tab/app/screen (ALWAYS requires user permission!).
 */
export function detectNavigationRequest(text: string): PendingPermissionRequest | null {
  const t = norm(text);
  if (!/(откр|перейд|покаж|зайт|запусти|включи)\s/.test(t)) return null;

  const map: { match: RegExp; targetType: PendingPermissionRequest['targetType']; targetId: string; label: string }[] = [
    { match: /поиск|лент|каталог|маркет/, targetType: 'tab', targetId: 'search', label: 'Поиск товаров' },
    { match: /чат|сообщен|переписк/, targetType: 'tab', targetId: 'chats', label: 'Чаты' },
    { match: /склад|инвентар/, targetType: 'tab', targetId: 'warehouse', label: 'Мой склад' },
    { match: /объяв|скупк/, targetType: 'tab', targetId: 'listings', label: 'Мои объявления' },
    { match: /журнал|истори/, targetType: 'tab', targetId: 'journal', label: 'Журнал' },
    { match: /приложен|apps|аппс/, targetType: 'tab', targetId: 'apps', label: 'Приложения (Apps)' },
    { match: /профил|наград|уров/, targetType: 'tab', targetId: 'profile', label: 'Профиль' },
    { match: /настро|тема|промо|голос|иде/, targetType: 'tab', targetId: 'settings', label: 'Настройки' },
    { match: /браузер|интернет|рекомендац/, targetType: 'browser', targetId: 'browser', label: 'Встроенный браузер ИИ' },
    { match: /мод|zip|зип/, targetType: 'app', targetId: 'mods', label: 'Менеджер модов (.zip)' },
    { match: /аукцион/, targetType: 'app', targetId: 'auction', label: 'Аукцион' },
    { match: /черн|black/, targetType: 'app', targetId: 'blackmarket', label: 'Чёрный рынок' },
    { match: /казино|рулет/, targetType: 'app', targetId: 'casino', label: 'Казино' },
    { match: /сервис|ремонт/, targetType: 'app', targetId: 'service', label: 'Сервис ремонта' },
    { match: /альбом|коллекц/, targetType: 'app', targetId: 'album', label: 'Альбом' },
    { match: /курс|бренд|тренд/, targetType: 'app', targetId: 'trends', label: 'Курс брендов' },
    { match: /ломбард/, targetType: 'app', targetId: 'pawnshop', label: 'Ломбард' },
  ];

  for (const item of map) {
    if (item.match.test(t)) {
      return {
        id: `perm_${Date.now()}`,
        actionLabel: `Открыть «${item.label}»`,
        targetType: item.targetType,
        targetId: item.targetId,
        reason: `Вы попросили: «${text.slice(0, 60)}»`,
      };
    }
  }
  return null;
}

/**
 * Curated live/offline recommendations browser results (also works when online!).
 */
export function getBrowserRecommendations(query: string): BrowserEntry {
  const q = norm(query);
  if (/тв|телевиз|tv|oled/.test(q)) {
    return {
      url: `olx-trends://search?q=${encodeURIComponent(query)}`,
      title: 'Тренды телевизоров (4K / QLED / OLED)',
      summary: 'Популярные лоты для перепродажи: бюджетные Xiaomi 43", QLED 55" от TCL/Samsung и игровые OLED LG 120 Гц.',
      suggestions: [
        { title: 'Hisense U7KQ 55" Mini-LED', brand: 'Hisense', categoryId: 'tv', kind: 'tv', price: 24900, color: '#1b1f26', specs: '55", 144 Гц, Mini-LED' },
        { title: 'Sony Bravia X85L 50" 4K', brand: 'Sony', categoryId: 'tv', kind: 'tv', price: 31500, color: '#191c22', specs: '50", 120 Гц, Google TV' },
        { title: 'Samsung Frame 43" Art TV', brand: 'Samsung', categoryId: 'tv', kind: 'tv', price: 27900, color: '#2b241d', specs: 'Дизайнерская рамка, QLED' },
      ],
    };
  }
  if (/ноут|laptop|mac|пк|комп/.test(q)) {
    return {
      url: `olx-trends://search?q=${encodeURIComponent(query)}`,
      title: 'Тренды ноутбуков и ПК',
      summary: 'Лучшая маржа сейчас на MacBook Air M2/M3, игровых ноутах с RTX 4060 и сборках Ryzen 5 + RTX 3060.',
      suggestions: [
        { title: 'MacBook Air 13 M3 256 ГБ', brand: 'Apple', categoryId: 'laptops', kind: 'laptop', price: 42500, color: '#242b38', specs: 'M3, 18 ч батарея' },
        { title: 'MSI Katana 15 RTX 4070', brand: 'MSI', categoryId: 'laptops', kind: 'laptop', price: 45500, color: '#1d2028', specs: 'i7-13620H, 16 ГБ, 144 Гц' },
        { title: 'Игровой ПК RTX 4060 Ti', brand: 'Custom PC', categoryId: 'pcs', kind: 'pc', price: 34500, color: '#1a1e26', specs: 'Ryzen 5 7500F, 32 ГБ DDR5' },
      ],
    };
  }
  return {
    url: `olx-trends://recommendations?q=${encodeURIComponent(query || 'топ 2026')}`,
    title: 'Рекомендации рынка техники',
    summary: 'В топе спроса: планшеты с пером, OLED-телевизоры, игровые ноутбуки, портативные консоли и беспроводные наушники.',
    suggestions: [
      { title: 'iPad Pro 11 M2 256 ГБ', brand: 'Apple', categoryId: 'tablets', kind: 'tablet', price: 31800, color: '#5b616b', specs: '120 Гц ProMotion, M2' },
      { title: 'Steam Deck OLED 512 ГБ', brand: 'Valve', categoryId: 'consoles', kind: 'console', price: 24900, color: '#1f232a', specs: '90 Гц OLED, быстрый Wi-Fi' },
      { title: 'Samsung Odyssey OLED G8 34"', brand: 'Samsung', categoryId: 'monitors', kind: 'monitor', price: 34200, color: '#1b1f27', specs: 'QD-OLED, 175 Гц' },
    ],
  };
}

/**
 * Answers any general question about the game in the floating AI assistant.
 */
export function answerGameQuestion(text: string): string {
  const t = norm(text);
  if (/промо|код|секрет/.test(t)) {
    return 'В игре спрятано больше 10 секретных промокодов! Искать их можно в Журнале, Новостях, Альбоме, Чёрном рынке, Комнате, на Аукционе, в Модах, Ломбарде и даже в описании тем! Подсказка: один связан с локальным ИИ — попробуй спросить о кодах в разных разделах или осмотри футер настроек 😉 (сами коды я не сливаю!).';
  }
  if (/мод|zip|зип|вылет|лог/.test(t)) {
    return 'Открой Apps → Моды (.zip). Можно загрузить .zip архив, написать код вручную или попросить меня сгенерировать мод! Если мод вызовет ошибку, игра поймает её, запишет лог и предложит «Запустить без модов (Безопасный режим)».';
  }
  if (/склад|продат|купит|перекуп/.test(t)) {
    return 'Схема простая: 1) В «Поиск» ищи товары дешевле рынка (используй фильтры: телефоны, ТВ, планшеты, ноутбуки, ПК, консоли). 2) В «Чаты» торгуйся с продавцом в его характере и назначай встречу. 3) Товар попадает на «Склад». 4) Почини дефект в «Сервис» и выстави дороже в «Объявл.»!';
  }
  if (/голос|микроф|whisper|vosk/.test(t)) {
    return 'В Настройках можно выбрать и скачать офлайн-модель распознавания речи (Vosk RU 45 МБ, Vosk UK 73 МБ, Whisper Tiny 41 МБ или Base 77 МБ). Кнопка микрофона есть прямо в чатах и в окне ИИ!';
  }
  if (/нейрон|локаль|скачат|размер|мб|гб/.test(t)) {
    return 'В Настройках → «Локальная нейросеть» можно выбрать умную компактную модель: Qwen3.5 0.8B (533 МБ), Qwen2.5-Coder 0.5B (491 МБ), Qwen3 0.6B (397 МБ), Gemma 3 270M (292 МБ) и другие. Также можно вставить свой API-ключ (Gemini, DeepSeek, ChatGPT, Claude, OpenRouter).';
  }
  if (/фото|картин|svg/.test(t)) {
    return 'Я умею рисовать чистые SVG-фото товаров прямо кодом! А ещё ты можешь нажать 📎 в чате ИИ и отправить своё фото — я проанализирую его цвет/пропорции и создам товар с понятной картинкой.';
  }
  return 'Я локальный ИИ-помощник «Оликс Перекуп»! Я умею:\n• Объяснять правила игры\n• Создавать новые товары, категории и SVG-фото кодом\n• Генерировать моды для системы .zip\n• Открывать экраны игры (только с твоего разрешения!)\n• Работать с фото и голосом\n• Искать идеи через меню ⋮ → Браузер ИИ!';
}

/**
 * Optional live API call when user configures their own API key in Settings.
 */
export async function callExternalAi(config: ApiAiConfig, systemPrompt: string, userMessage: string): Promise<string | null> {
  if (!config.enabled || !config.apiKey.trim()) return null;
  try {
    if (config.provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model || 'gemini-2.0-flash')}:generateContent?key=${encodeURIComponent(config.apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\nПользователь: ${userMessage}` }] }],
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
    }

    const endpoint =
      config.provider === 'deepseek' ? 'https://api.deepseek.com/chat/completions' :
      config.provider === 'openrouter' ? 'https://openrouter.ai/api/v1/chat/completions' :
      config.provider === 'openai' ? 'https://api.openai.com/v1/chat/completions' :
      null;
    if (!endpoint) return null;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model || (config.provider === 'deepseek' ? 'deepseek-chat' : 'gpt-4o-mini'),
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content || null;
  } catch {
    return null;
  }
}
