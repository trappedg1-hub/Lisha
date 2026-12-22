export type Lang = 'en' | 'ru';

const STRINGS: Record<Lang, Record<string, string>> = {
  en: {
    ageTitle: 'LIVE BLUSH — 18+',
    ageText: 'This game contains fictional adult characters (all 23+). Ecchi / fan-service only, non-explicit. By continuing you confirm you are 18 or older.',
    ageConfirm: 'I am 18+ — Enter',
    coins: 'Coins',
    subs: 'Subs',
    viewers: 'Viewers',
    hype: 'Hype',
    tapHint: 'Tap Streamer-01 to stream!',
    stream: 'Stream',
    upgrades: 'Upgrades',
    wardrobe: 'Wardrobe',
    story: 'Story',
    gallery: 'Gallery',
    shop: 'Shop',
    comingSoon: 'Coming in a later phase. P0 shell only.',
    placeholder: 'Placeholder silhouette — canon art arrives in P1.',
    language: 'RU / EN',
  },
  ru: {
    ageTitle: 'LIVE BLUSH — 18+',
    ageText: 'В игре вымышленные взрослые персонажи (все 23+). Только эччи / фансервис, без откровенных сцен. Продолжая, вы подтверждаете, что вам есть 18 лет.',
    ageConfirm: 'Мне есть 18 — Войти',
    coins: 'Монеты',
    subs: 'Сабы',
    viewers: 'Зрители',
    hype: 'Хайп',
    tapHint: 'Тапай по Стример-01, чтобы стримить!',
    stream: 'Стрим',
    upgrades: 'Улучшения',
    wardrobe: 'Гардероб',
    story: 'История',
    gallery: 'Галерея',
    shop: 'Магазин',
    comingSoon: 'Появится в следующих фазах. Сейчас только каркас P0.',
    placeholder: 'Силуэт-заглушка — канон-арт придёт в P1.',
    language: 'RU / EN',
  },
};

export function t(lang: Lang, key: string): string {
  return STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
}
