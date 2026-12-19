export type AgroScenarioId = 'polissia' | 'steppe';

export type AgroSampleKey = 'soil' | 'water';

export type AgroReagentKey = 'indicator' | 'hcl' | 'agno3' | 'na2co3' | 'nitrate';

export interface AgroReactionResult {
  liquidColor: string;
  effect: 'none' | 'gas' | 'precipitate-white' | 'precipitate-light' | 'blue-ring' | 'indicator';
  shortText: string;
  tone: 'neutral' | 'acid' | 'alkaline' | 'gas' | 'precipitate' | 'nitrate-high' | 'ok';
  desc: string;
  equation: string;
  /** Quantitative readout unlocked once this experiment is performed */
  measuredParam?: {
    key: 'ph' | 'carbonates' | 'chlorides' | 'hardness' | 'nitrates';
    label: string;
    valueText: string;
    status: 'ok' | 'warning' | 'critical';
  };
}

export interface AgroScreeningQuestion {
  id: string;
  prompt: string;
  options: Array<{ id: string; label: string; correct: boolean; explanation: string }>;
}

export interface AgroMethodTask {
  id: string;
  goal: string;
  correctReagent: AgroReagentKey;
  explanation: string;
}

export interface AgroCalcTask {
  id: string;
  title: string;
  prompt: string;
  formulaHint: string;
  unit: string;
  expectedValue: number;
  tolerance: number;
  solutionText: string;
}

export interface AgroInterpretationTask {
  id: string;
  prompt: string;
  options: Array<{ id: string; label: string; correct: boolean; feedback: string }>;
}

export interface AgroScenario {
  id: AgroScenarioId;
  code: string;
  region: string;
  title: string;
  plotName: string;
  cropName: string;
  cropRequirements: {
    phRange: string;
    hardnessMax: string;
    nitratesMax: string;
    chloridesMax: string;
  };
  fieldSummary: string;
  soilPassport: {
    type: string;
    appearance: string;
    moisture: string;
    depth: string;
  };
  waterPassport: {
    source: string;
    appearance: string;
    temp: string;
    nearbyObject: string;
  };
  screeningQuestions: AgroScreeningQuestion[];
  methodTasks: AgroMethodTask[];
  reactions: Record<AgroSampleKey, Record<AgroReagentKey, AgroReactionResult>>;
  calcTasks: AgroCalcTask[];
  interpretationTasks: AgroInterpretationTask[];
  modelConclusion: string;
}

export interface AgroReagentMeta {
  key: AgroReagentKey;
  label: string;
  formula: string;
  purpose: string;
}

export const AGRO_REAGENTS: AgroReagentMeta[] = [
  {
    key: 'indicator',
    label: 'Універсальний індикатор + pH-метр',
    formula: 'pH (1–14)',
    purpose: 'Визначення кислотності чи лужності середовища',
  },
  {
    key: 'hcl',
    label: 'Хлоридна кислота (10%)',
    formula: 'HCl (10%)',
    purpose: 'Якісна проба на карбонати (CO₃²⁻ → CO₂↑)',
  },
  {
    key: 'agno3',
    label: 'Розчин аргентум(I) нітрату',
    formula: 'AgNO₃ (водн.)',
    purpose: 'Виявлення хлоридного засолення (Cl⁻ → AgCl↓)',
  },
  {
    key: 'na2co3',
    label: 'Розчин натрій карбонату',
    formula: 'Na₂CO₃ (водн.)',
    purpose: 'Перевірка твердості води (Ca²⁺, Mg²⁺ → осад)',
  },
  {
    key: 'nitrate',
    label: 'Нітрат-тест (дифеніламін / тест-смужка)',
    formula: 'NO₃⁻-індикатор',
    purpose: 'Визначення нітратного забруднення (NO₃⁻)',
  },
];

export const AGRO_REAGENT_LABELS: Record<AgroReagentKey, string> = {
  indicator: 'Універсальний індикатор (pH)',
  hcl: 'HCl (10%)',
  agno3: 'AgNO₃ (водн.)',
  na2co3: 'Na₂CO₃ (водн.)',
  nitrate: 'Нітрат-тест (NO₃⁻)',
};

export const AGRO_SCENARIOS: Record<AgroScenarioId, AgroScenario> = {
  polissia: {
    id: 'polissia',
    code: 'АГРО-14',
    region: 'Полісся · Ділянка № 14',
    title: 'Підкислений супіщаний ґрунт і колодязна вода біля ферми',
    plotName: 'Поле № 14 (дерново-підзолистий супіщаний ґрунт)',
    cropName: 'Пшениця озима',
    cropRequirements: {
      phRange: 'pH 6,0–7,0 (слабокислий — нейтральний)',
      hardnessMax: '≤ 7,0 ммоль-екв/л',
      nitratesMax: '≤ 45 мг/л (орієнтир сценарію)',
      chloridesMax: '≤ 250 мг/л',
    },
    fieldSummary:
      'Агроном помітив пригнічений ріст озимої пшениці, пожовтіння нижніх листків і поширення щавлю малого (рослини-індикатора кислих ґрунтів). За 60 метрів вище за схилом від поливного колодязя розташована тваринницька ферма.',
    soilPassport: {
      type: 'Дерново-підзолистий супіщаний',
      appearance: 'Світло-сірий, пухкий, помітний білястий підзолистий горизонт',
      moisture: '18,4%',
      depth: '0–20 см (орний шар)',
    },
    waterPassport: {
      source: 'Шахтний колодязь В-14 (глибина 7 м)',
      appearance: 'Прозора, без запаху й механічних домішок',
      temp: '11,5 °C',
      nearbyObject: 'Тваринницька ферма за 60 м вище за рельєфом',
    },
    screeningQuestions: [
      {
        id: 'q1',
        prompt: 'Який діапазон кислотності ґрунту є оптимальним для вирощування озимої пшениці на цій ділянці?',
        options: [
          {
            id: 'a',
            label: 'pH 4,0–4,8 (сильнокислий ґрунт)',
            correct: false,
            explanation: 'У сильнокислому середовищі пшениця пригнічується, гірше засвоює фосфор і кальцій.',
          },
          {
            id: 'b',
            label: 'pH 6,0–7,0 (слабокислий — нейтральний)',
            correct: true,
            explanation: 'Саме в діапазоні pH 6,0–7,0 озима пшениця найкраще засвоює макро- та мікроелементи.',
          },
          {
            id: 'c',
            label: 'pH 8,5–9,5 (сильнолужний ґрунт)',
            correct: false,
            explanation: 'Надмірна лужність блокує доступність заліза, мангану й фосфору.',
          },
        ],
      },
      {
        id: 'q2',
        prompt: 'Який головний ризик для колодязної води В-14 випливає з аналізу польових умов?',
        options: [
          {
            id: 'a',
            label: 'Потрапляння нітратів (NO₃⁻) із тваринницької ферми, розташованої вище за схилом',
            correct: true,
            explanation: 'Органічні стоки ферм окиснюються в ґрунті до добре розчинних нітратів, що легко вимиваються у неглибокі колодязі.',
          },
          {
            id: 'b',
            label: 'Морське хлоридне засолення через близькість океану',
            correct: false,
            explanation: 'Ділянка розташована на Поліссі, де головний чинник — промивний режим і близькість ферми.',
          },
          {
            id: 'c',
            label: 'Надмірна карбонатність через вапнякові скелі в орному шарі',
            correct: false,
            explanation: 'Дерново-підзолисті ґрунти Полісся зазвичай збіднені на карбонати.',
          },
        ],
      },
    ],
    methodTasks: [
      {
        id: 'm1',
        goal: 'Визначити кислотність (pH) ґрунтової витяжки й поливної води',
        correctReagent: 'indicator',
        explanation: 'Універсальний індикатор та pH-метр дозволяють кількісно встановити pH розчину.',
      },
      {
        id: 'm2',
        goal: 'Перевірити наявність природних карбонатів (CaCO₃) у зразку ґрунту',
        correctReagent: 'hcl',
        explanation: '10% HCl реагує з карбонатами з характерним «скипанням» — виділенням CO₂↑.',
      },
      {
        id: 'm3',
        goal: 'Виявити нітратне забруднення (NO₃⁻) у колодязній воді',
        correctReagent: 'nitrate',
        explanation: 'Нітрат-тест (дифеніламін або індикаторна тест-смужка) виявляє концентрацію йонів NO₃⁻.',
      },
      {
        id: 'm4',
        goal: 'Оцінити твердість поливної води (вміст йонів Ca²⁺ та Mg²⁺)',
        correctReagent: 'na2co3',
        explanation: 'Карбонат-йони Na₂CO₃ осаджують катіони твердості Ca²⁺ та Mg²⁺ у вигляді білих осадів CaCO₃↓ і MgCO₃↓.',
      },
    ],
    reactions: {
      soil: {
        indicator: {
          liquidColor: 'rgba(249, 115, 22, 0.62)',
          effect: 'indicator',
          shortText: 'pH 4,8 (сильнокислий)',
          tone: 'acid',
          desc: 'Універсальний індикатор набув оранжево-червоного забарвлення. Показник pH-метра: 4,8 — ґрунт сильнокислий, значно нижче норми для озимої пшениці (6,0–7,0)!',
          equation: 'Ґрунтова витяжка: підвищена концентрація [H⁺], pH = 4,8',
          measuredParam: {
            key: 'ph',
            label: 'Кислотність ґрунту (pH)',
            valueText: '4,8 (норма 6,0–7,0)',
            status: 'critical',
          },
        },
        hcl: {
          liquidColor: 'rgba(226, 232, 240, 0.55)',
          effect: 'none',
          shortText: 'Не скипає (CO₃²⁻ немає)',
          tone: 'neutral',
          desc: 'Після додавання 10% HCl бульбашки CO₂ не виділяються («скипання» відсутнє). У ґрунті відсутній природний запас карбонату кальцію — кальцій вимито опадами.',
          equation: 'Карбонати CaCO₃ відсутні → CO₂↑ не виділяється',
          measuredParam: {
            key: 'carbonates',
            label: 'Карбонати у ґрунті',
            valueText: 'Відсутні (вилугуваний)',
            status: 'warning',
          },
        },
        agno3: {
          liquidColor: 'rgba(226, 232, 240, 0.68)',
          effect: 'precipitate-light',
          shortText: 'Слабка опалесценція (норма)',
          tone: 'ok',
          desc: 'З’являється лише ледь помітна опалесценція (Cl⁻ ≈ 18 мг/кг). Хлоридного засолення ґрунту немає.',
          equation: 'Сліди Cl⁻ + Ag⁺ → слабка опалесценція AgCl',
          measuredParam: {
            key: 'chlorides',
            label: 'Хлориди у ґрунті',
            valueText: 'Сліди (засолення немає)',
            status: 'ok',
          },
        },
        na2co3: {
          liquidColor: 'rgba(224, 242, 254, 0.5)',
          effect: 'gas',
          shortText: 'Слабкі бульбашки CO₂↑',
          tone: 'gas',
          desc: 'Через підвищену кислотність ґрунтової витяжки додавання Na₂CO₃ спричиняє появу поодиноких бульбашок CO₂↑ — додаткове підтвердження кислої реакції.',
          equation: '2H⁺ + CO₃²⁻ → H₂O + CO₂↑',
        },
        nitrate: {
          liquidColor: 'rgba(191, 219, 254, 0.6)',
          effect: 'none',
          shortText: 'Низький вміст NO₃⁻',
          tone: 'ok',
          desc: 'Слабке блідо-блакитне забарвлення свідчить про невисокий вміст рухомих нітратів в орному шарі (потрібне збалансоване азотне підживлення).',
          equation: 'Нітрати в ґрунтовій витяжці нижче рівня токсичності',
        },
      },
      water: {
        indicator: {
          liquidColor: 'rgba(74, 222, 128, 0.55)',
          effect: 'indicator',
          shortText: 'pH 6,9 (нейтральна)',
          tone: 'ok',
          desc: 'Універсальний індикатор має зелений колір (pH = 6,9). Реакція поливної води нейтральна, відповідає нормі.',
          equation: 'Поливна вода В-14: pH = 6,9 (нейтральне середовище)',
          measuredParam: {
            key: 'ph',
            label: 'pH поливної води',
            valueText: '6,9 (норма 6,5–8,0)',
            status: 'ok',
          },
        },
        hcl: {
          liquidColor: 'rgba(224, 242, 254, 0.45)',
          effect: 'none',
          shortText: 'Без змін',
          tone: 'neutral',
          desc: 'Видимого виділення газу немає — надлишку карбонатів у воді не виявлено.',
          equation: 'Надлишкові CO₃²⁻ у воді відсутні',
        },
        agno3: {
          liquidColor: 'rgba(226, 232, 240, 0.65)',
          effect: 'precipitate-light',
          shortText: 'Cl⁻ = 32 мг/л (норма)',
          tone: 'ok',
          desc: 'Легка опалесценція (концентрація Cl⁻ становить 32 мг/л при нормі ≤ 250 мг/л). Ризику хлоридного засолення від води немає.',
          equation: 'Cl⁻ (32 мг/л) + Ag⁺ → слабке помутніння AgCl',
          measuredParam: {
            key: 'chlorides',
            label: 'Хлориди у воді (Cl⁻)',
            valueText: '32 мг/л (норма ≤ 250)',
            status: 'ok',
          },
        },
        na2co3: {
          liquidColor: 'rgba(224, 242, 254, 0.52)',
          effect: 'none',
          shortText: '2,4 ммоль-екв/л (м’яка)',
          tone: 'ok',
          desc: 'Розчин залишається майже прозорим, осад не випадає. Загальна твердість води становить 2,4 ммоль-екв/л — вода м’яка, повністю придатна за твердістю.',
          equation: 'Низька концентрація Ca²⁺ / Mg²⁺ (2,4 ммоль-екв/л)',
          measuredParam: {
            key: 'hardness',
            label: 'Твердість води',
            valueText: '2,4 ммоль-екв/л (норма ≤ 7,0)',
            status: 'ok',
          },
        },
        nitrate: {
          liquidColor: 'rgba(30, 58, 138, 0.85)',
          effect: 'blue-ring',
          shortText: 'NO₃⁻ = 78 мг/л (перевищення!)',
          tone: 'nitrate-high',
          desc: 'Інтенсивне темно-синє забарвлення! Експрес-аналіз показує 78 мг/л нітратів (NO₃⁻) за орієнтира ≤ 45 мг/л — виявлено підвищений вміст нітратів; джерело потребує окремої перевірки.',
          equation: 'Окиснення дифеніламіну нітрат-йонами NO₃⁻ → темно-синє забарвлення (78 мг/л)',
          measuredParam: {
            key: 'nitrates',
            label: 'Нітрати у воді (NO₃⁻)',
            valueText: '78 мг/л (орієнтир ≤ 45!)',
            status: 'critical',
          },
        },
      },
    },
    calcTasks: [
      {
        id: 'c1',
        title: '1. Стехіометрія вапнування кислого ґрунту',
        prompt:
          'Для нейтралізації 40 моль надлишкових йонів H⁺ на дослідній ділянці вносять чистий вапняк CaCO₃ (M = 100 г/моль) за рівнянням: CaCO₃ + 2H⁺ → Ca²⁺ + H₂O + CO₂↑. Обчисліть необхідну масу CaCO₃ (у кілограмах).',
        formulaHint: 'n(CaCO₃) = n(H⁺) / 2; m = n · M (переведіть грами в кілограми: 1 кг = 1000 г).',
        unit: 'кг',
        expectedValue: 2,
        tolerance: 0.05,
        solutionText: 'n(CaCO₃) = 40 / 2 = 20 моль; m(CaCO₃) = 20 · 100 = 2000 г = 2,0 кг.',
      },
      {
        id: 'c2',
        title: '2. Кратність перевищення орієнтира для нітратів у воді',
        prompt:
          'Виміряна концентрація нітратів у колодязній воді В-14 становить 78 мг/л за умовного порогового значення сценарію 45 мг/л. У скільки разів перевищено орієнтир? (Округліть до десятих).',
        formulaHint: 'Кратність = C(виміряна) / орієнтир = 78 / 45.',
        unit: 'раза',
        expectedValue: 1.7,
        tolerance: 0.06,
        solutionText: '78 / 45 = 1,733… ≈ 1,7 раза.',
      },
      {
        id: 'c3',
        title: '3. Масова частка Нітрогену в мінеральному добриві',
        prompt:
          'Для підживлення пшениці розглядають амонійну селітру NH₄NO₃ (M = 80 г/моль, Aᵣ(N) = 14). Обчисліть масову частку Нітрогену w(N) у чистому добриві (у %).',
        formulaHint: 'У формулі NH₄NO₃ є 2 атоми N: w(N) = (2 · 14 / 80) · 100%.',
        unit: '%',
        expectedValue: 35,
        tolerance: 0.3,
        solutionText: 'w(N) = (28 / 80) · 100% = 35%.',
      },
    ],
    interpretationTasks: [
      {
        id: 'i1',
        prompt: '1. Основний агрохімічний діагноз ґрунту на ділянці № 14:',
        options: [
          {
            id: 'acid-leached',
            label: 'Сильнокислий (pH 4,8), ґрунт без ознак карбонатів',
            correct: true,
            feedback: 'Точно: pH 4,8 і відсутність скипання з HCl прямо вказують на кислий вилугуваний ґрунт.',
          },
          {
            id: 'alkaline-saline',
            label: 'Лужний засолений ґрунт із надлишком хлоридів і карбонатів',
            correct: false,
            feedback: 'Перевірте таблицю дослідів: pH = 4,8 (кислий), а проба на CO₃²⁻ була негативною.',
          },
          {
            id: 'optimal',
            label: 'Нейтральний ґрунт, який не потребує хімічної меліорації',
            correct: false,
            feedback: 'Для озимої пшениці pH 4,8 є критично низьким і суттєво знижує врожайність.',
          },
        ],
      },
      {
        id: 'i2',
        prompt: '2. Оцінка якості води з колодязя В-14:',
        options: [
          {
            id: 'nitrate-polluted',
            label: 'Вода м’яка та нейтральна, але забруднена нітратами (78 мг/л — у 1,7 раза вище орієнтира); потребує додаткової оцінки перед використанням',
            correct: true,
            feedback: 'Правильно! Ви точно поєднали дані про нормальний pH/твердість із критичним перевищенням NO₃⁻.',
          },
          {
            id: 'too-hard',
            label: 'Головна проблема води — надмірна твердість і високий вміст хлоридів',
            correct: false,
            feedback: 'Твердість становить 2,4 ммоль-екв/л, а хлориди 32 мг/л — обидва показники в межах норми.',
          },
          {
            id: 'clean',
            label: 'Вода абсолютно чиста за всіма дослідженими показниками',
            correct: false,
            feedback: 'Нітрат-тест показав темно-синє забарвлення (78 мг/л за орієнтира 45 мг/л).',
          },
        ],
      },
      {
        id: 'i3',
        prompt: '3. Першочерговий комплекс рекомендацій для господарства:',
        options: [
          {
            id: 'lime-and-sanitation',
            label: 'Провести вапнування ґрунту (CaCO₃ або доломітове борошно) для доведення pH до 6,2–6,8; облаштувати санітарну зону ферми й не вносити надмірні дози азотних добрив поблизу колодязя',
            correct: true,
            feedback: 'Комплексне й хімічно обґрунтоване рішення: усуває кислотність ґрунту та джерело нітратного забруднення.',
          },
          {
            id: 'acidify',
            label: 'Внести кислі сульфатні добрива та промивати ґрунт хлоридною кислотою',
            correct: false,
            feedback: 'Це ще більше знизить pH і остаточно пошкодить посіви.',
          },
          {
            id: 'gypsum',
            label: 'Провести гіпсування ґрунту та пом’якшити воду кальцинованою содою',
            correct: false,
            feedback: 'Гіпсування застосовують для лужних солонців, а вода В-14 і так м’яка.',
          },
        ],
      },
    ],
    modelConclusion:
      'За результатами агрохімічної експертизи ділянки № 14 встановлено сильнокислу реакцію ґрунту (pH 4,8) та відсутність природних карбонатів (CaCO₃), що пригнічує озиму пшеницю. У поливному колодязі В-14 виявлено перевищення орієнтира для нітратів у 1,7 раза (78 мг/л за орієнтира ≤ 45 мг/л). Можливим джерелом є інфільтрація стоків ферми, що потребує підтвердження. Рекомендовано вапнування ґрунту вапняком CaCO₃ (із розрахунку 2,0 кг на 40 моль H⁺), гідроізоляцію гноєсховища ферми та збалансоване внесення азотних добрив із урахуванням вмісту N (35% у NH₄NO₃).',
  },

  steppe: {
    id: 'steppe',
    code: 'АГРО-27',
    region: 'Причорномор’я · Ділянка № 27',
    title: 'Солонцюватий лужний ґрунт і тверда хлоридна вода зі свердловини',
    plotName: 'Поле № 27 (темно-каштановий солонцюватий ґрунт)',
    cropName: 'Кукурудза на зерно',
    cropRequirements: {
      phRange: 'pH 6,0–7,2 (нейтральний)',
      hardnessMax: '≤ 7,0 ммоль-екв/л',
      nitratesMax: '≤ 45 мг/л',
      chloridesMax: '≤ 250 мг/л (орієнтир сценарію)',
    },
    fieldSummary:
      'Після трьох сезонів інтенсивного поливу артезіанською водою на поверхні ґрунту почала з’являтися білувата сольова кірка, ґрунт ущільнився, а листки кукурудзи демонструють крайовий опік і хлороз. Необхідно перевірити ґрунт і воду на засолення, лужність і твердість.',
    soilPassport: {
      type: 'Темно-каштановий слабкосолонцюватий',
      appearance: 'Щільний, грудкуватий, місцями білий наліт висолів на поверхні',
      moisture: '11,2%',
      depth: '0–20 см (зрошуваний шар)',
    },
    waterPassport: {
      source: 'Артезіанська свердловина В-27 (глибина 42 м)',
      appearance: 'Прозора, при відстоюванні й кип’ятінні утворює білий накип',
      temp: '14,0 °C',
      nearbyObject: 'Солонуватий водоносний горизонт Причорноморської западини',
    },
    screeningQuestions: [
      {
        id: 'q1',
        prompt: 'Яка зовнішня ознака на ділянці № 27 прямо вказує на ризик вторинного засолення ґрунту?',
        options: [
          {
            id: 'a',
            label: 'Поява білуватої сольової кірки (висолів) після сезонів поливу артезіанською водою',
            correct: true,
            explanation: 'Випаровування мінералізованої поливної води призводить до накопичення розчинних солей у верхньому горизонті.',
          },
          {
            id: 'b',
            label: 'Наявність світлого підзолистого шару через надмірні дощі',
            correct: false,
            explanation: 'У посушливому Причорномор’ї панує випітний водний режим, а не промивний.',
          },
          {
            id: 'c',
            label: 'Низька температура води у свердловині (+14 °C)',
            correct: false,
            explanation: 'Температура води не викликає утворення сольової кірки.',
          },
        ],
      },
      {
        id: 'q2',
        prompt: 'Яка гранична концентрація хлоридів (Cl⁻) рекомендована для безпечного зрошення кукурудзи?',
        options: [
          {
            id: 'a',
            label: '≤ 250 мг/л',
            correct: true,
            explanation: 'Перевищення 250 мг/л Cl⁻ у поливній воді спричиняє накопичення солей і токсичний опік коренів.',
          },
          {
            id: 'b',
            label: '≤ 45 мг/л',
            correct: false,
            explanation: '45 мг/л — це орієнтир для нітратів (NO₃⁻), а не хлоридів.',
          },
          {
            id: 'c',
            label: '≥ 1000 мг/л',
            correct: false,
            explanation: 'Така вода є солоною й абсолютно непридатною для зрошення.',
          },
        ],
      },
    ],
    methodTasks: [
      {
        id: 'm1',
        goal: 'Визначити лужність (pH) ґрунтової витяжки та артезіанської води',
        correctReagent: 'indicator',
        explanation: 'Універсальний індикатор та pH-метр покажуть зсув pH у лужний бік (> 8).',
      },
      {
        id: 'm2',
        goal: 'Перевірити наявність хлоридного засолення (Cl⁻) у ґрунті та воді',
        correctReagent: 'agno3',
        explanation: 'Йони Ag⁺ утворюють із хлорид-йонами характерний білий сирнистий осад AgCl↓.',
      },
      {
        id: 'm3',
        goal: 'Встановити карбонатність ґрунту (CO₃²⁻)',
        correctReagent: 'hcl',
        explanation: '10% HCl спричиняє бурхливе виділення вуглекислого газу CO₂↑ за наявності карбонатів.',
      },
      {
        id: 'm4',
        goal: 'Перевірити твердість артезіанської води (Ca²⁺, Mg²⁺)',
        correctReagent: 'na2co3',
        explanation: 'Додавання Na₂CO₃ осаджує катіони твердості у вигляді білого осаду карбонатів.',
      },
    ],
    reactions: {
      soil: {
        indicator: {
          liquidColor: 'rgba(13, 148, 136, 0.68)',
          effect: 'indicator',
          shortText: 'pH 8,6 (лужний!)',
          tone: 'alkaline',
          desc: 'Універсальний індикатор став синьо-зеленим. Показник pH-метра: 8,6 — ґрунт лужний (солонцюватий), значно вище норми для кукурудзи (6,0–7,2)!',
          equation: 'Гідроліз карбонатів і обмінного Na⁺ → лужне середовище (pH = 8,6)',
          measuredParam: {
            key: 'ph',
            label: 'Кислотність ґрунту (pH)',
            valueText: '8,6 (норма 6,0–7,2)',
            status: 'critical',
          },
        },
        hcl: {
          liquidColor: 'rgba(224, 242, 254, 0.55)',
          effect: 'gas',
          shortText: 'Бурхливе скипання CO₂↑',
          tone: 'gas',
          desc: 'Зразок ґрунту бурхливо «скипає» з рясним виділенням бульбашок CO₂↑ — підтверджено високий вміст карбонатів у верхньому горизонті.',
          equation: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑',
          measuredParam: {
            key: 'carbonates',
            label: 'Карбонати у ґрунті',
            valueText: 'Високий вміст (бурхливе CO₂↑)',
            status: 'warning',
          },
        },
        agno3: {
          liquidColor: 'rgba(241, 245, 249, 0.9)',
          effect: 'precipitate-white',
          shortText: 'Рясний білий осад AgCl↓',
          tone: 'precipitate',
          desc: 'Миттєво утворюється рясний білий сирнистий осад AgCl↓! Підтверджено значне хлоридне засолення орного шару.',
          equation: 'Ag⁺ + Cl⁻ → AgCl↓ (білий сирнистий)',
          measuredParam: {
            key: 'chlorides',
            label: 'Хлориди у ґрунті',
            valueText: 'Високі (хлоридне засолення!)',
            status: 'critical',
          },
        },
        na2co3: {
          liquidColor: 'rgba(226, 232, 240, 0.6)',
          effect: 'precipitate-light',
          shortText: 'Легке помутніння',
          tone: 'neutral',
          desc: 'Спостерігається незначне помутніння ґрунтової витяжки через присутність розчинних солей кальцію.',
          equation: 'Ca²⁺ + CO₃²⁻ → CaCO₃↓ (слабке помутніння)',
        },
        nitrate: {
          liquidColor: 'rgba(219, 234, 254, 0.55)',
          effect: 'none',
          shortText: 'Нітрати в нормі',
          tone: 'ok',
          desc: 'Забарвлення майже не змінюється — надлишкового накопичення нітратів у ґрунті немає.',
          equation: 'Концентрація NO₃⁻ у межах норми',
        },
      },
      water: {
        indicator: {
          liquidColor: 'rgba(20, 184, 166, 0.58)',
          effect: 'indicator',
          shortText: 'pH 7,8 (слаболужна)',
          tone: 'alkaline',
          desc: 'Індикатор має бірюзово-зелений відтінок (pH = 7,8) — вода слаболужна, на верхній межі норми.',
          equation: 'Артезіанська вода В-27: pH = 7,8',
          measuredParam: {
            key: 'ph',
            label: 'pH поливної води',
            valueText: '7,8 (слаболужна)',
            status: 'warning',
          },
        },
        hcl: {
          liquidColor: 'rgba(224, 242, 254, 0.5)',
          effect: 'gas',
          shortText: 'Дрібні бульбашки CO₂↑',
          tone: 'gas',
          desc: 'Виділяються дрібні бульбашки CO₂↑ — у воді підвищений вміст гідрогенкарбонат-йонів HCO₃⁻ (тимчасова твердість).',
          equation: 'HCO₃⁻ + H⁺ → H₂O + CO₂↑',
        },
        agno3: {
          liquidColor: 'rgba(241, 245, 249, 0.92)',
          effect: 'precipitate-white',
          shortText: 'Cl⁻ = 410 мг/л (перевищення!)',
          tone: 'precipitate',
          desc: 'Випадає рясний білий сирнистий осад AgCl↓! Кількісний датчик фіксує 410 мг/л Cl⁻ при нормі ≤ 250 мг/л — саме ця вода спричиняє засолення поля.',
          equation: 'Ag⁺ + Cl⁻ → AgCl↓ (Cl⁻ = 410 мг/л)',
          measuredParam: {
            key: 'chlorides',
            label: 'Хлориди у воді (Cl⁻)',
            valueText: '410 мг/л (норма ≤ 250!)',
            status: 'critical',
          },
        },
        na2co3: {
          liquidColor: 'rgba(248, 250, 252, 0.9)',
          effect: 'precipitate-white',
          shortText: '11,2 ммоль-екв/л (дуже тверда!)',
          tone: 'precipitate',
          desc: 'Утворюється рясний білий осад CaCO₃↓ / MgCO₃↓! Загальна твердість становить 11,2 ммоль-екв/л при нормі ≤ 7,0 — вода дуже тверда.',
          equation: 'Ca²⁺ + CO₃²⁻ → CaCO₃↓; Mg²⁺ + CO₃²⁻ → MgCO₃↓ (11,2 ммоль-екв/л)',
          measuredParam: {
            key: 'hardness',
            label: 'Твердість води',
            valueText: '11,2 ммоль-екв/л (норма ≤ 7,0!)',
            status: 'critical',
          },
        },
        nitrate: {
          liquidColor: 'rgba(224, 242, 254, 0.5)',
          effect: 'none',
          shortText: 'NO₃⁻ = 14 мг/л (норма)',
          tone: 'ok',
          desc: 'Забарвлення практично не змінюється (14 мг/л за орієнтира ≤ 45 мг/л). За цим модельним показником перевищення не виявлено.',
          equation: 'NO₃⁻ = 14 мг/л (у межах орієнтира)',
          measuredParam: {
            key: 'nitrates',
            label: 'Нітрати у воді (NO₃⁻)',
            valueText: '14 мг/л (норма ≤ 45)',
            status: 'ok',
          },
        },
      },
    },
    calcTasks: [
      {
        id: 'c1',
        title: '1. Розрахунок маси гіпсу для хімічної меліорації',
        prompt:
          'Для гіпсування солонцюватого ґрунту дослідної ділянки потрібно внести 25 моль гіпсу CaSO₄·2H₂O (M = 172 г/моль). Обчисліть масу гіпсу (у кілограмах).',
        formulaHint: 'm = n · M = 25 · 172 (у грамах), потім поділіть на 1000, щоб отримати кілограми.',
        unit: 'кг',
        expectedValue: 4.3,
        tolerance: 0.05,
        solutionText: 'm = 25 · 172 = 4300 г = 4,3 кг.',
      },
      {
        id: 'c2',
        title: '2. Надлишок хлоридів у поливній воді',
        prompt:
          'Виміряна концентрація хлорид-йонів Cl⁻ у свердловині В-27 становить 410 мг/л, тоді як безпечна межа для зрошення — 250 мг/л. На скільки мг/л перевищено норму?',
        formulaHint: 'ΔC = C(виміряна) − C(норма) = 410 − 250.',
        unit: 'мг/л',
        expectedValue: 160,
        tolerance: 1,
        solutionText: '410 − 250 = 160 мг/л надлишку Cl⁻.',
      },
      {
        id: 'c3',
        title: '3. Пом’якшення твердої води кальцинованою содою',
        prompt:
          'Для усунення 5 моль йонів Ca²⁺ у резервуарі води за рівнянням Ca²⁺ + CO₃²⁻ → CaCO₃↓ додають натрій карбонат Na₂CO₃ (M = 106 г/моль). Обчисліть необхідну масу Na₂CO₃ (у грамах).',
        formulaHint: 'За рівнянням n(Na₂CO₃) = n(Ca²⁺) = 5 моль; m = n · M.',
        unit: 'г',
        expectedValue: 530,
        tolerance: 2,
        solutionText: 'n(Na₂CO₃) = 5 моль; m = 5 · 106 = 530 г.',
      },
    ],
    interpretationTasks: [
      {
        id: 'i1',
        prompt: '1. Основний агрохімічний діагноз ґрунту на ділянці № 27:',
        options: [
          {
            id: 'alkaline-saline',
            label: 'Лужний (pH 8,6), висококарбонатний ґрунт із вираженим хлоридним засоленням',
            correct: true,
            feedback: 'Правильно: pH 8,6, бурхливе скипання з HCl і рясний осад AgCl↓ підтверджують лужний засолений ґрунт.',
          },
          {
            id: 'acid',
            label: 'Сильнокислий підзолистий ґрунт, що потребує вапнування',
            correct: false,
            feedback: 'Вапнування (CaCO₃) у лужному карбонатному ґрунті лише погіршить ситуацію!',
          },
          {
            id: 'nitrate-soil',
            label: 'Нейтральний ґрунт із критичним нітратним перевантаженням',
            correct: false,
            feedback: 'Нітрат-тест показав норму, а основні відхилення — pH 8,6 та хлориди.',
          },
        ],
      },
      {
        id: 'i2',
        prompt: '2. Оцінка якості артезіанської води зі свердловини В-27:',
        options: [
          {
            id: 'hard-chloride',
            label: 'Вода дуже тверда (11,2 ммоль-екв/л) і має перевищення хлоридів (410 мг/л); без опріснення чи розбавлення викликає вторинне засолення ґрунту',
            correct: true,
            feedback: 'Точно! Саме полив цією водою пояснює появу білої сольової кірки на полі.',
          },
          {
            id: 'good',
            label: 'Вода повністю придатна для необмеженого зрошення кукурудзи',
            correct: false,
            feedback: 'І твердість (11,2), і хлориди (410 мг/л) суттєво перевищують норми зрошення.',
          },
          {
            id: 'nitrate-bad',
            label: 'Головна небезпека води — надлишок нітратів (понад 45 мг/л)',
            correct: false,
            feedback: 'У свердловині В-27 нітрати становлять лише 14 мг/л (у нормі).',
          },
        ],
      },
      {
        id: 'i3',
        prompt: '3. Оптимальний план меліорації для поля № 27:',
        options: [
          {
            id: 'gypsum-drainage',
            label: 'Провести гіпсування ґрунту (CaSO₄·2H₂O), промивання із дренажем та перейти на альтернативне прісне джерело або змішування/опріснення поливної води',
            correct: true,
            feedback: 'Методично бездоганно: гіпс витісняє обмінний Na⁺, знижує лужність, а зміна води зупиняє засолення.',
          },
          {
            id: 'liming',
            label: 'Провести вапнування ґрунту вапняком CaCO₃ та збільшити норму поливу тією самою водою',
            correct: false,
            feedback: 'Вапнування підвищить лужність, а додатковий полив мінералізованою водою посилить засолення.',
          },
          {
            id: 'only-fertilizer',
            label: 'Внести потрійну дозу амонійної селітри без зміни режиму зрошення',
            correct: false,
            feedback: 'Додаткові солі добрив лише підвищать осмотичний тиск ґрунтового розчину.',
          },
        ],
      },
    ],
    modelConclusion:
      'За результатами досліджень поля № 27 виявлено лужну реакцію ґрунту (pH 8,6), високу карбонатність і хлоридне засолення. Артезіанська вода свердловини В-27 є дуже твердою (11,2 ммоль-екв/л) і містить 410 мг/л хлоридів (+160 мг/л понад норму), що є причиною вторинного засолення. Рекомендовано гіпсування ґрунту (4,3 кг CaSO₄·2H₂O на 25 моль обмінного комплексу), облаштування дренажу та заміну або попереднє пом’якшення/опріснення поливної води.',
  },
};

export function getAgroProtocolWarning(prev: AgroReagentKey, next: AgroReagentKey): string {
  if (prev === next) {
    return `У цій пробірці вже проведено пробу «${AGRO_REAGENT_LABELS[prev]}». Щоб виконати інший тест без похибок, натисніть «Взяти чисту пробірку».`;
  }
  if ((prev === 'hcl' && next === 'agno3') || (prev === 'agno3' && next === 'hcl')) {
    return 'HCl містить власні хлорид-йони Cl⁻! Змішування HCl і AgNO₃ миттєво дасть хибний білий осад AgCl↓, навіть якщо у зразку хлоридів немає! Візьміть чисту пробірку.';
  }
  if ((prev === 'hcl' && next === 'na2co3') || (prev === 'na2co3' && next === 'hcl')) {
    return 'HCl і Na₂CO₃ реагують між собою (2HCl + Na₂CO₃ → 2NaCl + H₂O + CO₂↑), створюючи хибне виділення газу! Візьміть чисту пробірку.';
  }
  if ((prev === 'indicator' && next !== 'indicator') || next === 'indicator') {
    return 'Індикатор слід додавати лише до чистого незміненого зразка, інакше ви виміряєте pH доданого реагенту (кислоти чи соди), а не ґрунту чи води! Візьміть чисту пробірку.';
  }
  return `У пробірці вже міститься «${AGRO_REAGENT_LABELS[prev]}». Додавання «${AGRO_REAGENT_LABELS[next]}» спотворить результати аналізу. Натисніть «Взяти чисту пробірку».`;
}
