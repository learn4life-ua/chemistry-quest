export type MetalKey = 'Mg' | 'Al' | 'Zn' | 'Fe' | 'Cu';

export type MetalReagentKey = 'water' | 'hcl' | 'naoh' | 'cuso4';

export type GasIntensity = 'none' | 'slow' | 'moderate' | 'vigorous' | 'violent';

export interface MetalReactionResult {
  gas: GasIntensity;
  /** Brief lag in ms before gas/reaction starts (used for Al oxide film dissolution) */
  lagMs?: number;
  /** Resulting solution color in SVG test tube */
  liquidColor: string;
  /** Metal granule visual state inside test tube */
  metalState: 'clean' | 'copper-coat' | 'copper-specks' | 'dissolving' | 'dissolved-fast';
  /** Measured final solution temperature in °C */
  tempC: number;
  /** Short badge text for the automatic observation table */
  shortText: string;
  /** Tone styling token for the observation cell */
  tone: 'neutral' | 'pink' | 'gas-strong' | 'gas-mid' | 'green' | 'copper' | 'copper-green';
  /** Detailed live observation text (does NOT reveal the metal name!) */
  desc: string;
  /** Reaction equation revealed in the final report */
  equation: string;
}

export interface MetalSpec {
  key: MetalKey;
  symbol: string;
  nameUk: string;
  reportLabel: string;
  /** Position in reactivity series (1 = most active among the 5, 5 = least active) */
  activityRank: number;
  isAmphoteric: boolean;
  /** True physical note revealed after submission */
  physicalSummary: string;
  /** Key diagnostic explanation shown in final report */
  equationNote: string;
  reactions: Record<MetalReagentKey, MetalReactionResult>;
}

export interface MetalReagentMeta {
  key: MetalReagentKey;
  label: string;
  formula: string;
  subtitle: string;
  bottleColor: string;
}

export const METAL_REAGENTS: MetalReagentMeta[] = [
  {
    key: 'water',
    label: 'Гаряча вода + фенолфталеїн',
    formula: 'H₂O + індикатор',
    subtitle: 'Спостереження за газом і кольором індикатора',
    bottleColor: '#E0F2FE',
  },
  {
    key: 'hcl',
    label: 'Розбавлена хлоридна кислота',
    formula: 'HCl (розб.)',
    subtitle: 'Перевіряє положення відносно H₂ та колір солі',
    bottleColor: '#FEF3C7',
  },
  {
    key: 'naoh',
    label: 'Розчин натрій гідроксиду',
    formula: 'NaOH (водн.)',
    subtitle: 'Порівняння поведінки металів у лужному середовищі',
    bottleColor: '#F3E8FF',
  },
  {
    key: 'cuso4',
    label: 'Розчин купрум(II) сульфату',
    formula: 'CuSO₄ (блакитний)',
    subtitle: 'Спостереження за кольором розчину й поверхнею металу',
    bottleColor: '#DBEAFE',
  },
];

export const METAL_REAGENT_LABELS: Record<MetalReagentKey, string> = {
  water: 'Гаряча вода (H₂O + ф/ф)',
  hcl: 'HCl (розб.)',
  naoh: 'NaOH (водн.)',
  cuso4: 'CuSO₄ (водн.)',
};

export const REACTIVITY_SERIES: Array<{ symbol: string; highlight?: boolean; isHydrogen?: boolean }> = [
  { symbol: 'K' },
  { symbol: 'Na' },
  { symbol: 'Ca' },
  { symbol: 'Mg', highlight: true },
  { symbol: 'Al', highlight: true },
  { symbol: 'Zn', highlight: true },
  { symbol: 'Fe', highlight: true },
  { symbol: 'Ni' },
  { symbol: 'Sn' },
  { symbol: 'Pb' },
  { symbol: 'H₂', isHydrogen: true },
  { symbol: 'Cu', highlight: true },
  { symbol: 'Hg' },
  { symbol: 'Ag' },
  { symbol: 'Au' },
];

export const METALS_MODEL: Record<MetalKey, MetalSpec> = {
  Mg: {
    key: 'Mg',
    symbol: 'Mg',
    nameUk: 'магній',
    reportLabel: 'Mg — магній (активний, не амфотерний)',
    activityRank: 1,
    isAmphoteric: false,
    physicalSummary: 'Легкий сріблясто-білий метал (ρ = 1,74 г/см³), найактивніший серед п’яти зразків.',
    equationNote:
      'Mg (магній): Mg + 2H₂O → Mg(OH)₂↓ + H₂↑ (у гарячій воді, фенолфталеїн набуває рожевого забарвлення); Mg + 2HCl → MgCl₂ + H₂↑ (бурхливо); з NaOH не реагує.',
    reactions: {
      water: {
        gas: 'slow',
        liquidColor: 'rgba(244, 114, 182, 0.42)',
        metalState: 'clean',
        tempC: 78.5,
        shortText: 'H₂↑ + рожевий р-н',
        tone: 'pink',
        desc: 'У гарячій воді з поверхні металу піднімаються дрібні бульбашки газу (H₂↑), а розчин навколо зразка набуває рожевого забарвлення фенолфталеїну (утворення слабкорозчинної основи).',
        equation: 'Mg + 2H₂O (t°) → Mg(OH)₂↓ + H₂↑',
      },
      hcl: {
        gas: 'violent',
        liquidColor: 'rgba(224, 242, 254, 0.58)',
        metalState: 'dissolved-fast',
        tempC: 48.5,
        shortText: 'Бурхливе H₂↑ (нагрів)',
        tone: 'gas-strong',
        desc: 'Миттєве бурхливе виділення газу (H₂↑) зі значним розігріванням пробірки (до 48,5 °C). Метал швидко розчиняється, утворюючи прозорий безбарвний розчин.',
        equation: 'Mg + 2HCl → MgCl₂ + H₂↑',
      },
      naoh: {
        gas: 'none',
        liquidColor: 'rgba(241, 245, 249, 0.55)',
        metalState: 'clean',
        tempC: 22.0,
        shortText: 'Без змін',
        tone: 'neutral',
        desc: 'Видимих змін немає, бульбашки газу не виділяються. Метал не проявляє амфотерних властивостей.',
        equation: 'Mg + NaOH → реакція не відбувається',
      },
      cuso4: {
        gas: 'slow',
        liquidColor: 'rgba(226, 232, 240, 0.55)',
        metalState: 'copper-coat',
        tempC: 34.0,
        shortText: 'Червоний наліт + знебарв.',
        tone: 'copper',
        desc: 'Метал активно витісняє мідь: поверхня швидко вкривається пухким червоно-бурим нальотом, блакитний розчин знебарвлюється (побічно помітні поодинокі бульбашки газу через кислий гідроліз солі).',
        equation: 'Mg + CuSO₄ → MgSO₄ + Cu↓',
      },
    },
  },
  Al: {
    key: 'Al',
    symbol: 'Al',
    nameUk: 'алюміній',
    reportLabel: 'Al — алюміній (амфотерний, оксидна плівка)',
    activityRank: 2,
    isAmphoteric: true,
    physicalSummary: 'Легкий сріблястий метал (ρ = 2,70 г/см³), вкритий щільною амфотерною оксидною плівкою Al₂O₃.',
    equationNote:
      'Al (алюміній): 2Al + 2NaOH + 6H₂O → 2Na[Al(OH)₄] + 3H₂↑ (енергійно); 2Al + 6HCl → 2AlCl₃ + 3H₂↑ (після зняття плівки Al₂O₃); у CuSO₄ плівка гальмує реакцію.',
    reactions: {
      water: {
        gas: 'none',
        liquidColor: 'rgba(224, 242, 254, 0.45)',
        metalState: 'clean',
        tempC: 78.0,
        shortText: 'Без змін (плівка)',
        tone: 'neutral',
        desc: 'Видимих змін немає, фенолфталеїн залишається безбарвним: щільна захисна оксидна плівка перешкоджає взаємодії металу з водою.',
        equation: 'Al + H₂O → не реагує через захисну плівку Al₂O₃',
      },
      hcl: {
        gas: 'vigorous',
        lagMs: 1400,
        liquidColor: 'rgba(224, 242, 254, 0.52)',
        metalState: 'dissolving',
        tempC: 39.0,
        shortText: 'Пауза ~2 с → енергійне H₂↑',
        tone: 'gas-strong',
        desc: 'Спочатку впродовж 1–2 секунд реакція непомітна (розчиняється захисна оксидна плівка), а потім починається енергійне виділення газу (H₂↑) із нагріванням пробірки; розчин безбарвний.',
        equation: 'Al₂O₃ + 6HCl → 2AlCl₃ + 3H₂O; 2Al + 6HCl → 2AlCl₃ + 3H₂↑',
      },
      naoh: {
        gas: 'vigorous',
        liquidColor: 'rgba(224, 242, 254, 0.55)',
        metalState: 'dissolving',
        tempC: 36.5,
        shortText: 'Енергійне H₂↑ (амфотерний)',
        tone: 'gas-strong',
        desc: 'Луг швидко розчиняє захисну плівку, і метал починає енергійно реагувати з рясним виділенням газу (H₂↑) та розігріванням розчину. Розчин залишається прозорим і безбарвним.',
        equation: '2Al + 2NaOH + 6H₂O → 2Na[Al(OH)₄] + 3H₂↑',
      },
      cuso4: {
        gas: 'none',
        liquidColor: 'rgba(96, 165, 250, 0.62)',
        metalState: 'copper-specks',
        tempC: 23.0,
        shortText: 'Плівка гальмує (слабкі цятки)',
        tone: 'neutral',
        desc: 'Через міцну оксидну плівку реакція сильно загальмована: за час спостереження на гранях з’являються лише поодинокі ледь помітні червонуваті цятки, а блакитний колір розчину майже не змінюється.',
        equation: '2Al + 3CuSO₄ → Al₂(SO₄)₃ + 3Cu↓ (загальмовано плівкою Al₂O₃)',
      },
    },
  },
  Zn: {
    key: 'Zn',
    symbol: 'Zn',
    nameUk: 'цинк',
    reportLabel: 'Zn — цинк (амфотерний, помірна активність)',
    activityRank: 3,
    isAmphoteric: true,
    physicalSummary: 'Блакитнувато-сірий метал (ρ = 7,14 г/см³), типовий амфотерний метал середньої активності.',
    equationNote:
      'Zn (цинк): Zn + 2HCl → ZnCl₂ + H₂↑ (одразу, помірно); Zn + 2NaOH + 2H₂O → Na₂[Zn(OH)₄] + H₂↑ (повільно); Zn + CuSO₄ → ZnSO₄ + Cu↓ (швидке знебарвлення).',
    reactions: {
      water: {
        gas: 'none',
        liquidColor: 'rgba(224, 242, 254, 0.45)',
        metalState: 'clean',
        tempC: 78.0,
        shortText: 'Без змін',
        tone: 'neutral',
        desc: 'Видимих змін немає, газ не виділяється, розчин фенолфталеїну залишається безбарвним (метал реагує лише з розпеченою водяною парою).',
        equation: 'Zn + H₂O (80 °C) → реакція не відбувається',
      },
      hcl: {
        gas: 'moderate',
        liquidColor: 'rgba(224, 242, 254, 0.5)',
        metalState: 'dissolving',
        tempC: 29.0,
        shortText: 'Рівномірне H₂↑ (безбарв.)',
        tone: 'gas-mid',
        desc: 'Одразу після доливання кислоти починається рівномірне помірне виділення бульбашок газу (H₂↑). Розчин залишається прозорим і безбарвним.',
        equation: 'Zn + 2HCl → ZnCl₂ + H₂↑',
      },
      naoh: {
        gas: 'slow',
        liquidColor: 'rgba(241, 245, 249, 0.58)',
        metalState: 'dissolving',
        tempC: 25.0,
        shortText: 'Повільне H₂↑ (амфотерний)',
        tone: 'gas-mid',
        desc: 'На поверхні гранул повільно утворюються й піднімаються дрібні бульбашки газу (H₂↑) — значно спокійніше, ніж у другого амфотерного металу. Розчин безбарвний.',
        equation: 'Zn + 2NaOH + 2H₂O → Na₂[Zn(OH)₄] + H₂↑',
      },
      cuso4: {
        gas: 'none',
        liquidColor: 'rgba(226, 232, 240, 0.52)',
        metalState: 'copper-coat',
        tempC: 28.5,
        shortText: 'Червоний наліт + знебарв.',
        tone: 'copper',
        desc: 'Швидке витіснення міді: поверхня металу рівномірно вкривається темно-червоним губчастим нальотом, а блакитний розчин помітно знебарвлюється (утворюється безбарвна сіль).',
        equation: 'Zn + CuSO₄ → ZnSO₄ + Cu↓',
      },
    },
  },
  Fe: {
    key: 'Fe',
    symbol: 'Fe',
    nameUk: 'залізо',
    reportLabel: 'Fe — залізо (дає блідо-зелені розчини Fe²⁺)',
    activityRank: 4,
    isAmphoteric: false,
    physicalSummary: 'Сірий феромагнітний метал (ρ = 7,87 г/см³), у розчинах кислот і солей утворює блідо-зелені йони Fe²⁺.',
    equationNote:
      'Fe (залізо): Fe + 2HCl → FeCl₂ + H₂↑ (блідо-зелений розчин Fe²⁺); Fe + CuSO₄ → FeSO₄ + Cu↓ (червоний наліт міді + блідо-зелений розчин); з NaOH не реагує.',
    reactions: {
      water: {
        gas: 'none',
        liquidColor: 'rgba(224, 242, 254, 0.45)',
        metalState: 'clean',
        tempC: 78.0,
        shortText: 'Без змін',
        tone: 'neutral',
        desc: 'Швидких видимих змін немає, водень не виділяється, забарвлення фенолфталеїну не з’являється.',
        equation: 'Fe + H₂O (80 °C) → без видимого виділення H₂',
      },
      hcl: {
        gas: 'slow',
        liquidColor: 'rgba(167, 243, 208, 0.62)',
        metalState: 'dissolving',
        tempC: 24.5,
        shortText: 'Повільне H₂↑ + зелений р-н',
        tone: 'green',
        desc: 'Повільно виділяються дрібні бульбашки газу (H₂↑), а прозорий розчин поступово набуває характерного блідо-зеленого відтінку через утворення катіонів металу зі ступенем окиснення +2.',
        equation: 'Fe + 2HCl → FeCl₂ (блідо-зелений) + H₂↑',
      },
      naoh: {
        gas: 'none',
        liquidColor: 'rgba(241, 245, 249, 0.55)',
        metalState: 'clean',
        tempC: 22.0,
        shortText: 'Без змін',
        tone: 'neutral',
        desc: 'У звичайних умовах із водним розчином лугу реакція не відбувається, газ не виділяється.',
        equation: 'Fe + NaOH (водн.) → реакція не відбувається',
      },
      cuso4: {
        gas: 'none',
        liquidColor: 'rgba(134, 239, 172, 0.58)',
        metalState: 'copper-coat',
        tempC: 25.5,
        shortText: 'Червоний наліт + зелений р-н',
        tone: 'copper-green',
        desc: 'На поверхні зразка осідає чіткий цегляно-червоний наліт міді, а блакитний розчин поступово змінює забарвлення на блідо-зелене!',
        equation: 'Fe + CuSO₄ → FeSO₄ (блідо-зелений) + Cu↓',
      },
    },
  },
  Cu: {
    key: 'Cu',
    symbol: 'Cu',
    nameUk: 'мідь',
    reportLabel: 'Cu — мідь (після H₂ у ряді активності)',
    activityRank: 5,
    isAmphoteric: false,
    physicalSummary: 'Червонувато-рожевий пластичний метал (ρ = 8,96 г/см³), стоїть правіше за водень у ряді активності.',
    equationNote:
      'Cu (мідь): стоїть після H₂ у ряді активності металів, тому не реагує з водою, розбавленою HCl, розчином NaOH та розчином CuSO₄.',
    reactions: {
      water: {
        gas: 'none',
        liquidColor: 'rgba(224, 242, 254, 0.45)',
        metalState: 'clean',
        tempC: 78.0,
        shortText: 'Без змін',
        tone: 'neutral',
        desc: 'Жодних змін не відбувається: газ не виділяється, розчин безбарвний.',
        equation: 'Cu + H₂O → реакція не відбувається',
      },
      hcl: {
        gas: 'none',
        liquidColor: 'rgba(241, 245, 249, 0.55)',
        metalState: 'clean',
        tempC: 22.0,
        shortText: 'Без змін (після H₂)',
        tone: 'neutral',
        desc: 'Жодних ознак реакції: газ не виділяється, розчин залишається прозорим і безбарвним. Цей метал не здатний витісняти водень із розбавлених кислот.',
        equation: 'Cu + HCl (розб.) → реакція не відбувається',
      },
      naoh: {
        gas: 'none',
        liquidColor: 'rgba(241, 245, 249, 0.55)',
        metalState: 'clean',
        tempC: 22.0,
        shortText: 'Без змін',
        tone: 'neutral',
        desc: 'Видимих змін немає, реакція з лугом не відбувається.',
        equation: 'Cu + NaOH → реакція не відбувається',
      },
      cuso4: {
        gas: 'none',
        liquidColor: 'rgba(59, 130, 246, 0.68)',
        metalState: 'clean',
        tempC: 22.0,
        shortText: 'Без змін (блакитний р-н)',
        tone: 'neutral',
        desc: 'Зразок не змінюється, червоний наліт не осідає, а розчин зберігає первинний насичено-блакитний колір.',
        equation: 'Cu + CuSO₄ → реакція не відбувається',
      },
    },
  },
};

export const METAL_AMPHOTERIC_QUESTION = {
  prompt:
    'Практичне запитання (амфотерність): Чому алюмінієвий посуд не можна мити концентрованими лужними засобами (із NaOH), хоча у воді метал надійно захищений оксидною плівкою?',
  options: [
    {
      id: 'amphoteric',
      label:
        'Алюміній оксид Al₂O₃ амфотерний: луг руйнує захисну плівку, після чого метал енергійно реагує з розчином NaOH із виділенням водню H₂↑ та утворенням Na[Al(OH)₄].',
      correct: true,
    },
    {
      id: 'after-h2',
      label:
        'Алюміній стоїть у ряді активності правіше за водень, тому луг окиснює його до червоно-бурого нальоту.',
      correct: false,
    },
    {
      id: 'green-salt',
      label:
        'У лузі на поверхні алюмінію утворюється нерозчинна зелена сіль FeSO₄, яка псує посуд.',
      correct: false,
    },
    {
      id: 'no-reaction',
      label:
        'Насправді луг не реагує ні з Al₂O₃, ні з алюмінієм — обмеження стосується лише кислот.',
      correct: false,
    },
  ],
};

export function shuffleMetals(): MetalKey[] {
  const base: MetalKey[] = ['Mg', 'Al', 'Zn', 'Fe', 'Cu'];
  for (let i = base.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [base[i], base[j]] = [base[j], base[i]];
  }
  return base;
}

export function getMetalProtocolWarning(prev: MetalReagentKey, next: MetalReagentKey): string {
  if (prev === next) {
    return `У цій пробірці вже проведено дослід із «${METAL_REAGENT_LABELS[prev]}». Щоб перевірити інший реагент на чистій поверхні металу, натисніть «Взяти чисту пробірку».`;
  }
  if ((prev === 'hcl' && next === 'naoh') || (prev === 'naoh' && next === 'hcl')) {
    return 'У пробірці відбудеться реакція нейтралізації HCl + NaOH → NaCl + H₂O, а надлишок реагенту може осадити гідроксид металу й спотворити пробу на амфотерність! Візьміть чисту пробірку.';
  }
  if (
    (prev === 'naoh' && next === 'cuso4') ||
    (prev === 'cuso4' && next === 'naoh')
  ) {
    return 'Змішування NaOH і CuSO₄ миттєво дасть блакитний драглистий осад Cu(OH)₂↓, який перекриє поверхню металу! За методикою «1 дослід — 1 чиста пробірка» натисніть «Взяти чисту пробірку».';
  }
  if (prev === 'cuso4' && next === 'hcl') {
    return 'Поверхня металу вже змінена після контакту з CuSO₄ (можливий наліт міді або гальванічна пара), що спотворить швидкість виділення H₂ у кислоті! Візьміть чисту пробірку.';
  }
  return `У пробірці вже міститься «${METAL_REAGENT_LABELS[prev]}». Додавання «${METAL_REAGENT_LABELS[next]}» у ту саму пробірку дасть побічну реакцію. Натисніть «Взяти чисту пробірку» для чистого зразка.`;
}
