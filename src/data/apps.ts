export interface AppTileDef {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  icon: string;
  minLevel?: number;
}

export const APPS_LIST: AppTileDef[] = [
  { id: 'gift', name: 'Подарок дня', subtitle: 'каждый день новый', color: '#ff8fb8', icon: '🎁' },
  { id: 'parcels', name: 'Посылки', subtitle: 'что внутри, не знает никто', color: '#e6a86e', icon: '📦' },
  { id: 'skills', name: 'Навыки', subtitle: 'прокачай себя', color: '#ffd166', icon: '⚡' },
  { id: 'buyout', name: 'Скупка', subtitle: 'тебе предлагают сами', color: '#4ed28a', icon: '🛒' },
  { id: 'auction', name: 'Аукцион', subtitle: 'лотов: 3', color: '#ff7aa8', icon: '🔨' },
  { id: 'quests', name: 'Задания', subtitle: 'готово 0 из 3', color: '#a8f078', icon: '📋' },
  { id: 'wholesale', name: 'Опт', subtitle: 'закупка лотами', color: '#f2c96b', icon: '🧰' },
  { id: 'blackmarket', name: 'Чёрный рынок', subtitle: 'скидки 55–85%', color: '#e8ecf2', icon: '💀' },
  { id: 'finance', name: 'Финансы', subtitle: 'кредит и вклад', color: '#4ed29a', icon: '💳' },
  { id: 'business', name: 'Бизнес', subtitle: 'с уровня 4', color: '#8b909a', icon: '🏢', minLevel: 4 },
  { id: 'taxes', name: 'Налоги', subtitle: 'ИП, налоги и штрафы', color: '#b5bdc9', icon: '🏛️' },
  { id: 'casino', name: 'Казино', subtitle: 'рулетка и слоты', color: '#ff7b6b', icon: '🎲' },
  { id: 'jailbreak', name: 'Jailbreak', subtitle: 'root, прошивка, аккаунт', color: '#b8a8ff', icon: '👾' },
  { id: 'service', name: 'Сервис', subtitle: 'ремонт и диагностика', color: '#5fb4ff', icon: '🔧' },
  { id: 'pawnshop', name: 'Ломбард', subtitle: 'деньги сразу, но мало', color: '#ffd166', icon: '💰' },
  { id: 'tools', name: 'Инструменты', subtitle: 'прокачка и бот', color: '#ffab70', icon: '⚙️' },
  { id: 'accessories', name: 'Аксессуары', subtitle: 'чехлы, плёнки, зарядки', color: '#f5b7e8', icon: '📱' },
  { id: 'orders', name: 'Заказы', subtitle: 'заказов: 3', color: '#78d5ff', icon: '🏷️' },
  { id: 'trends', name: 'Курс брендов', subtitle: 'что дорожает', color: '#c4e86b', icon: '📈' },
  { id: 'album', name: 'Альбом', subtitle: 'коллекция техники', color: '#8cd3ff', icon: '🗂️' },
  { id: 'rating', name: 'Рейтинг', subtitle: 'топ игроков', color: '#ffd866', icon: '🏆' },
  { id: 'room', name: 'Комната', subtitle: 'обставь под себя', color: '#d0baff', icon: '🛋️' },
  { id: 'news', name: 'Новости и связь', subtitle: 'баги, идеи, ответы', color: '#82d1ff', icon: '✉️' },
  { id: 'parts', name: 'Запчасти', subtitle: 'сними и поставь деталь', color: '#ffa857', icon: '🛠️' },
  { id: 'mods', name: 'Моды (.zip)', subtitle: 'управление игрой и логи', color: '#a6cbff', icon: '🧩' },
];
