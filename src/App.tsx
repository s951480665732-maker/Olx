import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { AiAssistant } from './components/AiAssistant';
import { BottomNav } from './components/BottomNav';
import { CrashOverlay } from './components/CrashOverlay';
import { DownloadModal } from './components/DownloadModal';
import { Header } from './components/Header';
import { PermissionModal } from './components/PermissionModal';
import { BASE_CATEGORIES, BASE_PRODUCTS, CITIES, DEFECTS, generateMarketListings, NPC_NAMES, pickRandom, TRAITS } from './data/catalog';
import { hashCodeStr, PROMO_REWARDS } from './data/promos';
import { createInitialState, formatMoney, formatTime, loadState, normalizeState, saveState } from './engine/gameState';
import { clearMedia } from './engine/media';
import { loadLocalModel } from './engine/llm';
import { FavoritesView } from './views/FavoritesView';
import { ListingDetail } from './views/ListingDetail';
import { generateProductSvg } from './engine/imageGen';
import { buildCategoryFromPrompt, buildProductFromPrompt, generateNpcReply, LOCAL_AI_MODELS } from './engine/localAi';
import {
  clearCrashFlag,
  generateModCodeFromPrompt,
  getCrashFlag,
  loadModLogs,
  loadMods,
  runEnabledMods,
  saveMods,
  setCrashFlag,
} from './engine/modEngine';
import { playSfx, vibrate } from './engine/sound';
import {
  ChatMedia,
  GameState,
  InstalledMod,
  MarketListing,
  ModLogEntry,
  PendingPermissionRequest,
  ProductCategory,
  ProductDef,
  TabId,
  UserIdea,
} from './types';
import { AppsView, CustomModApp } from './views/AppsView';
import { ChatsView } from './views/ChatsView';
import { JournalView } from './views/JournalView';
import { ListingsView } from './views/ListingsView';
import { ProfileView } from './views/ProfileView';
import { SearchView } from './views/SearchView';
import { SettingsView } from './views/SettingsView';
import { WarehouseView } from './views/WarehouseView';

export const App: React.FC = () => {
  const [state, setState] = useState<GameState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabId>('search');
  const [openListing, setOpenListing] = useState<MarketListing | null>(null);
  const [chatToOpen, setChatToOpen] = useState<string | null>(null);
  const [threadOpen, setThreadOpen] = useState(false);
  const [llmProgress, setLlmProgress] = useState<number | null>(null);
  const [llmError, setLlmError] = useState('');
  const [activeAppId, setActiveAppId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiBrowserOpen, setAiBrowserOpen] = useState(false);
  const [pendingPerm, setPendingPerm] = useState<PendingPermissionRequest | null>(null);
  const [mods, setMods] = useState<InstalledMod[]>(() => loadMods());
  const [modLogs, setModLogs] = useState<ModLogEntry[]>(() => loadModLogs());
  const [customModApps, setCustomModApps] = useState<CustomModApp[]>([]);
  const [crashInfo, setCrashInfo] = useState<{ modId: string; modName: string; message: string; stack?: string } | null>(
    () => getCrashFlag()
  );

  const stateRef = useRef(state);
  stateRef.current = state;

  // Apply theme & accent color to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
    document.documentElement.setAttribute('data-accent', state.settings.accent);
  }, [state.settings.theme, state.settings.accent]);

  // Persist game state
  useEffect(() => {
    if (!saveState(state)) setToast('Память заполнена: игра не сохраняется!');
  }, [state]);

  // Persist mods
  useEffect(() => {
    saveMods(mods);
  }, [mods]);

  const showToast = useCallback((msg: string) => {
    if (!stateRef.current.settings.topNotifications) return;
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Game clock + buyout / incoming buyer simulation
  useEffect(() => {
    const ms =
      state.settings.chatTempo === 'fast' ? 3500 :
      state.settings.chatTempo === 'calm' ? 9500 : 6000;

    const timer = setInterval(() => {
      setState((prev) => {
        let nextMin = prev.minuteOfDay + 3;
        let nextDay = prev.day;
        let depositBonus = 0;
        let promoDays = prev.promotionDaysLeft;
        let promoLvl = prev.promotionLevel;
        if (nextMin >= 1440) {
          nextMin = 8 * 60;
          nextDay += 1;
          if (prev.depositBalance > 0) depositBonus = Math.round(prev.depositBalance * 0.08);
          if (promoDays > 0) {
            promoDays -= 1;
            if (promoDays === 0) promoLvl = 0;
          }
        }
        return {
          ...prev,
          minuteOfDay: nextMin,
          day: nextDay,
          depositBalance: prev.depositBalance + depositBonus,
          promotionDaysLeft: promoDays,
          promotionLevel: promoLvl,
        };
      });
    }, ms);
    return () => clearInterval(timer);
  }, [state.settings.chatTempo]);

  const allCategories = useMemo(
    () => [...BASE_CATEGORIES, ...state.customCategories],
    [state.customCategories]
  );
  const allProducts = useMemo(
    () => [...BASE_PRODUCTS, ...state.customProducts],
    [state.customProducts]
  );

  const addJournal = (s: GameState, entry: Omit<GameState['journal'][number], 'id' | 'day' | 'time'>): GameState => ({
    ...s,
    journal: [
      {
        ...entry,
        id: `j_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        day: s.day,
        time: formatTime(s.minuteOfDay),
      },
      ...s.journal,
    ].slice(0, 120),
  });

  const gainXp = (s: GameState, delta: number): GameState => {
    let xp = s.xp + delta;
    let level = s.level;
    while (xp >= level * 120) {
      xp -= level * 120;
      level += 1;
    }
    return { ...s, xp, level };
  };

  // Run mods with full control API (`window.OlxModAPI`)
  const executeMods = useCallback(
    (targetMods: InstalledMod[], safe: boolean) => {
      setCustomModApps([]);
      const res = runEnabledMods(
        targetMods,
        {
          addMoney: (amount, reason = 'Бонус мода') => {
            setState((prev) =>
              addJournal({ ...prev, balance: prev.balance + amount }, { type: 'mod', title: reason, detail: 'Начислено модом', amount })
            );
          },
          addProduct: (product) => {
            const withSvg = product.customSvg ? product : { ...product, customSvg: generateProductSvg(product) };
            setState((prev) => ({
              ...prev,
              customProducts: [withSvg, ...prev.customProducts.filter((p) => p.id !== withSvg.id)],
            }));
          },
          addCategory: (cat) => {
            setState((prev) => ({
              ...prev,
              customCategories: [...prev.customCategories.filter((c) => c.id !== cat.id), cat],
            }));
          },
          addToast: (msg) => showToast(msg),
          setTheme: (theme) => setState((prev) => ({ ...prev, settings: { ...prev.settings, theme } })),
          openTab: (tab) => { setOpenListing(null); setActiveTab(tab as TabId); },
          getState: () => stateRef.current,
          mutateState: (fn) => setState((prev) => fn(prev)),
          registerCustomApp: (app) =>
            setCustomModApps((prev) => [...prev.filter((x) => x.id !== app.id), app]),
        },
        safe
      );
      setModLogs(loadModLogs());
      if (res.crashed) {
        setCrashInfo({
          modId: res.crashed.id,
          modName: res.crashed.name,
          message: res.error || 'Ошибка выполнения мода',
          stack: res.stack,
        });
      }
    },
    [showToast]
  );

  // Run enabled mods on initial boot
  useEffect(() => {
    if (mods.some((m) => m.enabled)) {
      executeMods(mods, state.safeMode);
    }
    // Global uncaught error safety net
    const onErr = (e: ErrorEvent) => {
      if (mods.some((m) => m.enabled)) {
        setCrashFlag('runtime', 'Неизвестный мод / скрипт', e.message || 'Ошибка JS', e.error?.stack);
        setModLogs(loadModLogs());
      }
    };
    window.addEventListener('error', onErr);
    return () => window.removeEventListener('error', onErr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshMarket = () => {
    playSfx('tap', state.settings.sounds);
    vibrate(12, state.settings.vibration);
    const nextTrends = { ...state.brandTrends };
    Object.keys(nextTrends).forEach((k) => {
      nextTrends[k] = Math.round((0.88 + Math.random() * 0.28) * 100) / 100;
    });
    setState((prev) => ({
      ...prev,
      brandTrends: nextTrends,
      listings: generateMarketListings(allProducts, 18, prev.city, nextTrends),
    }));
    showToast('Рынок и курс брендов обновлены!');
  };

  const handleWriteSeller = (listing: MarketListing) => {
    const prod = allProducts.find((p) => p.id === listing.productId);
    if (!prod) return;
    const existing = state.chats.find((c) => c.listingId === listing.id);
    if (existing) {
      setChatToOpen(existing.id);
      setActiveTab('chats');
      return;
    }
    const chatId = `chat_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      chats: [
        {
          id: chatId,
          kind: 'buying',
          npcName: listing.sellerName,
          trait: listing.trait,
          productId: listing.productId,
          productName: prod.name,
          listingId: listing.id,
          agreedPrice: listing.price,
          initialPrice: listing.price,
          status: 'новое',
          unread: 0,
          lastTime: formatTime(prev.minuteOfDay),
          mood: 65,
          messages: [
            { id: `m_${Date.now()}`, sender: 'npc', text: listing.description, time: formatTime(prev.minuteOfDay) },
          ],
        },
        ...prev.chats,
      ],
    }));
    playSfx('msg', state.settings.sounds);
    setChatToOpen(chatId);
    setActiveTab('chats');
    showToast(`Открыт чат с ${listing.sellerName} (${listing.trait})`);
  };

  const handleBuyInstant = (listing: MarketListing) => {
    const prod = allProducts.find((p) => p.id === listing.productId);
    if (!prod) return;
    if (state.balance < listing.price) {
      playSfx('error', state.settings.sounds);
      showToast('Недостаточно денег!');
      return;
    }
    if (state.inventory.length >= state.warehouseSlots) {
      playSfx('error', state.settings.sounds);
      showToast('Склад полон! Продай что-нибудь или найди промокод на места.');
      return;
    }
    playSfx('cash', state.settings.sounds);
    vibrate(25, state.settings.vibration);
    setState((prev) => {
      const next: GameState = {
        ...prev,
        balance: prev.balance - listing.price,
        listings: prev.listings.filter((l) => l.id !== listing.id),
        inventory: [
          {
            uid: `inv_${Date.now()}`,
            productId: prod.id,
            boughtPrice: listing.price,
            marketValue: Math.round(prod.basePrice * (prev.brandTrends[prod.brand] || 1)),
            defect: listing.defect,
            defectPenalty: listing.defect ? 0.16 : 0,
            condition: listing.condition,
            addedDay: prev.day,
          },
          ...prev.inventory,
        ],
        collectedProductIds: Array.from(new Set([...prev.collectedProductIds, prod.id])),
        quests: prev.quests.map((q) => (q.id === 'q1' ? { ...q, progress: q.progress + 1 } : q)),
        stats: { ...prev.stats, buys: prev.stats.buys + 1 },
      };
      return gainXp(
        addJournal(next, {
          type: 'buy',
          title: `Купил ${prod.name}`,
          detail: `Продавец: ${listing.sellerName} (${listing.city})`,
          amount: -listing.price,
        }),
        28
      );
    });
    showToast(`Куплен ${prod.name}! Уже на складе.`);
  };

  const handleSendMessage = (chatId: string, text: string, media?: ChatMedia[]) => {
    const time = formatTime(state.minuteOfDay);
    playSfx('tap', state.settings.sounds);

    setState((prev) => {
      const chat = prev.chats.find((c) => c.id === chatId);
      if (!chat) return prev;
      const listing = prev.listings.find((l) => l.id === chat.listingId);
      const replyObj = generateNpcReply({
        userText: text,
        trait: chat.trait,
        productName: chat.productName,
        currentPrice: chat.agreedPrice,
        initialPrice: chat.initialPrice,
        kind: chat.kind,
        mood: chat.mood,
        currency: prev.settings.currency,
        defect: listing?.defect,
      });

      const updatedChats = prev.chats.map((c) =>
        c.id === chatId
          ? {
              ...c,
              agreedPrice: replyObj.nextPrice,
              mood: replyObj.nextMood,
              status: replyObj.statusHint || c.status,
              lastTime: time,
              unread: 0,
              messages: [
                ...c.messages,
                { id: `u_${Date.now()}`, sender: 'me' as const, text, time, media },
                { id: `n_${Date.now() + 1}`, sender: 'npc' as const, text: replyObj.reply, time },
              ],
            }
          : c
      );
      return { ...prev, chats: updatedChats };
    });
  };

  const handleCompleteDeal = (chatId: string) => {
    const chat = state.chats.find((c) => c.id === chatId);
    if (!chat) return;
    const prod = allProducts.find((p) => p.id === chat.productId);
    if (!prod) return;

    if (chat.kind === 'buying') {
      if (state.balance < chat.agreedPrice) {
        showToast('Недостаточно денег!');
        return;
      }
      if (state.inventory.length >= state.warehouseSlots) {
        showToast('Склад заполнен!');
        return;
      }
      playSfx('cash', state.settings.sounds);
      setState((prev) => {
        const next: GameState = {
          ...prev,
          balance: prev.balance - chat.agreedPrice,
          listings: prev.listings.filter((l) => l.id !== chat.listingId),
          inventory: [
            {
              uid: `inv_${Date.now()}`,
              productId: prod.id,
              boughtPrice: chat.agreedPrice,
              marketValue: Math.round(prod.basePrice * (prev.brandTrends[prod.brand] || 1)),
              condition: 'хорошее',
              addedDay: prev.day,
            },
            ...prev.inventory,
          ],
          collectedProductIds: Array.from(new Set([...prev.collectedProductIds, prod.id])),
          chats: prev.chats.map((c) =>
            c.id === chatId
              ? {
                  ...c,
                  status: 'сделка закрыта',
                  isSold: true,
                  messages: [
                    ...c.messages,
                    { id: `sys_${Date.now()}`, sender: 'system', text: `Сделка закрыта: ${formatMoney(chat.agreedPrice, prev.settings.currency)}`, time: formatTime(prev.minuteOfDay) },
                  ],
                }
              : c
          ),
          quests: prev.quests.map((q) => (q.id === 'q1' ? { ...q, progress: q.progress + 1 } : q)),
          stats: { ...prev.stats, buys: prev.stats.buys + 1 },
        };
        return gainXp(addJournal(next, { type: 'buy', title: `Сделка с ${chat.npcName}`, detail: prod.name, amount: -chat.agreedPrice }), 35);
      });
      showToast(`Сделка закрыта! ${prod.name} на складе.`);
    } else {
      if (state.settings.confirmBeforeSell && !window.confirm(`Точно продать ${prod.name} за ${formatMoney(chat.agreedPrice, state.settings.currency)}?`)) {
        return;
      }
      const myPhoneBonus = state.inventory.some((i) => i.isMyPhone) ? 1.03 : 1;
      const payout = Math.round(chat.agreedPrice * myPhoneBonus);
      playSfx('cash', state.settings.sounds);
      setState((prev) => {
        const next: GameState = {
          ...prev,
          balance: prev.balance + payout,
          reviews: prev.reviews + 1,
          inventory: prev.inventory.filter((i) => i.uid !== chat.itemUid),
          chats: prev.chats.map((c) =>
            c.id === chatId
              ? {
                  ...c,
                  status: 'сделка закрыта',
                  isSold: true,
                  messages: [
                    ...c.messages,
                    { id: `sys_${Date.now()}`, sender: 'system', text: `Продано за ${formatMoney(payout, prev.settings.currency)}`, time: formatTime(prev.minuteOfDay) },
                  ],
                }
              : c
          ),
          quests: prev.quests.map((q) => (q.id === 'q1' ? { ...q, progress: q.progress + 1 } : q)),
          stats: { ...prev.stats, sells: prev.stats.sells + 1 },
        };
        return gainXp(addJournal(next, { type: 'sell', title: `Продал ${prod.name}`, detail: `Покупатель: ${chat.npcName}`, amount: payout }), 45);
      });
      showToast(`Продано! +${formatMoney(payout, state.settings.currency)}`);
    }
  };

  const handleProposeSwap = (chatId: string, itemUid: string) => {
    const chat = state.chats.find((c) => c.id === chatId);
    const inv = state.inventory.find((i) => i.uid === itemUid);
    const targetProd = chat ? allProducts.find((p) => p.id === chat.productId) : null;
    const givenProd = inv ? allProducts.find((p) => p.id === inv.productId) : null;
    if (!chat || !inv || !targetProd || !givenProd) return;
    playSfx('cash', state.settings.sounds);
    setState((prev) => {
      const next: GameState = {
        ...prev,
        inventory: [
          {
            uid: `inv_sw_${Date.now()}`,
            productId: targetProd.id,
            boughtPrice: inv.boughtPrice,
            marketValue: targetProd.basePrice,
            condition: 'хорошее',
            addedDay: prev.day,
          },
          ...prev.inventory.filter((i) => i.uid !== itemUid),
        ],
        chats: prev.chats.map((c) =>
          c.id === chatId
            ? {
                ...c,
                status: 'обмен',
                isSwapped: true,
                isSold: true,
                messages: [
                  ...c.messages,
                  { id: `sw_${Date.now()}`, sender: 'system', text: `Обменялись: ${givenProd.name} ↔ ${targetProd.name}`, time: formatTime(prev.minuteOfDay) },
                ],
              }
            : c
        ),
        stats: { ...prev.stats, swaps: prev.stats.swaps + 1 },
      };
      return gainXp(addJournal(next, { type: 'swap', title: `Обмен с ${chat.npcName}`, detail: `${givenProd.name} → ${targetProd.name}` }), 40);
    });
    showToast(`Обмен успешен: получил ${targetProd.name}!`);
  };

  const handleListItem = (uid: string) => {
    const item = state.inventory.find((i) => i.uid === uid);
    const prod = item ? allProducts.find((p) => p.id === item.productId) : null;
    if (!item || !prod) return;
    const listPrice = Math.round((item.marketValue * 1.15) / 50) * 50;
    setState((prev) => {
      const buyerName = pickRandom(NPC_NAMES);
      const trait = pickRandom(TRAITS);
      const offer = Math.round((listPrice * (0.9 + Math.random() * 0.12)) / 50) * 50;
      const newChatId = `sell_${Date.now()}`;
      return {
        ...prev,
        inventory: prev.inventory.map((i) => (i.uid === uid ? { ...i, listed: true, listedPrice: listPrice } : i)),
        chats: [
          {
            id: newChatId,
            kind: 'selling',
            npcName: buyerName,
            trait,
            productId: prod.id,
            productName: prod.name,
            itemUid: uid,
            agreedPrice: offer,
            initialPrice: offer,
            status: 'новое',
            unread: 1,
            lastTime: formatTime(prev.minuteOfDay),
            mood: 75,
            messages: [
              { id: `sm_${Date.now()}`, sender: 'npc', text: `Привет! Увидел ${prod.name}. Заберу за ${formatMoney(offer, prev.settings.currency)}?`, time: formatTime(prev.minuteOfDay) },
            ],
          },
          ...prev.chats,
        ],
      };
    });
    playSfx('msg', state.settings.sounds);
    showToast(`Выставлен ${prod.name}! Покупатель уже написал в Чаты.`);
  };

  const handleRepair = (uid: string) => {
    const item = state.inventory.find((i) => i.uid === uid);
    if (!item || !item.defect) return;
    const discount = Math.max(0.55, 1 - (state.skills.repair - 1) * 0.1);
    const cost = Math.max(200, Math.round(item.marketValue * 0.1 * discount));
    if (state.balance < cost) {
      showToast('Не хватает денег на ремонт!');
      return;
    }
    playSfx('cash', state.settings.sounds);
    setState((prev) =>
      gainXp(
        addJournal(
          {
            ...prev,
            balance: prev.balance - cost,
            inventory: prev.inventory.map((i) =>
              i.uid === uid
                ? { ...i, defect: undefined, defectPenalty: 0, condition: 'хорошее', marketValue: Math.round(i.marketValue * 1.24) }
                : i
            ),
            quests: prev.quests.map((q) => (q.id === 'q3' ? { ...q, progress: q.progress + 1 } : q)),
            stats: { ...prev.stats, repairs: prev.stats.repairs + 1 },
          },
          { type: 'repair', title: 'Ремонт техники', detail: `Устранён дефект: ${item.defect}`, amount: -cost }
        ),
        25
      )
    );
    showToast('Дефект устранён! Цена товара выросла.');
  };

  const handleRedeemPromo = (raw: string) => {
    const h = hashCodeStr(raw);
    const found = PROMO_REWARDS.find((p) => p.hash === h);
    if (!found) {
      playSfx('error', state.settings.sounds);
      showToast('Такого промокода нет. Ищи подсказки в игре!');
      return;
    }
    if (state.redeemedPromoHashes.includes(h)) {
      showToast('Этот промокод уже активирован!');
      return;
    }
    playSfx('promo', state.settings.sounds);
    vibrate(40, state.settings.vibration);
    setState((prev) => {
      let next: GameState = {
        ...prev,
        balance: prev.balance + (found.money || 0),
        warehouseSlots: prev.warehouseSlots + (found.slots || 0),
        redeemedPromoHashes: [...prev.redeemedPromoHashes, h],
      };
      if (found.itemId) {
        const prod = allProducts.find((p) => p.id === found.itemId);
        if (prod) {
          next.inventory = [
            { uid: `promo_${Date.now()}`, productId: prod.id, boughtPrice: 0, marketValue: prod.basePrice, condition: 'идеал', addedDay: prev.day },
            ...next.inventory,
          ];
        }
      }
      if (next.redeemedPromoHashes.length >= 3) {
        next.rewards = next.rewards.map((r) => (r.id === 'r6' ? { ...r, unlocked: true } : r));
      }
      next = gainXp(next, found.xp || 50);
      return addJournal(next, {
        type: 'promo',
        title: `Промокод: ${found.title}`,
        detail: `Награда зачислена! Найдено ${next.redeemedPromoHashes.length} из 14`,
        amount: found.money,
      });
    });
    showToast(`Промокод сработал: ${found.title}!`);
  };

  const handleAddProductFromAi = (product: ProductDef, cat?: ProductCategory) => {
    setState((prev) => {
      const nextCats = cat && !prev.customCategories.some((c) => c.id === cat.id) ? [...prev.customCategories, cat] : prev.customCategories;
      const newListing: MarketListing = {
        id: `ai_lst_${Date.now()}`,
        productId: product.id,
        sellerName: pickRandom(NPC_NAMES),
        trait: pickRandom(TRAITS),
        price: Math.round((product.basePrice * 0.9) / 50) * 50,
        condition: 'идеал',
        city: prev.city,
        postedTime: formatTime(prev.minuteOfDay),
        description: `Свежий лот, сгенерирован ИИ: ${product.name}.`,
        isRecommended: true,
      };
      return gainXp(
        addJournal(
          {
            ...prev,
            customCategories: nextCats,
            customProducts: [product, ...prev.customProducts],
            listings: [newListing, ...prev.listings],
            quests: prev.quests.map((q) => (q.id === 'q2' ? { ...q, progress: q.progress + 1 } : q)),
            rewards: prev.rewards.map((r) => (r.id === 'r3' ? { ...r, unlocked: true } : r)),
            stats: { ...prev.stats, aiCreated: prev.stats.aiCreated + 1 },
          },
          { type: 'ai', title: `ИИ создал товар: ${product.name}`, detail: product.specs || 'С SVG-фото' }
        ),
        30
      );
    });
    showToast(`ИИ добавил товар: ${product.name}`);
  };

  const handleAddMod = (mod: InstalledMod) => {
    const next = [mod, ...mods];
    setMods(next);
    setState((prev) => ({
      ...prev,
      rewards: prev.rewards.map((r) => (r.id === 'r4' ? { ...r, unlocked: true } : r)),
      stats: { ...prev.stats, modsCreated: prev.stats.modsCreated + 1 },
    }));
    executeMods(next, state.safeMode);
  };

  const handleProcessIdea = (idea: UserIdea) => {
    if (idea.kind === 'mod') {
      const gen = generateModCodeFromPrompt(idea.text);
      handleAddMod({
        id: `idea_mod_${Date.now()}`,
        name: gen.name,
        version: '1.0.0',
        author: 'Local AI',
        description: gen.description,
        enabled: true,
        source: 'ai',
        code: gen.code,
        css: gen.css,
        addedAt: Date.now(),
      });
    } else if (idea.kind === 'category') {
      const cat = buildCategoryFromPrompt(idea.text);
      const built = buildProductFromPrompt(`${cat.name} Pro`);
      built.product.categoryId = cat.id;
      built.product.customSvg = generateProductSvg(built.product);
      handleAddProductFromAi(built.product, cat);
    } else {
      const built = buildProductFromPrompt(idea.text);
      handleAddProductFromAi(built.product, built.newCategory);
    }
    setState((prev) => ({
      ...prev,
      ideas: prev.ideas.map((x) => (x.id === idea.id ? { ...x, done: true } : x)),
    }));
  };

  const handlePermissionAllow = () => {
    if (!pendingPerm) return;
    setOpenListing(null);
    if (pendingPerm.targetType === 'tab') {
      setActiveTab(pendingPerm.targetId as TabId);
    } else if (pendingPerm.targetType === 'browser') {
      setAiBrowserOpen(true);
      setAiOpen(true);
    } else if (pendingPerm.targetType === 'app') {
      setActiveTab('apps');
      setActiveAppId(pendingPerm.targetId);
    }
    showToast(`Открыто с твоего разрешения: ${pendingPerm.actionLabel}`);
    setPendingPerm(null);
  };

  const goTab = (tab: TabId) => {
    setOpenListing(null);
    setChatToOpen(null);
    setActiveTab(tab);
  };

  const showListing = (listing: MarketListing) => {
    setOpenListing(listing);
    setState((p) => ({ ...p, recentViewed: [listing, ...p.recentViewed.filter((x) => x.id !== listing.id)].slice(0, 10) }));
  };

  const toggleFavorite = (listing: MarketListing) => {
    const has = state.favorites.some((x) => x.id === listing.id);
    if (!has && state.favorites.length >= 150) {
      showToast('В избранном максимум 150 объявлений');
      return;
    }
    setState((p) => ({
      ...p,
      favorites: has ? p.favorites.filter((x) => x.id !== listing.id) : [listing, ...p.favorites],
    }));
  };

  const openProduct = openListing ? allProducts.find((p) => p.id === openListing.productId) : null;

  const downloadModel = async (id: string) => {
    const model = LOCAL_AI_MODELS.find((m) => m.id === id);
    if (!model || llmProgress !== null) return;
    setLlmError('');
    setLlmProgress(0);
    try {
      await loadLocalModel(model, setLlmProgress);
      setState((p) => ({ ...p, downloadedLocalModelIds: Array.from(new Set([...p.downloadedLocalModelIds, id])) }));
      setToast('Нейросеть скачана и запущена!');
    } catch (err: any) {
      console.warn(err);
      setLlmError('Нейросеть не скачалась. Проверь интернет и свободное место.');
    }
    setLlmProgress(null);
  };

  const unreadChats = state.chats.reduce((s, c) => s + c.unread, 0);
  const selectedAiModel = LOCAL_AI_MODELS.find((m) => m.id === state.selectedLocalModelId) || LOCAL_AI_MODELS[0];

  return (
    <div className="app-shell">
      {/* Top toast banner */}
      {toast && (
        <div className="toast-banner">
          <span>{toast}</span>
          <button onClick={() => setToast(null)}><X size={15} /></button>
        </div>
      )}

      {/* Safe Mode indicator */}
      {state.safeMode && (
        <div className="safe-banner">
          <span>Безопасный режим: моды отключены</span>
          <button
            className="btn-surface"
            style={{ padding: '4px 8px', fontSize: 11 }}
            onClick={() => {
              setState((p) => ({ ...p, safeMode: false }));
              executeMods(mods, false);
            }}
          >
            Включить моды
          </button>
        </div>
      )}

      {llmProgress !== null && (
        <div className="llm-banner">Скачиваю нейросеть: {llmProgress}%. Не закрывай игру.</div>
      )}
      {llmError && (
        <div className="llm-banner error">
          <span>{llmError}</span>
          <button onClick={() => setLlmError('')} aria-label="Закрыть"><X size={15} /></button>
        </div>
      )}

      <Header
        onBack={['warehouse', 'journal', 'apps', 'settings'].includes(activeTab) ? () => goTab('profile') : undefined}
        city={state.city}
        onCityClick={() => {
          const idx = CITIES.indexOf(state.city);
          const nextCity = CITIES[(idx + 1) % CITIES.length];
          setState((p) => ({ ...p, city: nextCity }));
          showToast(`Город изменён: ${nextCity}`);
        }}
        day={state.day}
        balance={state.balance}
        currency={state.settings.currency}
        minuteOfDay={state.minuteOfDay}
        onRefresh={refreshMarket}
        onBalanceClick={() => {
          goTab('apps');
          setActiveAppId('finance');
        }}
      />

      <main className={`main-content ${threadOpen ? 'thread' : ''}`}>
        {openListing && openProduct && (
          <ListingDetail
            listing={openListing}
            product={openProduct}
            currency={state.settings.currency}
            active={state.listings.some((l) => l.id === openListing.id)}
            favorite={state.favorites.some((l) => l.id === openListing.id)}
            onBack={() => setOpenListing(null)}
            onToggleFavorite={() => toggleFavorite(openListing)}
            onBuy={() => handleBuyInstant(openListing)}
            onWrite={() => {
              handleWriteSeller(openListing);
              setOpenListing(null);
            }}
          />
        )}

        {!openListing && activeTab === 'search' && (
          <SearchView
            listings={state.listings}
            allProducts={allProducts}
            allCategories={allCategories}
            searchQuery={searchQuery}
            currency={state.settings.currency}
            favorites={state.favorites}
            recentViewed={state.recentViewed}
            recentSearches={state.recentSearches}
            onSearchChange={setSearchQuery}
            onRememberSearch={(q) => setState((p) => ({ ...p, recentSearches: [q, ...p.recentSearches.filter((x) => x !== q)].slice(0, 10) }))}
            onForgetSearch={(q) => setState((p) => ({ ...p, recentSearches: p.recentSearches.filter((x) => x !== q) }))}
            onSaveSearch={(q) => {
              setState((p) => ({ ...p, savedSearches: [q, ...p.savedSearches.filter((x) => x !== q)] }));
              showToast('Поиск сохранён в Избранном');
            }}
            onOpenListing={showListing}
            onToggleFavorite={toggleFavorite}
            onOpenChats={() => goTab('chats')}
            onOpenAi={() => setAiOpen(true)}
          />
        )}

        {!openListing && activeTab === 'favorites' && (
          <FavoritesView
            favorites={state.favorites}
            listings={state.listings}
            allProducts={allProducts}
            currency={state.settings.currency}
            savedSearches={state.savedSearches}
            onOpenListing={showListing}
            onToggleFavorite={toggleFavorite}
            onRunSearch={(q) => { setSearchQuery(q); goTab('search'); }}
            onDeleteSearch={(q) => setState((p) => ({ ...p, savedSearches: p.savedSearches.filter((x) => x !== q) }))}
          />
        )}

        {activeTab === 'chats' && (
          <ChatsView
            chats={state.chats}
            allProducts={allProducts}
            inventory={state.inventory}
            currency={state.settings.currency}
            quickReplies={state.settings.quickReplies}
            onOpenChat={(id) =>
              setState((p) => ({ ...p, chats: p.chats.map((c) => (c.id === id ? { ...c, unread: 0 } : c)) }))
            }
            initialChatId={chatToOpen}
            onThreadChange={setThreadOpen}
            onSendMessage={handleSendMessage}
            onCompleteDeal={handleCompleteDeal}
            onProposeSwap={handleProposeSwap}
            onToast={showToast}
          />
        )}

        {activeTab === 'warehouse' && (
          <WarehouseView
            inventory={state.inventory}
            warehouseSlots={state.warehouseSlots}
            allProducts={allProducts}
            currency={state.settings.currency}
            onListForSale={handleListItem}
            onRepair={handleRepair}
            onSetMyPhone={(uid) => {
              setState((p) => ({
                ...p,
                inventory: p.inventory.map((i) => ({ ...i, isMyPhone: i.uid === uid })),
              }));
              showToast('Обновлён «Мой телефон» (+3% к продажам)!');
            }}
          />
        )}

        {activeTab === 'listings' && (
          <ListingsView
            inventory={state.inventory}
            allProducts={allProducts}
            buyoutEnabled={state.buyoutEnabled}
            buyoutCount={state.chats.filter((c) => c.kind === 'buyout' && !c.isSold).length || 1}
            currency={state.settings.currency}
            onToggleBuyout={() => setState((p) => ({ ...p, buyoutEnabled: !p.buyoutEnabled }))}
            onListItem={handleListItem}
            onRemoveListing={(uid) =>
              setState((p) => ({
                ...p,
                inventory: p.inventory.map((i) => (i.uid === uid ? { ...i, listed: false, listedPrice: undefined } : i)),
              }))
            }
          />
        )}

        {activeTab === 'journal' && (
          <JournalView entries={state.journal} currency={state.settings.currency} />
        )}

        {activeTab === 'apps' && (
          <AppsView
            state={state}
            allProducts={allProducts}
            mods={mods}
            modLogs={modLogs}
            customModApps={customModApps}
            activeAppId={activeAppId}
            onSelectApp={setActiveAppId}
            onMutate={(fn) => setState((prev) => fn(prev))}
            onClaimGift={() => {
              const amount = 600 + state.day * 150;
              playSfx('promo', state.settings.sounds);
              setState((p) =>
                gainXp(
                  addJournal({ ...p, balance: p.balance + amount, dailyGiftClaimedDay: p.day }, { type: 'app', title: 'Подарок дня', detail: `День #${p.day}`, amount }),
                  20
                )
              );
              showToast(`Получен подарок: +${formatMoney(amount, state.settings.currency)}`);
            }}
            onOpenParcel={(cost) => {
              if (state.balance < cost) { showToast('Недостаточно денег!'); return; }
              if (state.inventory.length >= state.warehouseSlots) { showToast('Склад полон!'); return; }
              const pool = allProducts.filter((p) => p.basePrice <= cost * 2.2);
              const prod = pickRandom(pool.length ? pool : allProducts);
              playSfx('promo', state.settings.sounds);
              setState((p) =>
                addJournal(
                  {
                    ...p,
                    balance: p.balance - cost,
                    inventory: [{ uid: `parc_${Date.now()}`, productId: prod.id, boughtPrice: cost, marketValue: prod.basePrice, condition: 'хорошее', addedDay: p.day }, ...p.inventory],
                    collectedProductIds: Array.from(new Set([...p.collectedProductIds, prod.id])),
                  },
                  { type: 'app', title: `Посылка: выпал ${prod.name}`, detail: `Стоимость коробки: ${cost}`, amount: -cost }
                )
              );
              showToast(`Из посылки выпал: ${prod.name}!`);
            }}
            onCasinoSpin={(bet) => {
              if (state.balance < bet) {
                showToast('Недостаточно денег для ставки!');
                return { win: 0, symbols: '❌ ❌ ❌' };
              }
              const icons = ['📱', '📺', '💻', '💎', '🎮'];
              const a = pickRandom(icons), b = pickRandom(icons), c = pickRandom(icons);
              const win = a === b && b === c ? bet * 5 : a === b || b === c || a === c ? Math.round(bet * 1.8) : 0;
              playSfx(win > 0 ? 'promo' : 'error', state.settings.sounds);
              setState((p) => ({ ...p, balance: p.balance - bet + win }));
              return { win, symbols: `${a} ${b} ${c}` };
            }}
            onRepairAll={() => {
              const broken = state.inventory.filter((i) => i.defect);
              if (!broken.length) { showToast('Всё на складе уже исправно!'); return; }
              const total = broken.length * 400;
              if (state.balance < total) { showToast(`Нужно ${formatMoney(total, state.settings.currency)}`); return; }
              playSfx('cash', state.settings.sounds);
              setState((p) => ({
                ...p,
                balance: p.balance - total,
                inventory: p.inventory.map((i) =>
                  i.defect ? { ...i, defect: undefined, condition: 'хорошее', marketValue: Math.round(i.marketValue * 1.2) } : i
                ),
              }));
              showToast(`Отремонтировано устройств: ${broken.length}!`);
            }}
            onPawnItem={(uid) => {
              const item = state.inventory.find((i) => i.uid === uid);
              if (!item) return;
              const offer = Math.round(item.marketValue * 0.7);
              playSfx('cash', state.settings.sounds);
              setState((p) => ({
                ...p,
                balance: p.balance + offer,
                inventory: p.inventory.filter((i) => i.uid !== uid),
              }));
              showToast(`Сдано в ломбард: +${formatMoney(offer, state.settings.currency)}`);
            }}
            onBuyBlackMarket={(productId, price) => {
              if (state.balance < price) { showToast('Недостаточно денег!'); return; }
              if (state.inventory.length >= state.warehouseSlots) { showToast('Склад полон!'); return; }
              const prod = allProducts.find((p) => p.id === productId);
              if (!prod) return;
              const def = Math.random() < 0.55 ? pickRandom(DEFECTS) : undefined;
              playSfx('cash', state.settings.sounds);
              setState((p) => ({
                ...p,
                balance: p.balance - price,
                inventory: [{ uid: `bm_${Date.now()}`, productId, boughtPrice: price, marketValue: prod.basePrice, defect: def?.name, condition: def ? 'под ремонт' : 'хорошее', addedDay: p.day }, ...p.inventory],
              }));
              showToast(`Куплено: ${prod.name}${def ? ` (${def.name})` : ''}`);
            }}
            onClaimQuest={(qid) => {
              const q = state.quests.find((x) => x.id === qid);
              if (!q || q.claimed || q.progress < q.goal) return;
              playSfx('promo', state.settings.sounds);
              setState((p) => ({
                ...p,
                balance: p.balance + q.reward,
                quests: p.quests.map((x) => (x.id === qid ? { ...x, claimed: true } : x)),
              }));
              showToast(`Награда за задание: +${formatMoney(q.reward, state.settings.currency)}`);
            }}
            onAddMod={handleAddMod}
            onToggleMod={(id) => {
              const next = mods.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m));
              setMods(next);
              executeMods(next, state.safeMode);
            }}
            onDeleteMod={(id) => {
              const next = mods.filter((m) => m.id !== id);
              setMods(next);
              executeMods(next, state.safeMode);
              showToast('Мод удалён');
            }}
            onRunMods={() => {
              executeMods(mods, false);
              setState((p) => ({ ...p, safeMode: false }));
              showToast('Моды перезапущены!');
            }}
            onToggleSafeMode={(safe) => {
              setState((p) => ({ ...p, safeMode: safe }));
              executeMods(mods, safe);
            }}
            onRefreshLogs={() => setModLogs(loadModLogs())}
            onToast={showToast}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            state={state}
            allProducts={allProducts}
            onBuyPromo={(lvl, cost) => {
              if (state.balance < cost) { showToast('Недостаточно денег!'); return; }
              playSfx('cash', state.settings.sounds);
              setState((p) => ({ ...p, balance: p.balance - cost, promotionLevel: lvl, promotionDaysLeft: 5 }));
              showToast('Продвижение активировано на 5 дней!');
            }}
            onOpenWarehouse={() => goTab('warehouse')}
            onOpenTab={goTab}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            state={state}
            onUpdateSettings={(patch) => setState((p) => ({ ...p, settings: { ...p.settings, ...patch } }))}
            onUpdateApiAi={(patch) => setState((p) => ({ ...p, apiAi: { ...p.apiAi, ...patch } }))}
            onRedeemPromo={handleRedeemPromo}
            onSaveName={(name) => { setState((p) => ({ ...p, playerName: name })); showToast(`Имя сохранено: ${name}`); }}
            onSelectLocalModel={(id) => setState((p) => ({ ...p, selectedLocalModelId: id }))}
            onDownloadLocalModel={downloadModel}
            onSelectVoiceModel={(id) => setState((p) => ({ ...p, selectedVoiceModelId: id }))}
            onDownloadVoiceModel={(id) => {
              setState((p) => ({
                ...p,
                downloadedVoiceModelIds: Array.from(new Set([...p.downloadedVoiceModelIds, id])),
              }));
              showToast('Пакет распознавания голоса активирован!');
            }}
            onAddIdea={(text, kind) => {
              setState((p) => ({
                ...p,
                ideas: [{ id: `idea_${Date.now()}`, text, kind, done: false, createdAt: Date.now() }, ...p.ideas],
              }));
              showToast('Идея добавлена в очередь для ИИ!');
            }}
            onProcessIdeaWithAi={handleProcessIdea}
            onDeleteIdea={(id) => setState((p) => ({ ...p, ideas: p.ideas.filter((x) => x.id !== id) }))}
            onOpenAi={() => setAiOpen(true)}
            onOpenMods={() => { setActiveTab('apps'); setActiveAppId('mods'); }}
            onExportSave={() => {
              const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
              navigator.clipboard?.writeText(encoded).catch(() => {});
              showToast('Код сохранения скопирован в буфер!');
            }}
            onImportSave={(raw) => {
              try {
                const decoded = JSON.parse(decodeURIComponent(escape(atob(raw.trim()))));
                setState(normalizeState(decoded));
                showToast('Сохранение восстановлено!');
              } catch {
                showToast('Неверный код сохранения');
              }
            }}
            onResetGame={() => {
              if (!window.confirm('Начать игру заново? Весь прогресс сбросится.')) return;
              clearMedia();
              setState(createInitialState());
              showToast('Игра сброшена!');
            }}
            onToast={showToast}
          />
        )}
      </main>

      {/* Dedicated Floating AI Button */}
      {!threadOpen && !openListing && <button
        className="ai-fab"
        onClick={() => setAiOpen(true)}
        aria-label="Открыть ИИ помощника"
        title="ИИ Помощник (создание товаров, модов, браузер)"
      >
        <Sparkles size={23} />
        <span className="ai-fab-label">ИИ</span>
      </button>}

      <BottomNav activeTab={activeTab} onSelect={goTab} unreadChats={unreadChats} />

      {/* First-launch Download Consent Modal */}
      {!state.downloadPromptAnswered && (
        <DownloadModal
          selectedAiId={state.selectedLocalModelId}
          selectedVoiceId={state.selectedVoiceModelId}
          onSelectAi={(id) => setState((p) => ({ ...p, selectedLocalModelId: id }))}
          onSelectVoice={(id) => setState((p) => ({ ...p, selectedVoiceModelId: id }))}
          onDownload={(includeAi) => {
            setState((p) => ({ ...p, downloadPromptAnswered: true, downloadPromptDeclined: false }));
            if (includeAi) downloadModel(state.selectedLocalModelId);
          }}
          onDecline={() => {
            setState((p) => ({ ...p, downloadPromptAnswered: true, downloadPromptDeclined: true }));
            showToast('Загрузка пропущена: офлайн-ИИ и голос ограничены.');
          }}
        />
      )}

      {/* AI Assistant Drawer with 3-dots Browser */}
      <AiAssistant
        open={aiOpen}
        onClose={() => { setAiOpen(false); setAiBrowserOpen(false); }}
        initialBrowserOpen={aiBrowserOpen}
        apiAi={state.apiAi}
        selectedModelName={selectedAiModel.name}
        selectedModelId={selectedAiModel.id}
        hasLocalModel={state.downloadedLocalModelIds.includes(selectedAiModel.id)}
        hasVoiceModel={state.downloadedVoiceModelIds.length > 0}
        onAddProduct={handleAddProductFromAi}
        onAddCategory={(cat) => {
          setState((p) => ({
            ...p,
            customCategories: [...p.customCategories.filter((c) => c.id !== cat.id), cat],
          }));
          showToast(`Новая категория: ${cat.name}`);
        }}
        onCreateMod={(m) =>
          handleAddMod({
            ...m,
            id: `ai_mod_${Date.now()}`,
            addedAt: Date.now(),
          })
        }
        onRequestPermission={(req) => setPendingPerm(req)}
        onToast={showToast}
      />

      {/* Explicit user permission dialog for AI screen navigation */}
      {pendingPerm && (
        <PermissionModal
          request={pendingPerm}
          onAllow={handlePermissionAllow}
          onDeny={() => {
            showToast('Отменено: ИИ не открыл раздел.');
            setPendingPerm(null);
          }}
        />
      )}

      {/* Mod Crash Recovery & Safe Mode Overlay */}
      {crashInfo && (
        <CrashOverlay
          crashInfo={crashInfo}
          logs={modLogs}
          onStartSafeMode={() => {
            clearCrashFlag();
            setCrashInfo(null);
            setState((p) => ({ ...p, safeMode: true }));
            executeMods(mods, true);
            showToast('Запущено без модов (Безопасный режим)');
          }}
          onDisableAndReload={() => {
            clearCrashFlag();
            const next = mods.map((m) => (m.id === crashInfo.modId ? { ...m, enabled: false, lastError: crashInfo.message } : m));
            setMods(next);
            setCrashInfo(null);
            executeMods(next, false);
            showToast(`Отключён сбойный мод «${crashInfo.modName}»`);
          }}
          onDismiss={() => {
            clearCrashFlag();
            setCrashInfo(null);
          }}
        />
      )}
    </div>
  );
};

export default App;
