export const ANIMALS = [
  {
    name: 'Кошка', type: 'Домашнее',
    stages: [
      { min: 0,  evo: '🥚', label: 'ЯЙЦО' },
      { min: 5,  evo: '🐱', label: 'КОТЁНОК' },
      { min: 20, evo: '😸', label: 'КОТ' },
      { min: 50, evo: '🦁', label: 'ЛЕВ' },
    ]
  },
  {
    name: 'Собака', type: 'Домашнее',
    stages: [
      { min: 0,  evo: '🥚', label: 'ЯЙЦО' },
      { min: 5,  evo: '🐶', label: 'ЩЕНОК' },
      { min: 20, evo: '🐕', label: 'СОБАКА' },
      { min: 50, evo: '🐺', label: 'ВОЛК' },
    ]
  },
  {
    name: 'Кролик', type: 'Пушистое',
    stages: [
      { min: 0,  evo: '🥚', label: 'ЯЙЦО' },
      { min: 5,  evo: '🐰', label: 'КРОЛЬЧОНОК' },
      { min: 20, evo: '🐇', label: 'КРОЛИК' },
      { min: 50, evo: '🦊', label: 'МАСТЕР' },
    ]
  },
  {
    name: 'Хомяк', type: 'Грызун',
    stages: [
      { min: 0,  evo: '🥚', label: 'ЯЙЦО' },
      { min: 5,  evo: '🐹', label: 'ХОМЯЧОК' },
      { min: 20, evo: '🐭', label: 'ХОМЯК' },
      { min: 50, evo: '🐾', label: 'ЛЕГЕНДА' },
    ]
  },
];

export const SHOP_ITEMS = [
  { id: 'food_boost', ico: '🍗', name: 'ДЕЛИКАТЕС',  price: 30, desc: '+40 голод', type: 'consumable' },
  { id: 'toy',        ico: '🪀', name: 'ИГРУШКА',    price: 50, desc: '+30 радость', type: 'consumable' },
  { id: 'vitamin',    ico: '💉', name: 'ВИТАМИН',    price: 40, desc: '+30 здоровье', type: 'consumable' },
  { id: 'shampoo',    ico: '🧴', name: 'ШАМПУНЬ',    price: 25, desc: '+50 чистота', type: 'consumable' },
  { id: 'medal',      ico: '🏅', name: 'МЕДАЛЬ',     price: 100, desc: 'Трофей', type: 'trophy' },
  { id: 'crown',      ico: '👑', name: 'КОРОНА',     price: 200, desc: 'Элита', type: 'trophy' },
];

export const SKINS = [
  { id: 'sk_cap',     ico: '🧢', name: 'КЕПКА',    price: 40 },
  { id: 'sk_cowboy',  ico: '🤠', name: 'КОВБОЙ',   price: 60 },
  { id: 'sk_crown',   ico: '👑', name: 'КОРОНА',   price: 120 },
  { id: 'sk_witch',   ico: '🧙', name: 'ВЕДЬМА',   price: 80 },
  { id: 'sk_santa',   ico: '🎅', name: 'САНТА',    price: 90 },
  { id: 'sk_ninja',   ico: '🥷', name: 'НИНДЗЯ',   price: 100 },
  { id: 'sk_robot',   ico: '🤖', name: 'РОБОТ',    price: 150 },
  { id: 'sk_alien',   ico: '👽', name: 'ПРИШЕЛЕЦ', price: 130 },
  { id: 'sk_glasses', ico: '🕶️', name: 'ОЧКИ',     price: 35 },
  { id: 'sk_rainbow', ico: '🌈', name: 'РАДУГА',   price: 70 },
];

export const LOOTBOXES = [
  { id: 'lb_common', ico: '📦', name: 'ОБЫЧНЫЙ',   rarity: 'common', price: 20,  pool: ['sk_cap','sk_glasses','sk_rainbow'] },
  { id: 'lb_rare',   ico: '💎', name: 'РЕДКИЙ',    rarity: 'rare',   price: 50,  pool: ['sk_cowboy','sk_witch','sk_santa','sk_cap','sk_glasses'] },
  { id: 'lb_epic',   ico: '🔮', name: 'ЭПИЧЕСКИЙ', rarity: 'epic',   price: 90,  pool: ['sk_ninja','sk_alien','sk_robot','sk_cowboy','sk_witch'] },
  { id: 'lb_legend', ico: '⭐', name: 'ЛЕГЕНД.',   rarity: 'legend', price: 150, pool: ['sk_crown','sk_robot','sk_alien','sk_ninja','sk_santa'] },
];

export const PERSONALITIES = [
  { id: 0, name: 'Весёлый',    icon: '☀️', color: 'var(--yellow)',
    moodBonus: { play: 8, feed: 2, walk: 4, pat: 2 }, idleFavour: 'dance',
    phrases: ['Давай играть!','Хочу бегать!','Весело же!','Ура, монетка!'] },
  { id: 1, name: 'Спокойный',  icon: '🌊', color: 'var(--blue)',
    moodBonus: { sleep: 10, bath: 8, feed: 5, pat: 1 }, idleFavour: 'sit',
    phrases: ['Всё хорошо...','Тихо и уютно','Немного устал','Умиротворение'] },
  { id: 2, name: 'Ласковый',   icon: '🌸', color: 'var(--pink)',
    moodBonus: { pat: 6, heal: 8, feed: 6 }, idleFavour: 'sneeze',
    phrases: ['Обними меня!','Ты лучший!','Люблю тебя~','Не уходи!'] },
  { id: 3, name: 'Энергичный', icon: '⚡', color: 'var(--green)',
    moodBonus: { walk: 12, play: 10, feed: 3, pat: 2 }, idleFavour: 'flip',
    phrases: ['ПОЕХАЛИ!!','Быстрее!','Ещё раз!','Я полон сил!'] },
];

export const ACHIEV_LIST = [
  { id: 'first_feed',  ico: '🍖', name: 'Первый обед',     desc: 'Покорми питомца впервые' },
  { id: 'rich',        ico: '💰', name: 'Богатей',          desc: 'Накопи 200 монет' },
  { id: 'healthy',     ico: '💪', name: 'Здоровяк',         desc: 'Здоровье 100' },
  { id: 'evolved',     ico: '✨', name: 'Первая эволюция',  desc: 'Вырасти до второй стадии' },
  { id: 'max_evolved', ico: '🦁', name: 'Легенда',          desc: 'Достичь максимальной стадии' },
  { id: 'level10',     ico: '🏆', name: 'Ветеран',          desc: 'Достичь 10 уровня' },
  { id: 'skinned',     ico: '🎩', name: 'Модник',           desc: 'Надень скин' },
  { id: 'survivor',    ico: '⚔️', name: 'Выживший',         desc: 'Пережить 3 опасности' },
];

export const DANGERS = [
  {
    id: 'poison', icon: '☠️', title: 'ПИТОМЕЦ ОТРАВЛЕН!',
    desc: 'Кто-то подбросил ядовитую еду! Срочно дай антидот!',
    timeLimit: 15,
    effect: (pet) => ({ ...pet, health: Math.max(0, pet.health - 40), sick: true, sickTurns: 5 }),
    penalty: (pet) => ({ ...pet, health: Math.max(0, pet.health - 55) }),
    actions: [{ label: '💊 АНТИДОТ', cost: 20, key: 'antidote',
      resolve: (pet) => ({ ...pet, sick: false, health: Math.min(100, pet.health + 20), sickTurns: 0 }) }]
  },
  {
    id: 'thief', icon: '🦹', title: 'ВОР КРАДЁТ МОНЕТЫ!',
    desc: 'Вор залез в копилку! Прогони его или потеряешь монеты!',
    timeLimit: 12,
    effect: (pet) => pet,
    penalty: (pet) => ({ ...pet, coins: Math.max(0, pet.coins - Math.floor(pet.coins * 0.5)) }),
    actions: [{ label: '🪃 ПРОГНАТЬ', cost: 0, key: 'chase',
      resolve: (pet) => ({ ...pet, coins: pet.coins + 15, happy: Math.min(100, pet.happy + 10) }) }]
  },
  {
    id: 'storm', icon: '⛈️', title: 'НАДВИГАЕТСЯ ГРОЗА!',
    desc: 'Страшная буря! Питомец в панике — успокой его или он заболеет!',
    timeLimit: 18,
    effect: (pet) => ({ ...pet, happy: Math.max(0, pet.happy - 30), energy: Math.max(0, pet.energy - 20) }),
    penalty: (pet) => ({ ...pet, sick: true, sickTurns: 3, health: Math.max(0, pet.health - 25) }),
    actions: [
      { label: '🤗 ОБНЯТЬ', cost: 0, key: 'hug',
        resolve: (pet) => ({ ...pet, happy: Math.min(100, pet.happy + 35), energy: Math.min(100, pet.energy + 10) }) },
      { label: '🍫 ШОКОЛАД', cost: 15, key: 'chocolate',
        resolve: (pet) => ({ ...pet, happy: Math.min(100, pet.happy + 50), hunger: Math.min(100, pet.hunger + 10) }) }
    ]
  },
  {
    id: 'fire', icon: '🔥', title: 'ПОЖАР!',
    desc: 'Загорелся угол комнаты! Туши огонь — иначе питомец получит ожоги!',
    timeLimit: 10,
    effect: (pet) => ({ ...pet, health: Math.max(0, pet.health - 20), clean: Math.max(0, pet.clean - 30) }),
    penalty: (pet) => ({ ...pet, health: Math.max(0, pet.health - 45), clean: 0 }),
    actions: [{ label: '🪣 ТУШИТЬ', cost: 0, key: 'extinguish',
      resolve: (pet) => ({ ...pet, health: Math.min(100, pet.health + 15) }) }]
  },
  {
    id: 'alien', icon: '👾', title: 'НЛО ПОХИЩАЕТ ПИТОМЦА!',
    desc: 'Инопланетяне пытаются похитить твоего питомца! Скорей!',
    timeLimit: 14,
    effect: (pet) => ({ ...pet, happy: Math.max(0, pet.happy - 25) }),
    penalty: (pet) => ({ ...pet, coins: Math.max(0, pet.coins - 30), happy: Math.max(0, pet.happy - 40) }),
    actions: [{ label: '📡 ОТОГНАТЬ', cost: 10, key: 'signal',
      resolve: (pet) => ({ ...pet, happy: Math.min(100, pet.happy + 40), coins: pet.coins + 20 }) }]
  },
  {
    id: 'plague', icon: '🦠', title: 'ЭПИДЕМИЯ!',
    desc: 'В округе эпидемия! Сделай питомцу прививку пока не поздно!',
    timeLimit: 20,
    effect: (pet) => pet,
    penalty: (pet) => ({ ...pet, sick: true, sickTurns: 6, health: Math.max(0, pet.health - 30), clean: Math.max(0, pet.clean - 20) }),
    actions: [{ label: '💉 ПРИВИВКА', cost: 25, key: 'vaccine',
      resolve: (pet) => ({ ...pet, health: Math.min(100, pet.health + 25), sick: false }) }]
  },
];

export const IDLE_ACTIONS = [
  { text: 'играет с мячом',    bubble: '⚽', sound: 'play', weight: 3 },
  { text: 'прыгает',           bubble: '✨', sound: 'pat',  weight: 3 },
  { text: 'чешет ухо',         bubble: '🐾', sound: null,   weight: 4 },
  { text: 'смотрит в окно',    bubble: '🌙', sound: null,   weight: 3 },
  { text: 'нашёл монетку!',    bubble: '🪙', sound: 'coin', coins: 2, weight: 2 },
  { text: 'зевает',            bubble: '😪', sound: 'sleep',weight: 3 },
  { text: 'танцует',           bubble: '🎵', sound: 'play', weight: 2 },
  { text: 'нюхает цветок',     bubble: '🌸', sound: null,   weight: 2 },
  { text: 'копает ямку',       bubble: '⛏️', sound: null,   weight: 2 },
  { text: 'нашёл угощение!',   bubble: '🍬', sound: 'feed', hunger: 5, weight: 2 },
  { text: 'сделал сальто',     bubble: '🤸', sound: 'play', weight: 1 },
  { text: 'мечтает',           bubble: '💭', sound: null,   weight: 2 },
];

export const DIARY_EVENTS = {
  day1:   (nm, p) => `Сегодня я появился на свет! Меня назвали ${nm}. Я ${p.icon} ${p.name} питомец. Мир такой большой...`,
  evo2:   (nm, s) => `Я вырос! Теперь я ${s.evo} ${s.label}. Чувствую себя сильнее!`,
  evo3:   (nm, s) => `Невероятно! Я снова эволюционировал — ${s.evo} ${s.label}. Я становлюсь настоящей легендой!`,
  evo4:   (nm, s) => `Финальная форма достигнута! Я — ${s.evo} ${s.label}. Больше некуда расти... но я счастлив!`,
  sick:   (nm)    => `Плохой день. Я заболел и чувствую себя ужасно. Надеюсь, хозяин меня вылечит...`,
  healed: (nm)    => `Я снова здоров! Хозяин позаботился обо мне. Люблю его!`,
  danger: (nm, d) => `Сегодня произошло кое-что страшное: ${d}. Хозяин спас меня. Я так благодарен!`,
  rich:   (nm)    => `У нас теперь много монет! Богатая жизнь — это хорошо.`,
  level5: (nm)    => `Я достиг 5 уровня! Хозяин хорошо за мной ухаживает.`,
};
