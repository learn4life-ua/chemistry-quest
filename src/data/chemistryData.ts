import { StationMeta } from '../types/quest';

export const LAB_IMAGES = {
  heroLab: `${import.meta.env.BASE_URL}src/assets/images/hero_chemistry_lab_1797500245624.jpg`,
  safetyBench: `${import.meta.env.BASE_URL}src/assets/images/safety_station_bench_1797500245553.jpg`,
  doorLock: `${import.meta.env.BASE_URL}src/assets/images/door_keypad_lock_1797500245006.jpg`,
} as const;

export const DOOR_CODE = '73254';

export const STATIONS: StationMeta[] = [
  {
    id: 1,
    shortTitle: 'Техніка безпеки',
    title: '01. Допуск до роботи та техніка безпеки',
    topic: 'Правила техніки безпеки, СГС-маркування, розведення кислот',
    curriculumTag: '7–11 клас · Вступний інструктаж',
    durationMin: 3,
    codeDigit: '7',
    codeDerivation: 'Нейтральне значення pH чистої води при 25 °C із сертифіката допуску',
    verifiedEquation: 'H₂SO₄(конц.) → вливати у воду тонким струменем (ΔH < 0, екзотермічна гідратація)',
    learningOutcome:
      'Студент застосовує правила індивідуального захисту, розпізнає піктограми небезпеки СГС (GHS) та безпечно розводить концентровану сульфатну кислоту.',
    briefing:
      'Система безпеки лабораторії № 407 заблокувала шафу реактивів і вхідні двері через немаркований розлив кислоти. Перш ніж розпочати аналіз, пройдіть обов’язковий інструктаж допуску.',
  },
  {
    id: 2,
    shortTitle: 'Якісний аналіз',
    title: '02. Загадка чотирьох пробірок',
    topic: 'Кислотно-основні індикатори та реакції йонного обміну',
    curriculumTag: '9–11 клас · Електроліти та йони',
    durationMin: 6,
    codeDigit: '3',
    codeDerivation: 'Сума коефіцієнтів у скороченому йонному рівнянні Ba²⁺ + SO₄²⁻ → BaSO₄↓ (1 + 1 + 1 = 3)',
    verifiedEquation: 'Ba²⁺ + SO₄²⁻ → BaSO₄↓ (білий кристалічний осад)',
    learningOutcome:
      'Студент експериментально розрізняє кислоту, луг і солі за допомогою індикаторів та якісних реакцій на сульфат- і хлорид-йони, складає скорочене йонне рівняння.',
    briefing:
      'На столі залишилися 4 прозорі пробірки (A, B, C, D) без етикеток: HCl, NaOH, Na₂SO₄ та NaCl. Проведіть досліди з індикаторами й реактивами, щоб безпомилково визначити вміст кожної пробірки.',
  },
  {
    id: 3,
    shortTitle: 'Пірохімічний аналіз',
    title: '03. Полум’яна ідентифікація катіонів',
    topic: 'Емісійний аналіз, збудження електронів, робота з пальником Бунзена',
    curriculumTag: '10–11 клас · Неорганічна хімія',
    durationMin: 5,
    codeDigit: '2',
    codeDerivation: 'Заряд (валентність) катіона Купруму Cu²⁺, виявленого за смарагдово-зеленим полум’ям',
    verifiedEquation: 'Cu²⁺ (510–535 нм, смарагдово-зелений), K⁺ (404/766 нм, фіолетовий крізь кобальтове скло)',
    learningOutcome:
      'Студент налаштовує безбарвне окиснювальне полум’я пальника Бунзена, дотримується методики промивання петлі в HCl та ідентифікує катіони Na⁺, K⁺, Ca²⁺ і Cu²⁺ за спектром випромінювання.',
    briefing:
      'У сейфі знайдено 4 зразки кристалічних хлоридів металів. Проведіть полум’яні проби за всіма правилами методики та визначте катіон у кожному зразку.',
  },
  {
    id: 4,
    shortTitle: 'Реакції газів',
    title: '04. Ідентифікація газів та стехіометрія',
    topic: 'Якісні реакції на CO₂, H₂, O₂ та урівнювання хімічних рівнянь',
    curriculumTag: '8–10 клас · Класи неорганічних сполук',
    durationMin: 5,
    codeDigit: '5',
    codeDerivation: 'Сума всіх стехіометричних коефіцієнтів у рівнянні 2H₂O₂ → 2H₂O + O₂↑ (2 + 2 + 1 = 5)',
    verifiedEquation: '2H₂O₂ —(MnO₂)→ 2H₂O + O₂↑; Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O',
    learningOutcome:
      'Студент досліджує способи добування та виявлення карбон(IV) оксиду, водню й кисню, застосовує закон збереження маси для урівнювання реакції каталітичного розкладу H₂O₂.',
    briefing:
      'Щоб відновити вентиляційний контур, перевірте три газоутворювальні реакції за допомогою індикаторних проб і точно урівняйте каталітичний розклад гідроген пероксиду.',
  },
  {
    id: 5,
    shortTitle: 'Приготування розчину',
    title: '05. Кількісний розрахунок та нейтралізація',
    topic: 'Масова частка розчиненої речовини, зважування, нейтралізація розливу',
    curriculumTag: '9–11 клас · Розрахунки за розчинами',
    durationMin: 6,
    codeDigit: '4',
    codeDerivation: 'Сума коефіцієнтів у правій частині рівняння нейтралізації 2NaCl + H₂O + CO₂↑ (2 + 1 + 1 = 4)',
    verifiedEquation: 'Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑ (w = 10%, m(солі) = 20 г, V(H₂O) = 180 мл)',
    learningOutcome:
      'Студент обчислює масу солі та об’єм води для приготування розчину заданої масової частки, виконує тарування на аналітичних вагах і доводить pH аварійного розливу до нейтрального значення.',
    briefing:
      'Фінальний етап перед розблокуванням дверей: приготуйте рівно 200 г розчину натрій карбонату (Na₂CO₃) з масовою часткою 10%, щоб безпечно нейтралізувати розлиту хлоридну кислоту до pH 7,0.',
  },
];

// Reference Data for "Довідник хіміка"
export interface IndicatorRow {
  name: string;
  acidColor: string;
  acidHex: string;
  neutralColor: string;
  neutralHex: string;
  alkaliColor: string;
  alkaliHex: string;
}

export const INDICATORS_REFERENCE: IndicatorRow[] = [
  {
    name: 'Універсальний папір',
    acidColor: 'Червоний / оранжевий (pH 1–4)',
    acidHex: '#DC2626',
    neutralColor: 'Жовто-зелений (pH 7)',
    neutralHex: '#65A30D',
    alkaliColor: 'Синьо-фіолетовий (pH 11–14)',
    alkaliHex: '#1D4ED8',
  },
  {
    name: 'Фенолфталеїн',
    acidColor: 'Безбарвний',
    acidHex: '#E2E8F0',
    neutralColor: 'Безбарвний',
    neutralHex: '#E2E8F0',
    alkaliColor: 'Малиновий (pH > 8,2)',
    alkaliHex: '#DB2777',
  },
  {
    name: 'Метиловий оранжевий',
    acidColor: 'Червоно-рожевий (pH < 3,1)',
    acidHex: '#E11D48',
    neutralColor: 'Оранжевий',
    neutralHex: '#F97316',
    alkaliColor: 'Жовтий (pH > 4,4)',
    alkaliHex: '#EAB308',
  },
  {
    name: 'Лакмус',
    acidColor: 'Червоний',
    acidHex: '#DC2626',
    neutralColor: 'Фіолетовий',
    neutralHex: '#7C3AED',
    alkaliColor: 'Синій',
    alkaliHex: '#2563EB',
  },
];

export const SOLUBILITY_ANIONS = ['OH⁻', 'Cl⁻', 'SO₄²⁻', 'NO₃⁻', 'CO₃²⁻'] as const;

export const SOLUBILITY_ROWS: Array<{
  cation: string;
  values: Record<(typeof SOLUBILITY_ANIONS)[number], { code: 'Р' | 'М' | 'Н' | '—'; note?: string }>;
}> = [
  {
    cation: 'H⁺',
    values: {
      'OH⁻': { code: '—', note: 'H₂O' },
      'Cl⁻': { code: 'Р' },
      'SO₄²⁻': { code: 'Р' },
      'NO₃⁻': { code: 'Р' },
      'CO₃²⁻': { code: 'Р', note: 'розкл. на CO₂↑' },
    },
  },
  {
    cation: 'Na⁺',
    values: {
      'OH⁻': { code: 'Р' },
      'Cl⁻': { code: 'Р' },
      'SO₄²⁻': { code: 'Р' },
      'NO₃⁻': { code: 'Р' },
      'CO₃²⁻': { code: 'Р' },
    },
  },
  {
    cation: 'K⁺',
    values: {
      'OH⁻': { code: 'Р' },
      'Cl⁻': { code: 'Р' },
      'SO₄²⁻': { code: 'Р' },
      'NO₃⁻': { code: 'Р' },
      'CO₃²⁻': { code: 'Р' },
    },
  },
  {
    cation: 'Ca²⁺',
    values: {
      'OH⁻': { code: 'М' },
      'Cl⁻': { code: 'Р' },
      'SO₄²⁻': { code: 'М' },
      'NO₃⁻': { code: 'Р' },
      'CO₃²⁻': { code: 'Н', note: 'білий осад' },
    },
  },
  {
    cation: 'Ba²⁺',
    values: {
      'OH⁻': { code: 'Р' },
      'Cl⁻': { code: 'Р' },
      'SO₄²⁻': { code: 'Н', note: 'білий кристалічний осад' },
      'NO₃⁻': { code: 'Р' },
      'CO₃²⁻': { code: 'Н' },
    },
  },
  {
    cation: 'Ag⁺',
    values: {
      'OH⁻': { code: '—' },
      'Cl⁻': { code: 'Н', note: 'білий сирнистий осад' },
      'SO₄²⁻': { code: 'М' },
      'NO₃⁻': { code: 'Р' },
      'CO₃²⁻': { code: 'Н' },
    },
  },
  {
    cation: 'Cu²⁺',
    values: {
      'OH⁻': { code: 'Н', note: 'блакитний осад' },
      'Cl⁻': { code: 'Р' },
      'SO₄²⁻': { code: 'Р' },
      'NO₃⁻': { code: 'Р' },
      'CO₃²⁻': { code: '—' },
    },
  },
];

export const FLAME_REFERENCE = [
  { cation: 'Na⁺', colorName: 'Інтенсивно-жовтий', wavelength: '589 нм', swatch: '#F59E0B', note: 'Маскує інші катіони без кобальтового скла' },
  { cation: 'K⁺', colorName: 'Блідо-фіолетовий', wavelength: '404 / 766 нм', swatch: '#9333EA', note: 'Чітко помітний крізь синє кобальтове скло' },
  { cation: 'Ca²⁺', colorName: 'Цегляно-червоний', wavelength: '622 нм', swatch: '#EA580C', note: 'Характерне тепле оранжево-червоне світіння' },
  { cation: 'Cu²⁺', colorName: 'Смарагдово-зелений', wavelength: '510–535 нм', swatch: '#10B981', note: 'Яскраве зелено-бірюзове забарвлення полум’я' },
  { cation: 'Ba²⁺', colorName: 'Жовто-зелений', wavelength: '524 нм', swatch: '#84CC16', note: 'Світло-салатове світіння' },
  { cation: 'Li⁺', colorName: 'Карміново-червоний', wavelength: '671 нм', swatch: '#E11D48', note: 'Насичений малиново-червоний колір' },
];

export const ACTIVITY_SERIES = [
  'K', 'Ba', 'Ca', 'Na', 'Mg', 'Al', 'Zn', 'Fe', 'Ni', 'Sn', 'Pb', '(H₂)', 'Cu', 'Hg', 'Ag', 'Pt', 'Au',
];

export const METHODOLOGY_RUBRIC = [
  {
    level: 'Високий (10–12 балів / 90–100%)',
    criteria:
      'Усі 5 станцій пройдено з дотриманням правил техніки безпеки; допущено не більше 1 помилки без використання або з 1 підказкою; рівняння урівняно та зафіксовано в журналі.',
  },
  {
    level: 'Достатній (7–9 балів / 74–89%)',
    criteria:
      'Усі 5 станцій завершено, виконано основні якісні та кількісні розрахунки; використано 2–3 методичні підказки або допущено 2–4 виправлені помилки.',
  },
  {
    level: 'Середній (4–6 балів / 60–73%)',
    criteria:
      'Квест завершено з багаторазовими спробами та підказками; студент відтворює базові ознаки реакцій, але потребує закріплення навичок складання йонних рівнянь та розрахунків.',
  },
];

export function calculateAssessment(completedCount: number, mistakes: number, hints: number) {
  const basePercent = Math.round((completedCount / STATIONS.length) * 100);
  const penalty = Math.min(35, mistakes * 4 + hints * 5);
  const score100 = completedCount === 0 ? 0 : Math.max(40, basePercent - penalty);
  const score12 =
    completedCount === 0
      ? 0
      : Math.max(4, Math.min(12, Math.round((score100 / 100) * 12)));
  return { score100, score12 };
}
