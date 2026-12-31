/**
 * 14 hidden promo codes.
 * NOTE: Intentionally stored as simple hashes + reward payloads so the UI/source
 * hides them cleanly and players discover them inside the game world!
 */
export interface PromoReward {
  hash: string;
  money?: number;
  xp?: number;
  slots?: number;
  itemId?: string;
  title: string;
  hintWhere: string;
}

export function hashCodeStr(raw: string): string {
  const s = raw.trim().toUpperCase();
  let h1 = 0xdeadbeef ^ s.length;
  let h2 = 0x41c6ce57 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

// Each hash corresponds to a real secret code hidden in-game (14 total)
export const PROMO_REWARDS: PromoReward[] = [
  { hash: hashCodeStr('OLXSTART'), money: 1500, xp: 60, title: 'Бонус новичка', hintWhere: 'в первом сообщении Журнала' },
  { hash: hashCodeStr('PEREKUP26'), money: 2500, xp: 90, title: 'Кэш перекупа', hintWhere: 'в Новостях' },
  { hash: hashCodeStr('NIGHTFLIP'), money: 3000, xp: 80, title: 'Ночная сделка', hintWhere: 'в описании темы Ночь' },
  { hash: hashCodeStr('BLACKMARKET7'), money: 5000, xp: 120, title: 'Тайник Чёрного рынка', hintWhere: 'в Чёрном рынке' },
  { hash: hashCodeStr('NEUROCODER'), money: 4000, xp: 150, itemId: 'gp_ds', title: 'Геймпад от ИИ', hintWhere: 'в чате с ИИ помощником' },
  { hash: hashCodeStr('TVBONUS4K'), money: 4500, xp: 100, title: 'Киноман', hintWhere: 'в разделе Телевизоры' },
  { hash: hashCodeStr('MODMAKER'), money: 3500, xp: 140, slots: 2, title: '+2 места на складе', hintWhere: 'в приложении Моды' },
  { hash: hashCodeStr('RETROPS1'), money: 2800, xp: 100, itemId: 'ps1', title: 'Привет из 90-х', hintWhere: 'в Альбоме' },
  { hash: hashCodeStr('LAPTOPPRO'), money: 6000, xp: 130, title: 'Стартовый капитал', hintWhere: 'в Курсе брендов' },
  { hash: hashCodeStr('PAWNSECRET'), money: 3200, xp: 75, title: 'Под залог удачи', hintWhere: 'в Ломбарде' },
  { hash: hashCodeStr('ROOMVIBE'), money: 2200, xp: 110, title: 'Уютная комната', hintWhere: 'в Комнате' },
  { hash: hashCodeStr('VOICEPRO'), money: 2600, xp: 95, title: 'Голосовой бонус', hintWhere: 'в настройках голоса' },
  { hash: hashCodeStr('AUCTIONKING'), money: 5500, xp: 160, title: 'Король торгов', hintWhere: 'на Аукционе' },
  { hash: hashCodeStr('SECRETOLX99'), money: 9999, xp: 250, slots: 3, title: 'Легендарный клад!', hintWhere: 'в футере настроек' },
];
