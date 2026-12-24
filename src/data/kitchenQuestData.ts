export type KitchenPowderKey = 'soda' | 'citric' | 'starch' | 'salt' | 'chalk';
export type KitchenReagentKey = 'water' | 'iodine' | 'vinegar' | 'cabbage' | 'sodaSolution';
export type KitchenDifficulty = 'standard' | 'advanced';

export interface KitchenReactionResult {
  type: 'dissolve' | 'suspension' | 'iodine-positive' | 'iodine-negative' | 'gas' | 'indicator' | 'none';
  liquidColor: string;
  powderState: 'dissolved' | 'cloudy' | 'settled' | 'dark-blue' | 'wet';
  indicatorBand?: 'acid' | 'neutral' | 'weak-base';
  tone: 'neutral' | 'blue-black' | 'crimson' | 'turquoise' | 'gas' | 'cloudy' | 'amber';
  shortText: string;
  desc: string;
}

export interface KitchenPowderSpec {
  id: KitchenPowderKey;
  name: string;
  formula: string;
  reportLabel: string;
  microTexture: string;
  everydayUse: string;
  equationNote: string;
  reactions: Record<KitchenReagentKey, KitchenReactionResult>;
}

export const KITCHEN_REAGENTS: Array<{
  key: KitchenReagentKey;
  label: string;
  formula: string;
  subtitle: string;
}> = [
  { key: 'water', label: 'Тепла вода', formula: 'H₂O', subtitle: 'Перевірка розчинності' },
  { key: 'iodine', label: 'Розчин йоду', formula: 'I₂ (спирт.)', subtitle: 'Якісна проба на крохмаль' },
  { key: 'vinegar', label: 'Столовий оцет 9%', formula: 'CH₃COOH', subtitle: 'Виявлення карбонатів (газ)' },
  { key: 'cabbage', label: 'Відвар червоної капусти', formula: 'Антоціани (pH)', subtitle: 'Природний pH-індикатор' },
  { key: 'sodaSolution', label: 'Розчин харчової соди', formula: 'NaHCO₃(р-н)', subtitle: 'Виявлення кислот (газ)' },
];

export const KITCHEN_REAGENT_LABELS: Record<KitchenReagentKey, string> = {
  water: 'тепла вода (H₂O)',
  iodine: 'розчин йоду (I₂)',
  vinegar: 'столовий оцет (CH₃COOH)',
  cabbage: 'відвар червоної капусти (pH)',
  sodaSolution: 'розчин соди (NaHCO₃)',
};

export const KITCHEN_POWDERS_MODEL: Record<KitchenPowderKey, KitchenPowderSpec> = {
  soda: {
    id: 'soda',
    name: 'Харчова сода',
    formula: 'NaHCO₃',
    reportLabel: 'Харчова сода — NaHCO₃ (натрій гідрогенкарбонат)',
    microTexture: 'Дрібний білий порошок, злегка злипається у грудочки',
    everydayUse: 'Розпушувач тіста, побутове очищення поверхонь',
    equationNote:
      'Харчова сода (NaHCO₃): добре розчинна у воді; слаболужне середовище (синьо-бірюзовий відтінок у моделі); з оцтом: NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂↑.',
    reactions: {
      water: {
        type: 'dissolve',
        liquidColor: 'rgba(224, 242, 254, 0.72)',
        powderState: 'dissolved',
        tone: 'neutral',
        shortText: 'Розчинився повністю',
        desc: 'Порошок розчинився в теплій воді з утворенням прозорого безбарвного розчину.',
      },
      iodine: {
        type: 'iodine-negative',
        liquidColor: 'rgba(217, 119, 6, 0.45)',
        powderState: 'wet',
        tone: 'amber',
        shortText: 'Жовто-бурий (без змін)',
        desc: 'Забарвлення залишилося жовто-коричневим (колір йоду). Крохмалю немає.',
      },
      vinegar: {
        type: 'gas',
        liquidColor: 'rgba(224, 242, 254, 0.78)',
        powderState: 'dissolved',
        tone: 'gas',
        shortText: 'Бурхливе шипіння CO₂↑',
        desc: 'Миттєве бурхливе виділення бульбашок вуглекислого газу (NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂↑).',
      },
      cabbage: {
        type: 'indicator',
        liquidColor: 'rgba(13, 148, 136, 0.68)',
        powderState: 'dissolved',
        indicatorBand: 'weak-base',
        tone: 'turquoise',
        shortText: 'Синьо-бірюзовий (pH ≈ 8,3)',
        desc: 'Фіолетовий відвар капусти став синьо-бірюзовим — слаболужне середовище внаслідок гідролізу HCO₃⁻.',
      },
      sodaSolution: {
        type: 'none',
        liquidColor: 'rgba(224, 242, 254, 0.7)',
        powderState: 'dissolved',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — однакові речовини між собою не реагують.',
      },
    },
  },
  citric: {
    id: 'citric',
    name: 'Лимонна кислота',
    formula: 'C₆H₈O₇',
    reportLabel: 'Лимонна кислота — C₆H₈O₇',
    microTexture: 'Дрібні прозоро-білі кристалики з легким блиском',
    everydayUse: 'Консервант у кулінарії, видалення накипу в чайнику',
    equationNote:
      'Лимонна кислота (C₆H₈O₇): добре розчинна у воді; кисле середовище (малиновий відтінок у моделі); з розчином соди: C₆H₈O₇ + 3NaHCO₃ → Na₃C₆H₅O₇ + 3H₂O + 3CO₂↑.',
    reactions: {
      water: {
        type: 'dissolve',
        liquidColor: 'rgba(224, 242, 254, 0.72)',
        powderState: 'dissolved',
        tone: 'neutral',
        shortText: 'Розчинилась повністю',
        desc: 'Кристалики швидко та повністю розчинилися у воді — розчин прозорий.',
      },
      iodine: {
        type: 'iodine-negative',
        liquidColor: 'rgba(217, 119, 6, 0.45)',
        powderState: 'wet',
        tone: 'amber',
        shortText: 'Жовто-бурий (без змін)',
        desc: 'Забарвлення залишилося жовто-коричневим (колір йоду). Крохмалю немає.',
      },
      vinegar: {
        type: 'none',
        liquidColor: 'rgba(224, 242, 254, 0.72)',
        powderState: 'dissolved',
        tone: 'neutral',
        shortText: 'Без шипіння (розчин)',
        desc: 'Газ не виділяється: кислоти між собою не реагують.',
      },
      cabbage: {
        type: 'indicator',
        liquidColor: 'rgba(225, 29, 72, 0.72)',
        powderState: 'dissolved',
        indicatorBand: 'acid',
        tone: 'crimson',
        shortText: 'Малиново-червоний (pH ≈ 2–3)',
        desc: 'Фіолетовий відвар капусти миттєво став яскраво-малиновим — виражене кисле середовище!',
      },
      sodaSolution: {
        type: 'gas',
        liquidColor: 'rgba(224, 242, 254, 0.8)',
        powderState: 'dissolved',
        tone: 'gas',
        shortText: 'Бурхливе шипіння CO₂↑',
        desc: 'Бурхливе виділення бульбашок газу CO₂↑ (реакція кислоти з натрій гідрогенкарбонатом).',
      },
    },
  },
  starch: {
    id: 'starch',
    name: 'Крохмаль',
    formula: '(C₆H₁₀O₅)ₙ',
    reportLabel: 'Картопляний / кукурудзяний крохмаль — (C₆H₁₀O₅)ₙ',
    microTexture: 'Матовий шовковистий порошок, що злегка поскрипує',
    everydayUse: 'Загусник для соусів і киселів, джерело вуглеводів',
    equationNote:
      'Крохмаль (C₆H₁₀O₅)ₙ: практично не розчиняється за умов моделі (утворює молочну суспензію); з розчином йоду з’являється темно-синє забарвлення.',
    reactions: {
      water: {
        type: 'suspension',
        liquidColor: 'rgba(241, 245, 249, 0.92)',
        powderState: 'cloudy',
        tone: 'cloudy',
        shortText: 'Не розчинився (каламуть)',
        desc: 'Порошок не розчинився — утворилася однорідна молочно-біла каламутна суспензія.',
      },
      iodine: {
        type: 'iodine-positive',
        liquidColor: 'rgba(30, 27, 75, 0.86)',
        powderState: 'dark-blue',
        tone: 'blue-black',
        shortText: 'Темно-синє забарвлення!',
        desc: 'Миттєва поява насиченого темно-синього (синьо-фіолетового) забарвлення — якісна реакція на крохмаль!',
      },
      vinegar: {
        type: 'suspension',
        liquidColor: 'rgba(241, 245, 249, 0.88)',
        powderState: 'cloudy',
        tone: 'cloudy',
        shortText: 'Без шипіння (каламуть)',
        desc: 'Газ не виділяється, утворюється каламутна суспензія без реакції.',
      },
      cabbage: {
        type: 'indicator',
        liquidColor: 'rgba(126, 34, 206, 0.56)',
        powderState: 'cloudy',
        indicatorBand: 'neutral',
        tone: 'neutral',
        shortText: 'Фіолетовий (pH ≈ 7)',
        desc: 'Колір індикатора не змінився (залишився фіолетовим) — середовище нейтральне.',
      },
      sodaSolution: {
        type: 'suspension',
        liquidColor: 'rgba(241, 245, 249, 0.9)',
        powderState: 'cloudy',
        tone: 'cloudy',
        shortText: 'Без змін (каламуть)',
        desc: 'Газ не виділяється, видимих хімічних змін немає.',
      },
    },
  },
  salt: {
    id: 'salt',
    name: 'Кухонна сіль',
    formula: 'NaCl',
    reportLabel: 'Кухонна сіль — NaCl (натрій хлорид)',
    microTexture: 'Білі кубічні кристалики середнього помелу',
    everydayUse: 'Приправа та природний консервант у харчовій промисловості',
    equationNote:
      'Кухонна сіль (NaCl): добре розчинна у воді; нейтральне середовище (фіолетовий відтінок у моделі); не реагує з йодом, оцтом і содою.',
    reactions: {
      water: {
        type: 'dissolve',
        liquidColor: 'rgba(224, 242, 254, 0.72)',
        powderState: 'dissolved',
        tone: 'neutral',
        shortText: 'Розчинилась повністю',
        desc: 'Кристалики повністю розчинилися у воді — утворився прозорий безбарвний розчин.',
      },
      iodine: {
        type: 'iodine-negative',
        liquidColor: 'rgba(217, 119, 6, 0.45)',
        powderState: 'wet',
        tone: 'amber',
        shortText: 'Жовто-бурий (без змін)',
        desc: 'Колір йоду не змінився (жовто-коричневий). Крохмалю немає.',
      },
      vinegar: {
        type: 'none',
        liquidColor: 'rgba(224, 242, 254, 0.72)',
        powderState: 'dissolved',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Газ не виділяється — NaCl не взаємодіє з оцтовою кислотою.',
      },
      cabbage: {
        type: 'indicator',
        liquidColor: 'rgba(126, 34, 206, 0.58)',
        powderState: 'dissolved',
        indicatorBand: 'neutral',
        tone: 'neutral',
        shortText: 'Фіолетовий (pH ≈ 7)',
        desc: 'Колір відвару капусти залишився фіолетовим — середовище нейтральне (сіль сильної кислоти й сильної основи).',
      },
      sodaSolution: {
        type: 'none',
        liquidColor: 'rgba(224, 242, 254, 0.72)',
        powderState: 'dissolved',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — NaCl не реагує з NaHCO₃.',
      },
    },
  },
  chalk: {
    id: 'chalk',
    name: 'Крейда (побутовий кальцій карбонат)',
    formula: 'CaCO₃',
    reportLabel: 'Крейда — CaCO₃ (кальцій карбонат)',
    microTexture: 'Тонкий матовий білий порошок',
    everydayUse: 'Побутовий абразив, шкільна крейда, компонент зубного порошку',
    equationNote:
      'Крейда (CaCO₃): практично не розчиняється за умов моделі (білий осад на дні); реагує з оцтом із виділенням газу: CaCO₃ + 2CH₃COOH → (CH₃COO)₂Ca + H₂O + CO₂↑.',
    reactions: {
      water: {
        type: 'suspension',
        liquidColor: 'rgba(241, 245, 249, 0.85)',
        powderState: 'settled',
        tone: 'cloudy',
        shortText: 'Не розчинилась (осад)',
        desc: 'Порошок практично не розчиняється за умов моделі — утворюється каламуть, яка швидко осідає на дно склянки.',
      },
      iodine: {
        type: 'iodine-negative',
        liquidColor: 'rgba(217, 119, 6, 0.45)',
        powderState: 'settled',
        tone: 'amber',
        shortText: 'Жовто-бурий (без змін)',
        desc: 'Забарвлення залишилося жовто-коричневим (колір йоду). Крохмалю немає.',
      },
      vinegar: {
        type: 'gas',
        liquidColor: 'rgba(224, 242, 254, 0.8)',
        powderState: 'dissolved',
        tone: 'gas',
        shortText: 'Активне шипіння CO₂↑',
        desc: 'Виділяються бульбашки CO₂↑ (CaCO₃ + 2CH₃COOH → (CH₃COO)₂Ca + H₂O + CO₂↑). Увага: сода теж шипить з оцтом — розрізніть їх за розчинністю у воді та pH!',
      },
      cabbage: {
        type: 'indicator',
        liquidColor: 'rgba(126, 34, 206, 0.56)',
        powderState: 'settled',
        indicatorBand: 'neutral',
        tone: 'neutral',
        shortText: 'Фіолетовий (осад, pH ≈ 7)',
        desc: 'За наявності суспензії не визначаємо pH цієї проби за кольором у моделі.',
      },
      sodaSolution: {
        type: 'suspension',
        liquidColor: 'rgba(241, 245, 249, 0.85)',
        powderState: 'settled',
        tone: 'cloudy',
        shortText: 'Без змін (осад)',
        desc: 'Газ не виділяється, порошок осідає на дно.',
      },
    },
  },
};

export const KITCHEN_CULINARY_QUESTION = {
  prompt:
    'Прикладне запитання: чому в домашній випічці для розпушення тіста часто поєднують харчову соду (NaHCO₃) із лимонною кислотою або кефіром?',
  options: [
    {
      id: 'co2-leavening',
      label:
        'Під час взаємодії кислоти з натрій гідрогенкарбонатом виділяється газ CO₂↑, який створює пористу структуру тіста',
      correct: true,
    },
    {
      id: 'iodine-complex',
      label: 'Кислота перетворює соду на крохмаль, який загущує тісто під час випікання',
      correct: false,
    },
    {
      id: 'nacl-salt',
      label: 'Сода з лимонною кислотою утворює кухонну сіль NaCl, тому тісто не потрібно солити',
      correct: false,
    },
  ],
};

export function getKitchenProtocolWarning(prev: KitchenReagentKey, next: KitchenReagentKey): string {
  if (prev === 'vinegar' && next === 'cabbage') {
    return 'Стоп! У склянці вже є столовий оцет (кислота). Відвар червоної капусти покаже кисле середовище оцту, а не самого порошку! Візьміть чисту склянку зі свіжою порцією.';
  }
  if (prev === 'sodaSolution' && next === 'vinegar') {
    return 'Стоп! У склянці вже налито розчин соди NaHCO₃. Якщо додати сюди оцет, зашипить сам розчин соди — навіть якщо в банці була звичайна кухонна сіль! Візьміть чисту склянку.';
  }
  if (prev === 'iodine' && next === 'cabbage') {
    return 'Стоп! Насичений колір йоду перекриє зміну кольору антоціанів червоної капусти. Для кожної нової проби беріть чисту склянку.';
  }
  return 'Стоп! Порушення правила чистої проби: у склянці вже міститься суміш із попереднім реактивом. Натисніть «Взяти чисту склянку», щоб набрати свіжу порцію порошку.';
}

export function shuffleKitchenPowders(difficulty: KitchenDifficulty): KitchenPowderKey[] {
  const base: KitchenPowderKey[] =
    difficulty === 'advanced'
      ? ['soda', 'citric', 'starch', 'salt', 'chalk']
      : ['soda', 'citric', 'starch', 'salt'];
  const copy = [...base];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
