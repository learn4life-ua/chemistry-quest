export type AgroScenarioId = 'polissia' | 'forest' | 'steppe';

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
    formula: 'pH',
    purpose: 'Визначення кислотності чи лужності середовища',
  },
  {
    key: 'hcl',
    label: 'Хлоридна кислота (розбавлена)',
    formula: 'HCl (розб.)',
    purpose: 'Якісна проба на карбонати (CO₃²⁻ → CO₂↑)',
  },
  {
    key: 'agno3',
    label: 'Проба на Cl⁻: AgNO₃ після HNO₃',
    formula: 'AgNO₃ (водн.)',
    purpose: 'Підкислення окремої проби HNO₃ у симуляторі; AgNO₃ виявляє Cl⁻; концентрація з окремого протоколу',
  },
  {
    key: 'na2co3',
    label: 'Розчин натрій карбонату',
    formula: 'Na₂CO₃ (водн.)',
    purpose: 'Якісна проба на йони твердості; окремий результат комплексонометрії',
  },
  {
    key: 'nitrate',
    label: 'Модельний колориметричний нітрат-тест',
    formula: 'умовна шкала NO₃⁻',
    purpose: 'Умовна синя шкала симулятора; окремий калібрований кількісний результат',
  },
];

export const AGRO_REAGENT_LABELS: Record<AgroReagentKey, string> = {
  indicator: 'Універсальний індикатор (pH)',
  hcl: 'HCl (розб.)',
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
      phRange: 'pH 6,0–7,0 (умовний орієнтир)',
      hardnessMax: '≤ 7,0 ммоль-екв/л (умовний орієнтир)',
      nitratesMax: '≤ 45 мг/л (орієнтир сценарію)',
      chloridesMax: '≤ 250 мг/л (умовний орієнтир)',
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
            label: 'pH 6,0–7,0 (умовний орієнтир)',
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
            explanation: 'Нітроген сполук органічних відходів може переходити в нітрати внаслідок мінералізації та нітрифікації, що легко вимиваються у неглибокі колодязі.',
          },
          {
            id: 'b',
            label: 'Засолення через вплив морської води',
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
        explanation: 'Індикатор дає приблизний pH; точне модельне значення отримано pH-метром.',
      },
      {
        id: 'm2',
        goal: 'Перевірити наявність природних карбонатів (CaCO₃) у зразку ґрунту',
        correctReagent: 'hcl',
        explanation: 'розбавлена HCl реагує з карбонатами з характерним «скипанням» — виділенням CO₂↑.',
      },
      {
        id: 'm3',
        goal: 'Виявити нітратне забруднення (NO₃⁻) у колодязній воді',
        correctReagent: 'nitrate',
        explanation: 'Колориметрична проба виявляє нітрати; кількісний результат потребує калібрування.',
      },
      {
        id: 'm4',
        goal: 'Оцінити твердість поливної води (вміст йонів Ca²⁺ та Mg²⁺)',
        correctReagent: 'na2co3',
        explanation: 'Карбонат-йони утворюють осад із Ca²⁺ та сполуки Mg²⁺ залежно від умов. Це якісна проба; загальну твердість визначають комплексонометрично.',
      },
    ],
    reactions: {
      soil: {
        indicator: {
          liquidColor: 'rgba(249, 115, 22, 0.62)',
          effect: 'indicator',
          shortText: 'pH 4,8 (кислий)',
          tone: 'acid',
          desc: 'Універсальний індикатор набув оранжево-червоного забарвлення. Показник pH-метра: 4,8 — ґрунт кислий, значно нижче орієнтира для озимої пшениці (6,0–7,0)!',
          equation: 'Ґрунтова витяжка: підвищена концентрація [H⁺], pH = 4,8',
          measuredParam: {
            key: 'ph',
            label: 'Кислотність ґрунту (pH)',
            valueText: '4,8 (орієнтир 6,0–7,0)',
            status: 'critical',
          },
        },
        hcl: {
          liquidColor: 'rgba(226, 232, 240, 0.55)',
          effect: 'none',
          shortText: 'Не скипає (карбонати не виявлено)',
          tone: 'neutral',
          desc: 'Після додавання розбавленої HCl бульбашки CO₂ не виділяються («скипання» відсутнє). Карбонати не виявлено в межах чутливості якісної проби.',
          equation: 'Видимого виділення CO₂ не спостерігається',
          measuredParam: {
            key: 'carbonates',
            label: 'Карбонати у ґрунті',
            valueText: 'Не виявлено якісною пробою',
            status: 'warning',
          },
        },
        agno3: {
          liquidColor: 'rgba(226, 232, 240, 0.68)',
          effect: 'precipitate-light',
          shortText: 'Слабка опалесценція (орієнтир)',
          tone: 'ok',
          desc: 'Ледь помітна опалесценція після підкислення HNO₃ указує на наявність хлоридів. Ступінь засолення не визначено.',
          equation: 'Ag⁺ + Cl⁻ → AgCl↓',
          measuredParam: {
            key: 'chlorides',
            label: 'Хлориди у ґрунті',
            valueText: 'Якісно виявлено',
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
          desc: 'Слабке модельне забарвлення нітрат-тесту. Для висновку про живлення потрібний кількісний аналіз.',
          equation: 'Якісна колориметрична ознака',
        },
      },
      water: {
        indicator: {
          liquidColor: 'rgba(74, 222, 128, 0.55)',
          effect: 'indicator',
          shortText: 'pH 6,9 (майже нейтральна)',
          tone: 'ok',
          desc: 'Універсальний індикатор має зелений колір (pH = 6,9). Реакція поливної води близька до нейтральної, відповідає орієнтиру.',
          equation: 'Поливна вода В-14: pH = 6,9 (майже нейтральне середовище)',
          measuredParam: {
            key: 'ph',
            label: 'pH поливної води',
            valueText: '6,9 (орієнтир 6,5–8,0)',
            status: 'ok',
          },
        },
        hcl: {
          liquidColor: 'rgba(224, 242, 254, 0.45)',
          effect: 'none',
          shortText: 'Без змін',
          tone: 'neutral',
          desc: 'Видимого виділення газу немає; це не виключає розчинених гідрогенкарбонатів.',
          equation: 'Видимого CO₂ не спостерігається',
        },
        agno3: {
          liquidColor: 'rgba(226, 232, 240, 0.65)',
          effect: 'precipitate-light',
          shortText: 'Cl⁻ = 32 мг/л (орієнтир)',
          tone: 'ok',
          desc: 'Легка опалесценція. Окремий модельний результат аргентометрії: 32 мг/л Cl⁻, нижче умовного орієнтира 250 мг/л.',
          equation: 'Ag⁺ + Cl⁻ → AgCl↓',
          measuredParam: {
            key: 'chlorides',
            label: 'Хлориди у воді (Cl⁻)',
            valueText: '32 мг/л (орієнтир ≤ 250)',
            status: 'ok',
          },
        },
        na2co3: {
          liquidColor: 'rgba(224, 242, 254, 0.52)',
          effect: 'precipitate-light',
          shortText: '2,4 ммоль-екв/л (модельні дані)',
          tone: 'ok',
          desc: 'Слабке помутніння. Окремий модельний результат комплексонометричного титрування: 2,4 ммоль-екв/л. Один показник не визначає придатність води.',
          equation: 'Ca²⁺ + CO₃²⁻ → CaCO₃↓ (приклад реакції)',
          measuredParam: {
            key: 'hardness',
            label: 'Твердість води',
            valueText: '2,4 ммоль-екв/л (орієнтир ≤ 7,0)',
            status: 'ok',
          },
        },
        nitrate: {
          liquidColor: 'rgba(30, 58, 138, 0.85)',
          effect: 'blue-ring',
          shortText: 'NO₃⁻ = 78 мг/л (перевищення!)',
          tone: 'nitrate-high',
          desc: 'Інтенсивне темно-синє забарвлення! Окремий модельний калібрований аналіз показує 78 мг/л нітратів (NO₃⁻) за орієнтира ≤ 45 мг/л — виявлено підвищений вміст нітратів; джерело потребує окремої перевірки.',
          equation: 'Якісна колориметрична ознака; 78 мг/л - окремий кількісний результат',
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
          'В умовній стехіометричній задачі для нейтралізації 40 моль йонів H⁺ використовують чистий вапняк CaCO₃ (M = 100 г/моль) за рівнянням: CaCO₃ + 2H⁺ → Ca²⁺ + H₂O + CO₂↑. Обчисліть необхідну масу CaCO₃ (у кілограмах).',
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
            label: 'Кислий ґрунт (pH 4,8); карбонати якісною пробою не виявлено',
            correct: true,
            feedback: 'Точно: pH 4,8 підтверджує кислу реакцію; відсутність видимого газу означає, що карбонати не виявлено цим методом.',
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
            label: 'Вода майже нейтральна, твердість 2,4 ммоль-екв/л, але підвищені нітрати (78 мг/л — у 1,7 раза вище орієнтира); потребує додаткової оцінки перед використанням',
            correct: true,
            feedback: 'Правильно! Ви точно поєднали дані про нормальний pH/твердість із критичним перевищенням NO₃⁻.',
          },
          {
            id: 'too-hard',
            label: 'Головна проблема води — надмірна твердість і високий вміст хлоридів',
            correct: false,
            feedback: 'Твердість 2,4 ммоль-екв/л не перевищує орієнтир; основне виявлене відхилення - нітрати.',
          },
          {
            id: 'clean',
            label: 'Вода абсолютно чиста за всіма дослідженими показниками',
            correct: false,
            feedback: 'Окремий модельний калібрований аналіз дав 78 мг/л за орієнтира 45 мг/л.',
          },
        ],
      },
      {
        id: 'i3',
        prompt: '3. Першочерговий комплекс рекомендацій для господарства:',
        options: [
          {
            id: 'lime-and-sanitation',
            label: 'Уточнити потребу у вапнуванні за буферною кислотністю; перевірити можливе забруднення від ферми та спланувати збалансоване живлення',
            correct: true,
            feedback: 'Рішення спирається на дані та передбачає перевірку причин, а не припускає їх доведеними.',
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
      'За результатами агрохімічної експертизи ділянки № 14 встановлено кислу реакцію ґрунту (pH 4,8) та відсутність видимих ознак карбонатів (CaCO₃), що може бути одним із чинників пригнічення пшениці. У поливному колодязі В-14 виявлено перевищення орієнтира для нітратів у 1,7 раза (78 мг/л за орієнтира ≤ 45 мг/л). Можливим джерелом є інфільтрація стоків ферми, що потребує підтвердження. Доцільність і дозу вапнування визначають після агрохімічного аналізу. 2,0 кг CaCO₃ - відповідь умовної задачі, не польова доза. Розглянути гідроізоляцію гноєсховища ферми та збалансоване внесення азотних добрив із урахуванням вмісту N (35% у NH₄NO₃).',
  },

  steppe: {
    id: 'steppe',
    code: 'АГРО-27',
    region: 'Причорномор’я · Ділянка № 27',
    title: 'Лужний ґрунт і ризик вторинного засолення',
    plotName: 'Поле № 27 (темно-каштановий ґрунт)',
    cropName: 'Кукурудза на зерно',
    cropRequirements: {
      phRange: 'pH 6,0–7,2 (умовний орієнтир)',
      hardnessMax: '≤ 7,0 ммоль-екв/л (умовний орієнтир)',
      nitratesMax: '≤ 45 мг/л (умовний орієнтир)',
      chloridesMax: '≤ 250 мг/л (орієнтир сценарію)',
    },
    fieldSummary:
      'Після трьох сезонів інтенсивного поливу артезіанською водою на поверхні ґрунту почала з’являтися білувата сольова кірка, ґрунт ущільнився, а листки кукурудзи демонструють крайовий опік і хлороз. Необхідно перевірити ґрунт і воду на засолення, лужність і твердість.',
    soilPassport: {
      type: 'Темно-каштановий; солонцюватість потребує перевірки',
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
        prompt: 'Який показник слід виміряти, щоб перевірити загальне засолення ґрунту?',
        options: [
          {
            id: 'a',
            label: 'Електропровідність ґрунтової витяжки (EC)',
            correct: true,
            explanation: 'Електропровідність характеризує сумарний вміст розчинних солей; для уточнення потрібен також їх склад.',
          },
          {
            id: 'b',
            label: 'Лише концентрацію нітратів',
            correct: false,
            explanation: 'Один йон не характеризує загальне засолення.',
          },
          {
            id: 'c',
            label: 'Лише температуру поливної води',
            correct: false,
            explanation: 'Температура не встановлює вміст розчинних солей.',
          },
        ],
      },
    ],
    methodTasks: [
      {
        id: 'm1',
        goal: 'Визначити реакцію середовища (pH) ґрунту та води',
        correctReagent: 'indicator',
        explanation: 'Індикатор орієнтовно показує реакцію, калібрований pH-метр дає числовий результат. pH і титрована лужність не тотожні.',
      },
      {
        id: 'm2',
        goal: 'Виявити хлорид-йони (Cl⁻) у ґрунтовій витяжці та воді',
        correctReagent: 'agno3',
        explanation: 'Окрему пробу підкислюють HNO₃; йони Ag⁺ утворюють із Cl⁻ білий осад AgCl↓. Це якісний тест.',
      },
      {
        id: 'm3',
        goal: 'Встановити карбонатність ґрунту (CO₃²⁻)',
        correctReagent: 'hcl',
        explanation: 'розбавлена HCl спричиняє бурхливе виділення вуглекислого газу CO₂↑ за наявності карбонатів.',
      },
      {
        id: 'm4',
        goal: 'Перевірити твердість артезіанської води (Ca²⁺, Mg²⁺)',
        correctReagent: 'na2co3',
        explanation: 'Na₂CO₃ може утворювати осади з йонами твердості; кількісний результат визначають окремим комплексонометричним титруванням.',
      },
    ],
    reactions: {
      soil: {
        indicator: {
          liquidColor: 'rgba(13, 148, 136, 0.68)',
          effect: 'indicator',
          shortText: 'pH 8,6 (лужний!)',
          tone: 'alkaline',
          desc: 'Універсальний індикатор став синьо-зеленим. Показник pH-метра: 8,6 — ґрунт лужний, значно вище орієнтира для кукурудзи (6,0–7,2)!',
          equation: 'Гідроліз карбонатів може зумовлювати лужне середовище (pH = 8,6)',
          measuredParam: {
            key: 'ph',
            label: 'Кислотність ґрунту (pH)',
            valueText: '8,6 (орієнтир 6,0–7,2)',
            status: 'critical',
          },
        },
        hcl: {
          liquidColor: 'rgba(224, 242, 254, 0.55)',
          effect: 'gas',
          shortText: 'Бурхливе скипання CO₂↑',
          tone: 'gas',
          desc: 'Зразок ґрунту бурхливо «скипає» з рясним виділенням бульбашок CO₂↑ — виявлено карбонати у зразку ґрунту; інтенсивність реакції не є точним виміром їх вмісту.',
          equation: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑',
          measuredParam: {
            key: 'carbonates',
            label: 'Карбонати у ґрунті',
            valueText: 'Виявлено (бурхливе CO₂↑)',
            status: 'warning',
          },
        },
        agno3: {
          liquidColor: 'rgba(241, 245, 249, 0.9)',
          effect: 'precipitate-white',
          shortText: 'Рясний білий осад AgCl↓',
          tone: 'precipitate',
          desc: 'Миттєво утворюється рясний білий сирнистий осад AgCl↓! Виявлено хлорид-йони; ступінь засолення потребує кількісного аналізу.',
          equation: 'Ag⁺ + Cl⁻ → AgCl↓ (білий сирнистий)',
          measuredParam: {
            key: 'chlorides',
            label: 'Хлориди у ґрунті',
            valueText: 'Якісно виявлено; ступінь засолення не визначено',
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
          shortText: 'Слабка колориметрична ознака',
          tone: 'ok',
          desc: 'Забарвлення слабке; без кількісних даних оцінку накопичення не робимо.',
          equation: 'Якісна колориметрична ознака',
        },
      },
      water: {
        indicator: {
          liquidColor: 'rgba(20, 184, 166, 0.58)',
          effect: 'indicator',
          shortText: 'pH 7,8 (слаболужна)',
          tone: 'alkaline',
          desc: 'Індикатор має бірюзово-зелений відтінок (pH = 7,8) — вода слаболужна, у межах умовного діапазону pH води 6,5–8,0.',
          equation: 'Артезіанська вода В-27: pH = 7,8',
          measuredParam: {
            key: 'ph',
            label: 'pH поливної води',
            valueText: '7,8 (слаболужна)',
            status: 'ok',
          },
        },
        hcl: {
          liquidColor: 'rgba(224, 242, 254, 0.5)',
          effect: 'gas',
          shortText: 'Дрібні бульбашки CO₂↑',
          tone: 'gas',
          desc: 'Виділяються дрібні бульбашки CO₂↑ — можлива наявність гідрогенкарбонатів. Для визначення карбонатної твердості потрібні окремі вимірювання.',
          equation: 'HCO₃⁻ + H⁺ → H₂O + CO₂↑',
        },
        agno3: {
          liquidColor: 'rgba(241, 245, 249, 0.92)',
          effect: 'precipitate-white',
          shortText: 'Cl⁻ = 410 мг/л (перевищення!)',
          tone: 'precipitate',
          desc: 'Випадає рясний білий сирнистий осад AgCl↓! Окремий модельний результат аргентометрії: 410 мг/л Cl⁻, вище умовного орієнтира 250 мг/л. Це ознака ризику, а не доказ єдиної причини.',
          equation: 'Ag⁺ + Cl⁻ → AgCl↓ (Cl⁻ = 410 мг/л)',
          measuredParam: {
            key: 'chlorides',
            label: 'Хлориди у воді (Cl⁻)',
            valueText: '410 мг/л (орієнтир ≤ 250!)',
            status: 'critical',
          },
        },
        na2co3: {
          liquidColor: 'rgba(248, 250, 252, 0.9)',
          effect: 'precipitate-white',
          shortText: '11,2 ммоль-екв/л (дуже тверда!)',
          tone: 'precipitate',
          desc: 'Утворюється білий осад (зокрема CaCO₃); склад сполук Магнію залежить від умов. Окремий модельний результат комплексонометричного титрування: 11,2 ммоль-екв/л, вище умовного орієнтира 7,0.',
          equation: 'Ca²⁺ + CO₃²⁻ → CaCO₃↓ (приклад реакції)',
          measuredParam: {
            key: 'hardness',
            label: 'Твердість води',
            valueText: '11,2 ммоль-екв/л (орієнтир ≤ 7,0!)',
            status: 'critical',
          },
        },
        nitrate: {
          liquidColor: 'rgba(224, 242, 254, 0.5)',
          effect: 'none',
          shortText: 'NO₃⁻ = 14 мг/л (орієнтир)',
          tone: 'ok',
          desc: 'Забарвлення практично не змінюється (14 мг/л за орієнтира ≤ 45 мг/л). За цим модельним показником перевищення не виявлено.',
          equation: 'NO₃⁻ = 14 мг/л (у межах орієнтира)',
          measuredParam: {
            key: 'nitrates',
            label: 'Нітрати у воді (NO₃⁻)',
            valueText: '14 мг/л (орієнтир ≤ 45)',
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
          'В умовній стехіометричній задачі задано 25 моль гіпсу CaSO₄·2H₂O (M = 172 г/моль). Обчисліть масу гіпсу (у кілограмах).',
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
          'Виміряна концентрація хлорид-йонів Cl⁻ у свердловині В-27 становить 410 мг/л, тоді як умовний орієнтир сценарію - 250 мг/л. На скільки мг/л перевищено орієнтир?',
        formulaHint: 'ΔC = C(виміряна) − C(орієнтир) = 410 − 250.',
        unit: 'мг/л',
        expectedValue: 160,
        tolerance: 1,
        solutionText: '410 − 250 = 160 мг/л надлишку Cl⁻.',
      },
      {
        id: 'c3',
        title: '3. Пом’якшення твердої води кальцинованою содою',
        prompt:
          'В умовній задачі для осадження 5 моль йонів Ca²⁺ за рівнянням Ca²⁺ + CO₃²⁻ → CaCO₃↓ додають натрій карбонат Na₂CO₃ (M = 106 г/моль). Обчисліть необхідну масу Na₂CO₃ (у грамах).',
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
            label: 'Лужний ґрунт (pH 8,6); виявлено карбонати й хлориди. Є ризик засолення, потрібні кількісні дані',
            correct: true,
            feedback: 'Правильно: pH 8,6, бурхливе скипання з HCl і рясний осад AgCl↓ вказують на лужне середовище, карбонати та хлориди.',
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
            feedback: 'pH 8,6 не є нейтральним; наявні докази карбонатів і хлоридів.',
          },
        ],
      },
      {
        id: 'i2',
        prompt: '2. Оцінка якості артезіанської води зі свердловини В-27:',
        options: [
          {
            id: 'hard-chloride',
            label: 'Вода дуже тверда (11,2 ммоль-екв/л) і має перевищення хлоридів (410 мг/л); є ризик вторинного засолення, потрібна комплексна оцінка',
            correct: true,
            feedback: 'Ці дані підтримують гіпотезу про ризик засолення, але не доводять єдину причину.',
          },
          {
            id: 'good',
            label: 'Вода повністю придатна для необмеженого зрошення кукурудзи',
            correct: false,
            feedback: 'І твердість (11,2), і хлориди (410 мг/л) суттєво перевищують умовні орієнтири сценарію.',
          },
          {
            id: 'nitrate-bad',
            label: 'Головна небезпека води — надлишок нітратів (понад 45 мг/л)',
            correct: false,
            feedback: 'Досліджені відхилення - хлориди та твердість. Нітратне перевищення не підтверджено.',
          },
        ],
      },
      {
        id: 'i3',
        prompt: '3. Оптимальний план меліорації для поля № 27:',
        options: [
          {
            id: 'gypsum-drainage',
            label: 'Уточнити солонцюватість за обмінним натрієм; за підтвердження розглянути гіпсування, дренаж і зміну джерела поливної води',
            correct: true,
            feedback: 'Гіпсування обґрунтовують за солонцюватістю та розрахунком потреби в кальції, а не лише за pH.',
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
      'За результатами досліджень поля № 27 виявлено лужну реакцію ґрунту (pH 8,6), наявність карбонатів і хлоридів; встановлено ризик засолення. Артезіанська вода свердловини В-27 є дуже твердою (11,2 ммоль-екв/л) і містить 410 мг/л хлоридів (+160 мг/л понад орієнтир), що вказує на ризик вторинного засолення. Додатковий модельний протокол ECe 5,2 дСм/м підтримує гіпотезу про засолення. Слід уточнити склад солей, обмінний натрій та потребу в меліорації. 4,3 кг гіпсу - відповідь умовної стехіометричної задачі, не польова доза.',
  },
  forest: {
    id: 'forest', code: 'АГРО-53', region: 'Лісостеп · Полтавщина · Ділянка № 53',
    title: 'Чорнозем і живлення соняшнику', plotName: 'Навчальне поле № 53 (чорнозем типовий)', cropName: 'Соняшник',
    cropRequirements: { phRange: 'pH 6,0–7,5 (умовний орієнтир)', hardnessMax: '≤ 7,0 ммоль-екв/л (умовно)', nitratesMax: '≤ 45 мг/л у воді (умовно)', chloridesMax: '≤ 250 мг/л (умовно)' },
    fieldSummary: 'На умовному полі Полтавщини соняшник росте нерівномірно, нижні листки частини рослин жовтіють. Ознака неспецифічна: причиною може бути живлення, волога або інший стрес. Перевірте реакцію ґрунту, наявність карбонатів, модельний показник нітратного азоту та воду. За додатковим модельним лабораторним протоколом рухомий фосфор 120 мг P₂O₅/кг (умовний орієнтир ≥100), обмінний калій 150 мг K₂O/кг (умовний орієнтир ≥120); обидва показники достатні лише за умовами задачі.',
    soilPassport: { type: 'Чорнозем типовий, суглинковий', appearance: 'Темний, грудкувато-зернистий, гумусовий горизонт', moisture: '19,2%', depth: '0–20 см (орний шар)' },
    waterPassport: { source: 'Умовна свердловина В-53', appearance: 'Прозора, без видимих домішок', temp: '13,0 °C', nearbyObject: 'Лісосмуга й поле соняшнику' },
    screeningQuestions: [
      {id:'q1',prompt:'Чи достатньо пожовтіння листків для діагнозу нестачі азоту?',options:[{id:'a',label:'Так, колір листя завжди визначає причину',correct:false,explanation:'Ознака неспецифічна.'},{id:'b',label:'Ні, потрібні аналіз ґрунту та додаткові спостереження',correct:true,explanation:'Візуальна ознака лише формує гіпотезу.'},{id:'c',label:'Потрібно одразу вапнувати',correct:false,explanation:'Спершу необхідно виміряти pH.'}]},
      {id:'q2',prompt:'Що доречно перевірити перед рішенням про підживлення?',options:[{id:'a',label:'Доступність елементів живлення та реакцію ґрунту',correct:true,explanation:'Потрібні дані про живлення і pH.'},{id:'b',label:'Лише колір води',correct:false,explanation:'Прозорість не показує концентрацію йонів.'},{id:'c',label:'Лише температуру повітря',correct:false,explanation:'Це не замінює агрохімічного аналізу.'}]}
    ],
    methodTasks: [
      {id:'m1',goal:'Визначити pH ґрунту та води',correctReagent:'indicator',explanation:'Індикатор показує приблизне значення, pH-метр - модельне числове.'},
      {id:'m2',goal:'Перевірити наявність карбонатів у ґрунті',correctReagent:'hcl',explanation:'Виділення CO₂ є якісною ознакою карбонатів.'},
      {id:'m3',goal:'Оцінити наявність нітратів у ґрунтовій витяжці та воді',correctReagent:'nitrate',explanation:'Колориметрична проба та окремі калібровані модельні дані.'},
      {id:'m4',goal:'Перевірити йони твердості у воді',correctReagent:'na2co3',explanation:'Якісна проба з карбонатом; числовий результат отримано окремим титруванням.'}
    ],
    reactions:{
      soil:{
        indicator:{liquidColor:'rgba(74,222,128,.58)',effect:'indicator',shortText:'pH 6,8',tone:'ok',desc:'Зелений відтінок індикатора. Модельний pH-метр: 6,8.',equation:'pH = 6,8',measuredParam:{key:'ph',label:'pH ґрунту',valueText:'6,8',status:'ok'}},
        hcl:{liquidColor:'rgba(226,232,240,.55)',effect:'none',shortText:'Без видимого газу',tone:'neutral',desc:'У окремій пробі ґрунту видимої реакції не спостерігається; карбонати не виявлено в межах чутливості.',equation:'Видимого CO₂ не спостерігається',measuredParam:{key:'carbonates',label:'Карбонати',valueText:'Не виявлено',status:'ok'}},
        agno3:{liquidColor:'rgba(226,232,240,.6)',effect:'precipitate-light',shortText:'Слабке помутніння',tone:'neutral',desc:'Можлива невелика кількість хлоридів. Проба якісна.',equation:'Ag⁺ + Cl⁻ → AgCl↓'},
        na2co3:{liquidColor:'rgba(226,232,240,.6)',effect:'precipitate-light',shortText:'Легке помутніння',tone:'neutral',desc:'Можливий осад карбонатів кальцію. Це не тест забезпеченості азотом.',equation:'Ca²⁺ + CO₃²⁻ → CaCO₃↓'},
        nitrate:{liquidColor:'rgba(191,219,254,.6)',effect:'none',shortText:'NO₃-N: 8 мг/кг',tone:'neutral',desc:'Слабка колориметрична ознака. Окремий модельний калібрований аналіз: 8 мг N/кг сухого ґрунту у формі нітратів (NO₃-N), орієнтир задачі - 15 мг/кг. Не плутайте масу N і NO₃⁻.',equation:'Модельний числовий результат NO₃-N: 8 мг/кг',measuredParam:{key:'nitrates',label:'Нітратний азот ґрунту (NO₃-N)',valueText:'8 мг/кг (умовний орієнтир 15)',status:'warning'}}
      },
      water:{
        indicator:{liquidColor:'rgba(74,222,128,.55)',effect:'indicator',shortText:'pH 7,1',tone:'ok',desc:'Зелений індикатор. Модельний pH-метр: 7,1.',equation:'pH = 7,1',measuredParam:{key:'ph',label:'pH води',valueText:'7,1',status:'ok'}},
        hcl:{liquidColor:'rgba(224,242,254,.45)',effect:'none',shortText:'Без видимих змін',tone:'neutral',desc:'Помітного газовиділення немає.',equation:'Видимого CO₂ не спостерігається'},
        agno3:{liquidColor:'rgba(226,232,240,.6)',effect:'precipitate-light',shortText:'Слабка опалесценція',tone:'ok',desc:'Якісна ознака хлоридів. Окремий модельний аналіз: 42 мг/л.',equation:'Ag⁺ + Cl⁻ → AgCl↓',measuredParam:{key:'chlorides',label:'Хлориди води',valueText:'42 мг/л',status:'ok'}},
        na2co3:{liquidColor:'rgba(226,232,240,.6)',effect:'precipitate-light',shortText:'4,0 ммоль-екв/л',tone:'ok',desc:'Помутніння; окремий модельний результат комплексонометрії: 4,0 ммоль-екв/л.',equation:'Ca²⁺ + CO₃²⁻ → CaCO₃↓',measuredParam:{key:'hardness',label:'Твердість води',valueText:'4,0 ммоль-екв/л',status:'ok'}},
        nitrate:{liquidColor:'rgba(191,219,254,.55)',effect:'none',shortText:'NO₃⁻: 18 мг/л',tone:'ok',desc:'Слабка колориметрична ознака. Окремий калібрований модельний результат: 18 мг/л NO₃⁻.',equation:'NO₃⁻: 18 мг/л',measuredParam:{key:'nitrates',label:'Нітрати води',valueText:'18 мг/л',status:'ok'}}
      }
    },
    calcTasks:[
      {id:'c1',title:'1. Дефіцит до умовного орієнтира',prompt:'У ґрунті 8 мг/кг NO₃-N, умовний орієнтир задачі 15 мг/кг. Яка різниця?',formulaHint:'Δ = 15 − 8',unit:'мг/кг',expectedValue:7,tolerance:0.05,solutionText:'15 − 8 = 7 мг/кг.'},
      {id:'c2',title:'2. Перерахунок нітратного азоту',prompt:'Перерахуйте 8 мг/кг NO₃-N у масу нітрат-йонів NO₃⁻. M(N)=14, M(NO₃⁻)=62 г/моль. Округліть до десятих.',formulaHint:'8 · 62 / 14',unit:'мг/кг',expectedValue:35.4,tolerance:0.11,solutionText:'8 · 62 / 14 ≈ 35,4 мг/кг NO₃⁻.'},
      {id:'c3',title:'3. Масова частка азоту в карбаміді',prompt:'Обчисліть масову частку Нітрогену в чистому карбаміді CO(NH₂)₂ (M=60 г/моль). Округліть до десятих.',formulaHint:'w(N) = 28 / 60 · 100%',unit:'%',expectedValue:46.7,tolerance:0.11,solutionText:'28 / 60 · 100% ≈ 46,7%.'}
    ],
    interpretationTasks:[
      {id:'i1',prompt:'Що показує аналіз ґрунту?',options:[{id:'a',label:'pH близький до нейтрального, модельний NO₃-N нижче орієнтира',correct:true,feedback:'pH 6,8 та 8 мг/кг NO₃-N.'},{id:'b',label:'Ґрунт сильнокислий',correct:false,feedback:'pH 6,8.'},{id:'c',label:'Доведено засолення',correct:false,feedback:'Таких доказів немає.'}]},
      {id:'i2',prompt:'Що можна сказати про воду?',options:[{id:'a',label:'Перевірені показники не перевищують умовних орієнтирів; потрібна комплексна оцінка',correct:true,feedback:'Модель не підтверджує безпечність реальної води.'},{id:'b',label:'Воду гарантовано можна пити',correct:false,feedback:'Питну безпечність не досліджували.'},{id:'c',label:'Вода є головною доведеною причиною проблеми',correct:false,feedback:'Причинний зв’язок не встановлено.'}]},
      {id:'i3',prompt:'Яке рішення обґрунтоване?',options:[{id:'a',label:'Уточнити азотне живлення за аналізом рослин, ґрунту та планом урожаю; не призначати дозу лише за цим тестом',correct:true,feedback:'Агрохімічні дані є підставою для подальшого обґрунтування.'},{id:'b',label:'Одразу внести потрійну дозу добрив',correct:false,feedback:'Це може спричинити надлишок і втрати.'},{id:'c',label:'Негайно вапнувати',correct:false,feedback:'pH не показує потреби у вапнуванні.'}]}
    ],
    modelConclusion:'У модельному випадку Полтавщини pH ґрунту 6,8, нітратний азот 8 мг/кг нижче умовного орієнтира 15 мг/кг. Це підтримує гіпотезу про недостатнє азотне живлення, але не встановлює причину пожовтіння. Додаткові дані про фосфор і калій та аналіз рослин допоможуть обґрунтувати план добрив. Розрахунки є навчальними, не дозами для реального поля.'
  },

};

// Distinct option ordering makes the regional tasks independent of answer position.
AGRO_SCENARIOS.forest.interpretationTasks.forEach((task, i) => { if(i!==1) task.options.push(task.options.shift()!); });

export function getAgroProtocolWarning(prev: AgroReagentKey, next: AgroReagentKey): string {
  if (prev === next) {
    return `У цій пробірці вже проведено пробу «${AGRO_REAGENT_LABELS[prev]}». Щоб повторити або виконати інший тест без похибок, натисніть «Взяти чисту пробірку».`;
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
