export type EcoSampleKey = 'clean' | 'fe_so4' | 'nacl' | 'na2co3' | 'cuso4';
export type EcoReagentKey = 'ph' | 'BaCl2' | 'AgNO3' | 'NaOH' | 'HCl';
export type EcoDifficulty = 'standard' | 'advanced';

export interface EcoReactionResult {
  type: 'ph' | 'precipitate' | 'gas' | 'none';
  phStep?: number;
  phText?: string;
  stripColor?: string;
  style?: 'fine' | 'curdy' | 'gel';
  color?: string;
  cloudColor?: string;
  tone: 'neutral' | 'acid' | 'base' | 'ok' | 'brown' | 'white' | 'yellow' | 'blue' | 'gas';
  shortText: string;
  desc: string;
}

export interface EcoSampleSpec {
  id: EcoSampleKey;
  shortSource: string;
  reportLabel: string;
  baseLiquidColor: string;
  riskLevel: 'Безпечно' | 'Помірний ризик' | 'Високий ризик';
  equationNote: string;
  reactions: Record<EcoReagentKey, EcoReactionResult>;
}

export const ECO_REAGENT_LIST: Array<{
  key: EcoReagentKey;
  formula: string;
  name: string;
  hint: string;
}> = [
  { key: 'ph', formula: 'Індикатор (pH)', name: 'Універсальна смужка', hint: 'Середовище розчину' },
  { key: 'BaCl2', formula: 'BaCl₂', name: 'барій хлорид', hint: 'Реактив на SO₄²⁻ (і CO₃²⁻)' },
  { key: 'AgNO3', formula: 'AgNO₃', name: 'аргентум(I) нітрат', hint: 'Реактив на Cl⁻ (і CO₃²⁻)' },
  { key: 'NaOH', formula: 'NaOH', name: 'натрій гідроксид', hint: 'Реактив на Fe³⁺, Cu²⁺' },
  { key: 'HCl', formula: 'HCl', name: 'хлоридна кислота', hint: 'Реактив на CO₃²⁻ (газ)' },
];

export const ECO_REAGENT_LABELS: Record<EcoReagentKey, string> = {
  ph: 'індикатор (pH)',
  BaCl2: 'BaCl₂',
  AgNO3: 'AgNO₃',
  NaOH: 'NaOH',
  HCl: 'HCl',
};

export const ECO_SAMPLE_LETTERS = ['А', 'Б', 'В', 'Г', 'Д'] as const;

export const RIVER_BUOY_COORDS: Array<{
  letter: (typeof ECO_SAMPLE_LETTERS)[number];
  x: number;
  y: number;
  sector: string;
}> = [
  { letter: 'А', x: 88, y: 92, sector: 'Верхня течія' },
  { letter: 'Б', x: 225, y: 128, sector: 'Північний притік' },
  { letter: 'В', x: 382, y: 84, sector: 'Промисловий вигин' },
  { letter: 'Г', x: 525, y: 130, sector: 'Міський водозабір' },
  { letter: 'Д', x: 655, y: 94, sector: 'Нижня затока' },
];

export const ECO_SAMPLES_MODEL: Record<EcoSampleKey, EcoSampleSpec> = {
  clean: {
    id: 'clean',
    shortSource: 'Чиста вода (H₂O)',
    reportLabel: 'Контрольний зразок води',
    baseLiquidColor: 'rgba(186, 230, 253, 0.45)',
    riskLevel: 'Безпечно',
    equationNote: 'Контрольний зразок води: pH ≈ 7, за умов моделі видимих змін у якісних пробах немає.',
    reactions: {
      ph: {
        type: 'ph',
        phStep: 7,
        phText: 'pH ≈ 7',
        stripColor: '#16A34A',
        tone: 'ok',
        shortText: 'pH ≈ 7 (зелений)',
        desc: 'Смужка стала зеленою (pH ≈ 7). Середовище нейтральне.',
      },
      BaCl2: {
        type: 'none',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — розчин залишається прозорим.',
      },
      AgNO3: {
        type: 'none',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — розчин залишається прозорим.',
      },
      NaOH: {
        type: 'none',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — осад не утворюється.',
      },
      HCl: {
        type: 'none',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — газ не виділяється.',
      },
    },
  },
  fe_so4: {
    id: 'fe_so4',
    shortSource: 'Металообробка · Fe₂(SO₄)₃',
    reportLabel: 'Розчин ферум(III) сульфату Fe₂(SO₄)₃',
    baseLiquidColor: 'rgba(253, 230, 138, 0.42)',
    riskLevel: 'Високий ризик',
    equationNote:
      'Розчин Fe₂(SO₄)₃: pH ≈ 3–4 (гідроліз Fe³⁺); Ba²⁺ + SO₄²⁻ → BaSO₄↓; Fe³⁺ + 3OH⁻ → Fe(OH)₃↓.',
    reactions: {
      ph: {
        type: 'ph',
        phStep: 3,
        phText: 'pH ≈ 3–4',
        stripColor: '#EA580C',
        tone: 'acid',
        shortText: 'pH ≈ 3–4 (кисле)',
        desc: 'Смужка набула жовто-помаранчевого кольору (pH ≈ 3–4). Кисле середовище зумовлене гідролізом солі за катіоном Fe³⁺.',
      },
      BaCl2: {
        type: 'precipitate',
        style: 'fine',
        color: '#FFFFFF',
        cloudColor: 'rgba(255,255,255,0.78)',
        tone: 'white',
        shortText: 'Білий осад BaSO₄↓',
        desc: 'Утворився білий дрібнокристалічний осад BaSO₄↓ (Ba²⁺ + SO₄²⁻ → BaSO₄↓).',
      },
      NaOH: {
        type: 'precipitate',
        style: 'gel',
        color: '#9A4B16',
        cloudColor: 'rgba(154,75,22,0.38)',
        tone: 'brown',
        shortText: 'Бурий осад Fe(OH)₃↓',
        desc: 'Утворився бурий (рудо-коричневий) драглистий осад Fe(OH)₃↓ (Fe³⁺ + 3OH⁻ → Fe(OH)₃↓).',
      },
      AgNO3: {
        type: 'none',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — у розведеному розчині осад не утворюється.',
      },
      HCl: {
        type: 'none',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — газ не виділяється (карбонати відсутні).',
      },
    },
  },
  nacl: {
    id: 'nacl',
    shortSource: 'Солевидобуток · NaCl',
    reportLabel: 'Розчин натрій хлориду NaCl',
    baseLiquidColor: 'rgba(186, 230, 253, 0.48)',
    riskLevel: 'Помірний ризик',
    equationNote:
      'Розчин NaCl: pH ≈ 7; Ag⁺ + Cl⁻ → AgCl↓ (білий сирнистий осад).',
    reactions: {
      ph: {
        type: 'ph',
        phStep: 7,
        phText: 'pH ≈ 7',
        stripColor: '#16A34A',
        tone: 'ok',
        shortText: 'pH ≈ 7 (зелений)',
        desc: 'Смужка стала зеленою (pH ≈ 7). Середовище нейтральне (сіль сильної кислоти й сильної основи).',
      },
      AgNO3: {
        type: 'precipitate',
        style: 'curdy',
        color: '#F8FAFC',
        cloudColor: 'rgba(241,245,249,0.84)',
        tone: 'white',
        shortText: 'Білий сирнистий AgCl↓',
        desc: 'Утворився густий білий сирнистий осад AgCl↓ (Ag⁺ + Cl⁻ → AgCl↓).',
      },
      BaCl2: {
        type: 'none',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — розчин залишається прозорим.',
      },
      NaOH: {
        type: 'none',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — осад не утворюється.',
      },
      HCl: {
        type: 'none',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — газ не виділяється.',
      },
    },
  },
  na2co3: {
    id: 'na2co3',
    shortSource: 'Пральний цех · Na₂CO₃',
    reportLabel: 'Розчин натрій карбонату Na₂CO₃',
    baseLiquidColor: 'rgba(186, 230, 253, 0.48)',
    riskLevel: 'Високий ризик',
    equationNote:
      'Розчин Na₂CO₃: pH ≈ 10–11 (гідроліз CO₃²⁻); CO₃²⁻ + 2H⁺ → H₂O + CO₂↑.',
    reactions: {
      ph: {
        type: 'ph',
        phStep: 10,
        phText: 'pH ≈ 10–11',
        stripColor: '#2563EB',
        tone: 'base',
        shortText: 'pH ≈ 10–11 (лужне)',
        desc: 'Смужка стала синьою (pH ≈ 10–11). Лужне середовище через гідроліз карбонат-йонів CO₃²⁻.',
      },
      HCl: {
        type: 'gas',
        tone: 'gas',
        shortText: 'Газ CO₂↑ («шипіння»)',
        desc: 'Бурхливе виділення безбарвних бульбашок газу CO₂↑ (CO₃²⁻ + 2H⁺ → H₂O + CO₂↑).',
      },
      BaCl2: {
        type: 'precipitate',
        style: 'fine',
        color: '#FFFFFF',
        cloudColor: 'rgba(255,255,255,0.74)',
        tone: 'white',
        shortText: 'Білий осад BaCO₃↓',
        desc: 'Утворився білий осад BaCO₃↓ (Ba²⁺ + CO₃²⁻ → BaCO₃↓). Зверніть увагу: сам білий осад із BaCl₂ ще не відрізняє карбонат від сульфату — перевірте pH та дію HCl у чистих пробірках!',
      },
      AgNO3: {
        type: 'precipitate',
        style: 'fine',
        color: '#F3E5AB',
        cloudColor: 'rgba(243,229,171,0.68)',
        tone: 'yellow',
        shortText: 'Блідо-жовтий Ag₂CO₃↓',
        desc: 'Утворився блідо-жовтуватий осад Ag₂CO₃↓ (2Ag⁺ + CO₃²⁻ → Ag₂CO₃↓).',
      },
      NaOH: {
        type: 'none',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — розчин залишається прозорим.',
      },
    },
  },
  cuso4: {
    id: 'cuso4',
    shortSource: 'Гальванічний цех · CuSO₄',
    reportLabel: 'Розчин купрум(II) сульфату CuSO₄',
    baseLiquidColor: 'rgba(125, 211, 252, 0.62)',
    riskLevel: 'Високий ризик',
    equationNote:
      'Розчин CuSO₄: pH ≈ 5 (слабокисле середовище, гідроліз Cu²⁺); Ba²⁺ + SO₄²⁻ → BaSO₄↓; Cu²⁺ + 2OH⁻ → Cu(OH)₂↓ (блакитний осад).',
    reactions: {
      ph: {
        type: 'ph',
        phStep: 5,
        phText: 'pH ≈ 5',
        stripColor: '#EAB308',
        tone: 'acid',
        shortText: 'pH ≈ 5 (слабокисле)',
        desc: 'Смужка стала жовтою (pH ≈ 5). Слабокисле середовище зумовлене гідролізом солі за катіоном Cu²⁺.',
      },
      BaCl2: {
        type: 'precipitate',
        style: 'fine',
        color: '#FFFFFF',
        cloudColor: 'rgba(255,255,255,0.78)',
        tone: 'white',
        shortText: 'Білий осад BaSO₄↓',
        desc: 'Утворився білий дрібнокристалічний осад BaSO₄↓ (Ba²⁺ + SO₄²⁻ → BaSO₄↓) — підтверджено сульфат-йони.',
      },
      NaOH: {
        type: 'precipitate',
        style: 'gel',
        color: '#0284C7',
        cloudColor: 'rgba(14,165,233,0.45)',
        tone: 'blue',
        shortText: 'Блакитний осад Cu(OH)₂↓',
        desc: 'Утворився яскравий блакитний драглистий осад Cu(OH)₂↓ (Cu²⁺ + 2OH⁻ → Cu(OH)₂↓) — якісна реакція на катіони Cu²⁺.',
      },
      AgNO3: {
        type: 'none',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — хлорид-йони відсутні.',
      },
      HCl: {
        type: 'none',
        tone: 'neutral',
        shortText: 'Без змін',
        desc: 'Видимих змін немає — карбонат-йони відсутні.',
      },
    },
  },
};

export const ECO_SAFETY_STAGES = [
  {
    title: 'Етап 1. Засоби захисту та поведінка в лабораторії',
    items: [
      'Обов’язково надягніть лабораторний халат, захисні окуляри та нітрилові рукавички перед початком аналізу.',
      'Категорично заборонено куштувати реактиви чи досліджувані проби води, а також торкатися їх голими руками.',
      'Не нахиляйтеся безпосередньо над пробіркою під час додавання кислот, лугів чи виділення газу.',
    ],
  },
  {
    title: 'Етап 2. Небезпека реактивів та правило чистої пробірки',
    items: [
      'HCl і NaOH — їдкі речовини, які спричиняють хімічні опіки шкіри та слизових оболонок.',
      'AgNO₃ (аргентум(I) нітрат) залишає стійкі темні плями на шкірі та одязі.',
      'BaCl₂ (барій хлорид) — токсична розчинна сіль Барію; уникайте її потрапляння на шкіру.',
      'Дотримуйтеся суворого правила «1 дослід — 1 чиста пробірка», щоб уникнути побічних реакцій у суміші.',
    ],
  },
  {
    title: 'Етап 3. Утилізація та завершення роботи',
    items: [
      'Відпрацьовані реакційні суміші (особливо зі сполуками Барію, Аргентуму й Купруму) не виливають у загальну каналізацію.',
      'Усі залишки збирають у спеціальну марковану ємність для хімічних відходів.',
      'Після завершення аналізу приберіть робоче місце та ретельно вимийте руки з милом.',
    ],
  },
];

export const REMEDIATION_QUESTION = {
  prompt:
    'Окремий модельний випадок: на очисну споруду надійшли кислі стоки з йонами Fe³⁺ і Cu²⁺. Який підхід варто перевірити у контрольованих умовах?',
  options: [
    {
      id: 'liming',
      label: 'Контрольоване коригування pH для осадження йонів металів, відокремлення осаду та перевірка очищеної води',
      correct: true,
    },
    {
      id: 'acidify',
      label: 'Вважати воду безпечною, щойно вона стане прозорою',
      correct: false,
    },
    {
      id: 'barium',
      label: 'Оцінити лише pH, не перевіряючи залишковий вміст металів',
      correct: false,
    },
  ],
};

export function getEcoProtocolWarning(prevReagent: EcoReagentKey, nextReagent: EcoReagentKey): string {
  if (prevReagent === 'BaCl2' && nextReagent === 'AgNO3') {
    return 'Стоп! У цій пробірці вже є хлорид-йони Cl⁻ із попереднього реактиву BaCl₂. Якщо додати сюди AgNO₃, випаде хибний білий осад AgCl навіть у чистій воді! Для кожного нового реактиву потрібна чиста пробірка зі свіжою порцією проби.';
  }
  if ((prevReagent === 'HCl' || prevReagent === 'NaOH') && nextReagent === 'ph') {
    return 'Стоп! У пробірку вже додано кислоту або луг. Індикатор покаже pH реактиву, а не самої проби води! Візьміть чисту пробірку зі свіжою порцією води.';
  }
  if (prevReagent === 'AgNO3' && (nextReagent === 'HCl' || nextReagent === 'BaCl2')) {
    return 'Стоп! У пробірці вже є йони Ag⁺ із попереднього досліду. Додавання хлориду одразу дасть побічний осад AgCl і спотворить результат! Відберіть свіжу порцію в чисту пробірку.';
  }
  return 'Стоп! Порушення методики якісного аналізу: у пробірці вже міститься реакційна суміш після попереднього досліду. Додавання нового реактиву спричинить сторонні реакції та хибний висновок. Натисніть «Утилізувати та взяти чисту пробірку».';
}

export function shuffleEcoSamples(difficulty: EcoDifficulty): EcoSampleKey[] {
  const base: EcoSampleKey[] =
    difficulty === 'advanced'
      ? ['clean', 'fe_so4', 'nacl', 'na2co3', 'cuso4']
      : ['clean', 'fe_so4', 'nacl', 'na2co3'];
  const copy = [...base];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
