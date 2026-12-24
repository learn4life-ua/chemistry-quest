import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Copy,
  FlaskConical,
  HelpCircle,
  Lock,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  AGRO_REAGENT_LABELS,
  AGRO_REAGENTS,
  AGRO_SCENARIOS,
  AgroReactionResult,
  AgroReagentKey,
  AgroSampleKey,
  AgroScenarioId,
  getAgroProtocolWarning,
} from '../data/agroQuestData';
import { labAudio } from '../utils/labAudio';

type AgroStage = 1 | 2 | 3 | 4 | 5 | 6;

type AgroJournal = Record<AgroSampleKey, Partial<Record<AgroReagentKey, AgroReactionResult>>>;

const STAGES_META: Array<{ id: AgroStage; short: string; title: string }> = [
  { id: 1, short: 'Аналіз даних', title: '1. Аналіз вихідних даних' },
  { id: 2, short: 'Методи', title: '2. Добір методів дослідження' },
  { id: 3, short: 'Експеримент', title: '3. Віртуальні експерименти' },
  { id: 4, short: 'Розрахунки', title: '4. Хімічні розрахунки' },
  { id: 5, short: 'Інтерпретація', title: '5. Інтерпретація результатів' },
  { id: 6, short: 'Підсумки', title: '6. Підсумки експедиції' },
];

const SCENARIO_CARDS: {id: AgroScenarioId; label: string; subtitle: string; alt: string}[] = [
  {id:'polissia', label:'Полісся', subtitle:'Озима пшениця · кислий ґрунт', alt:'Пшеничне поле, піщаний ґрунт і криниця на Поліссі'},
  {id:'forest', label:'Лісостеп · Полтавщина', subtitle:'Соняшник · чорнозем', alt:'Соняшникове поле Полтавщини й темний чорнозем'},
  {id:'steppe', label:'Степ · Причорномор’я', subtitle:'Кукурудза · засолення', alt:'Кукурудзяне поле з білим сольовим нальотом на ґрунті'},
];
const agroImage = (name: string) => `${import.meta.env.BASE_URL}src/assets/images/agro-${name}.webp`;

const TONE_BADGE: Record<AgroReactionResult['tone'], string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  acid: 'bg-orange-100 text-orange-950 border-orange-300',
  alkaline: 'bg-teal-100 text-teal-950 border-teal-300',
  gas: 'bg-sky-100 text-sky-950 border-sky-300',
  precipitate: 'bg-indigo-50 text-indigo-950 border-indigo-300',
  'nitrate-high': 'bg-blue-950 text-blue-50 border-blue-900',
  ok: 'bg-emerald-50 text-emerald-900 border-emerald-300',
};

const PH_BANDS = [
  { label: 'pH 4–5 (кислий)', color: '#EA580C' },
  { label: 'pH ≈ 7 (майже нейтральне)', color: '#16A34A' },
  { label: 'pH 8–9 (лужне)', color: '#0D9488' },
];

function parseNumericInput(raw: string): number {
  const cleaned = raw.trim().replace(',', '.').replace(/\s+/g, '');
  return cleaned && /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(cleaned) ? Number(cleaned) : NaN;
}

export const AgroExpeditionQuest: React.FC = () => {
  const [scenarioId, setScenarioId] = useState<AgroScenarioId>('polissia');
  const [activeStage, setActiveStage] = useState<AgroStage>(1);
  const stageGuideRef = useRef<HTMLDivElement>(null);
  const previousStage = useRef(activeStage);
  useEffect(() => {
    if (previousStage.current !== activeStage) {
      stageGuideRef.current?.scrollIntoView({block: "start", behavior: "instant"});
      previousStage.current = activeStage;
    }
  }, [activeStage]);
  const [completedStages, setCompletedStages] = useState<AgroStage[]>([]);

  // Stage 1: Initial data screening
  const [screeningAnswers, setScreeningAnswers] = useState<Record<string, string>>({});
  const [screeningChecked, setScreeningChecked] = useState<boolean>(false);

  // Stage 2: Method selection
  const [methodAnswers, setMethodAnswers] = useState<Record<string, AgroReagentKey | ''>>({});
  const [methodChecked, setMethodChecked] = useState<boolean>(false);

  // Stage 3: Virtual lab experiments
  const [activeSample, setActiveSample] = useState<AgroSampleKey>('soil');
  const [tubeUsedBy, setTubeUsedBy] = useState<AgroReagentKey | null>(null);
  const [activeReaction, setActiveReaction] = useState<AgroReactionResult | null>(null);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [pouringDrop, setPouringDrop] = useState<boolean>(false);
  const [swappingTube, setSwappingTube] = useState<boolean>(false);
  const [journal, setJournal] = useState<AgroJournal>({ soil: {}, water: {} });
  const [experimentCount, setExperimentCount] = useState<number>(0);
  const [violationsCount, setViolationsCount] = useState<number>(0);
  const [protocolWarning, setProtocolWarning] = useState<string | null>(null);
  const [observationText, setObservationText] = useState<string>(
    'У чисту пробірку відібрано пробу ґрунту (Зразок Ґ). Оберіть метод дослідження праворуч.',
  );

  // Stage 4: Chemical calculations
  const [calcInputs, setCalcInputs] = useState<Record<string, string>>({});
  const [calcResults, setCalcResults] = useState<Record<string, 'correct' | 'wrong' | undefined>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});
  const [usedHints, setUsedHints] = useState<string[]>([]);

  // Stage 5: Interpretation
  const [interpAnswers, setInterpAnswers] = useState<Record<string, string>>({});
  const [interpChecked, setInterpChecked] = useState<boolean>(false);

  // Stage 6: Reasoned Report
  const [studentName, setStudentName] = useState<string>('');
  const [studentGroup, setStudentGroup] = useState<string>('');
  const [firstScores, setFirstScores] = useState<Partial<Record<AgroStage, number>>>({});
  const [reportFinalized, setReportFinalized] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [totalMistakes, setTotalMistakes] = useState<number>(0);

  const timersRef = useRef<number[]>([]);
  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const scenario = AGRO_SCENARIOS[scenarioId];
  const supplemental = scenarioId === 'steppe' ? [
    {label:'Електропровідність насиченої ґрунтової витяжки (ECe, 25 °C)',valueText:'5,2 дСм/м; модельний результат, підтримує гіпотезу про засолення'},
    {label:'Обмінний Натрій',valueText:'Не визначено; потрібен аналіз перед рішенням щодо гіпсування'}
  ] : scenarioId === 'forest' ? [
    {label:'Рухомий Фосфор (у перерахунку на P₂O₅)',valueText:'120 мг P₂O₅/кг (умовний орієнтир ≥100)'},
    {label:'Обмінний Калій (у перерахунку на K₂O)',valueText:'150 мг K₂O/кг (умовний орієнтир ≥120)'}
  ] : [];
  const selectedCard = SCENARIO_CARDS.find(c => c.id === scenarioId)!;
  const nextCard = SCENARIO_CARDS[(SCENARIO_CARDS.findIndex(c => c.id === scenarioId) + 1) % SCENARIO_CARDS.length];
  const reactionPhoto = activeReaction?.effect === 'gas' ? {id:'gas',label:'Виділення бульбашок газу'} :
    activeReaction?.effect === 'precipitate-white' ? {id:'precipitate',label:'Утворення білого осаду'} :
    activeReaction?.effect === 'indicator' && activeReaction.tone === 'acid' ? {id:'acid',label:'Кисле середовище: оранжевий індикатор'} :
    activeReaction?.effect === 'indicator' && activeReaction.tone === 'ok' ? {id:'neutral',label:'Близьке до нейтрального середовище: зелений індикатор'} : null;

  const markStageDone = (stage: AgroStage) => {
    setCompletedStages((prev) => (prev.includes(stage) ? prev : [...prev, stage].sort((a, b) => a - b)));
  };

  const resetExpedition = (nextId: AgroScenarioId = scenarioId) => {
    clearTimers();
    labAudio.playClink();
    setScenarioId(nextId);
    setActiveStage(1);
    setCompletedStages([]);
    setScreeningAnswers({});
    setScreeningChecked(false);
    setMethodAnswers({});
    setMethodChecked(false);
    setActiveSample('soil');
    setTubeUsedBy(null);
    setActiveReaction(null);
    setIsAnimating(false);
    setPouringDrop(false);
    setSwappingTube(false);
    setJournal({ soil: {}, water: {} });
    setExperimentCount(0);
    setViolationsCount(0);
    setProtocolWarning(null);
    setObservationText(
      'У чисту пробірку відібрано пробу ґрунту (Зразок Ґ). Оберіть метод дослідження праворуч.',
    );
    setCalcInputs({});
    setCalcResults({});
    setShownHints({});
    setUsedHints([]);
    setInterpAnswers({});
    setInterpChecked(false);
    setFirstScores({});
    setReportFinalized(false);
    setCopied(false);
    setTotalMistakes(0);
  };

  const recordFirstScore = (stage: AgroStage, points: number) => {
    setFirstScores(prev => prev[stage] === undefined ? {...prev, [stage]: points} : prev);
  };

  const maxUnlockedStage: AgroStage = Math.min(6, (completedStages.length + 1) as AgroStage) as AgroStage;

  // Stage 3 progress metrics
  const soilTestsDone = Object.keys(journal.soil).length;
  const waterTestsDone = Object.keys(journal.water).length;
  // Require the actual evidence necessary for each scenario, not arbitrary tests.
  const requiredSoil: AgroReagentKey[] = scenarioId === 'polissia' ? ['indicator','hcl'] : scenarioId === 'forest' ? ['indicator','hcl','nitrate'] : ['indicator','hcl','agno3'];
  const requiredWater: AgroReagentKey[] = scenarioId !== 'steppe' ? ['indicator','nitrate','na2co3'] : ['indicator','agno3','na2co3'];
  const missingSoil = requiredSoil.filter(key => !journal.soil[key]);
  const missingWater = requiredWater.filter(key => !journal.water[key]);
  const stage3Ready = missingSoil.length === 0 && missingWater.length === 0;

  // Auto-mark Stage 3 done once sufficient soil + water measurements are collected
  useEffect(() => {
    if (stage3Ready && !completedStages.includes(3)) {
      recordFirstScore(3, Math.max(0,2 - violationsCount));
      markStageDone(3);
    }
  }, [stage3Ready, completedStages]);

  // Dynamic live instruction for StationGuideBar
  const currentAction =
    activeStage === 1
      ? completedStages.includes(1)
        ? 'Вихідні дані проаналізовано! Натисніть «Перейти до етапу 2: Добір методів».'
        : 'Ознайомтеся з польовим досьє ґрунту й води, дайте відповіді на 2 вхідні запитання та натисніть «Підтвердити аналіз даних».'
      : activeStage === 2
        ? completedStages.includes(2)
          ? 'Методи підібрано безпомилково! Переходьте до віртуальної лабораторії (Етап 3).'
          : 'Доберіть правильний хімічний метод для кожного з 4 аналітичних завдань і натисніть «Перевірити план дослідження».'
        : activeStage === 3
          ? !stage3Ready
            ? `Зберіть докази за планом дослідження: ґрунт (${requiredSoil.length - missingSoil.length}/${requiredSoil.length}), вода (${requiredWater.length - missingWater.length}/${requiredWater.length}). Після кожної проби беріть чисту пробірку.`
            : 'Достатньо експериментальних даних зібрано! Можете провести решту проб або перейти до «Етап 4: Хімічні розрахунки».'
          : activeStage === 4
            ? completedStages.includes(4)
              ? 'Усі 3 агрохімічні розрахунки виконано правильно! Переходьте до «Етап 5: Інтерпретація результатів».'
              : 'Введіть числові відповіді для трьох розрахункових задач (спираючись на дані експерименту) та натисніть «Перевірити розрахунки».'
            : activeStage === 5
              ? completedStages.includes(5)
                ? 'Результати коректно інтерпретовано! Переходьте до фінального етапу — підсумки експедиції.'
                : 'Зіставте виміряні показники з умовними орієнтирами задачі, оберіть 3 діагностичні висновки та натисніть «Перевірити інтерпретацію».'
              : !reportFinalized
                ? 'Підсумковий звіт формується автоматично.'
                : 'Агрохімічний звіт сформовано! Скопіюйте його або збережіть у PDF.';

  // Handlers for Stage 1
  const handleCheckScreening = () => {
    if(completedStages.includes(1)) return;
    recordFirstScore(1, scenario.screeningQuestions.filter(q=>q.options.some(o=>o.id===screeningAnswers[q.id] && o.correct)).length);
    setScreeningChecked(true);
    const allCorrect = scenario.screeningQuestions.every((q) => {
      const chosen = screeningAnswers[q.id];
      return q.options.find((o) => o.id === chosen)?.correct;
    });
    if (allCorrect) {
      labAudio.playSuccess();
      markStageDone(1);
    } else {
      labAudio.playError();
      setTotalMistakes((m) => m + 1);
    }
  };

  // Handlers for Stage 2
  const handleCheckMethods = () => {
    if(completedStages.includes(2)) return;
    recordFirstScore(2, scenario.methodTasks.filter(task=>methodAnswers[task.id]===task.correctReagent).length / 2);
    setMethodChecked(true);
    const allCorrect = scenario.methodTasks.every((task) => methodAnswers[task.id] === task.correctReagent);
    if (allCorrect) {
      labAudio.playSuccess();
      markStageDone(2);
    } else {
      labAudio.playError();
      setTotalMistakes((m) => m + 1);
    }
  };

  // Handlers for Stage 3
  const resetTubeClean = (animate = true) => {
    clearTimers();
    setIsAnimating(false);
    setPouringDrop(false);
    setTubeUsedBy(null);
    setActiveReaction(null);
    setProtocolWarning(null);
    if (animate) {
      setSwappingTube(true);
      schedule(() => setSwappingTube(false), 240);
    }
  };

  const handleSelectSample = (sample: AgroSampleKey) => {
    if (sample === activeSample && tubeUsedBy === null && !isAnimating) return;
    labAudio.playClink();
    setActiveSample(sample);
    resetTubeClean(true);
    setObservationText(
      sample === 'soil'
        ? 'Взято чисту пробірку з пробою ґрунту (Зразок Ґ). Оберіть реагент праворуч.'
        : 'Взято чисту пробірку з поливною водою (Зразок В). Оберіть реагент праворуч.',
    );
  };

  const handleAddReagent = (reagentKey: AgroReagentKey) => {
    if (isAnimating) return;
    if (tubeUsedBy !== null) {
      labAudio.playError();
      setViolationsCount((v) => v + 1);
      setTotalMistakes((m) => m + 1);
      setProtocolWarning(getAgroProtocolWarning(tubeUsedBy, reagentKey));
      return;
    }

    setIsAnimating(true);
    setProtocolWarning(null);
    setPouringDrop(true);
    labAudio.playDrop();

    const reaction = scenario.reactions[activeSample][reagentKey];
    schedule(() => {
      setPouringDrop(false);
      setIsAnimating(false);
      setTubeUsedBy(reagentKey);
      setActiveReaction(reaction);
      setExperimentCount((c) => c + 1);
      if (reaction.effect === 'gas') {
        labAudio.playFizz();
      }
      setJournal((prev) => ({
        ...prev,
        [activeSample]: { ...prev[activeSample], [reagentKey]: reaction },
      }));
      setObservationText(
        `${activeSample === 'soil' ? 'Ґрунт (Зразок Ґ)' : 'Поливна вода (Зразок В)'} + ${AGRO_REAGENT_LABELS[reagentKey]}: ${reaction.desc}`,
      );
    }, 500);
  };

  // Handlers for Stage 4
  const handleCheckCalcs = () => {
    if(completedStages.includes(4)) return;
    const nextResults: Record<string, 'correct' | 'wrong'> = {};
    let wrongCount = 0;
    for (const task of scenario.calcTasks) {
      const num = parseNumericInput(calcInputs[task.id] ?? '');
      if (Number.isFinite(num) && Math.abs(num - task.expectedValue) <= task.tolerance) {
        nextResults[task.id] = 'correct';
      } else {
        nextResults[task.id] = 'wrong';
        wrongCount += 1;
      }
    }
    recordFirstScore(4, scenario.calcTasks.length - wrongCount);
    setCalcResults(nextResults);
    if (wrongCount === 0) {
      labAudio.playSuccess();
      markStageDone(4);
    } else {
      labAudio.playError();
      setTotalMistakes((m) => m + 1);
    }
  };

  // Handlers for Stage 5
  const handleCheckInterpretation = () => {
    if(completedStages.includes(5)) return;
    recordFirstScore(5, scenario.interpretationTasks.filter(q=>q.options.some(o=>o.id===interpAnswers[q.id] && o.correct)).length);
    setInterpChecked(true);
    const allCorrect = scenario.interpretationTasks.every((task) => {
      const chosen = interpAnswers[task.id];
      return task.options.find((o) => o.id === chosen)?.correct;
    });
    if (allCorrect) {
      labAudio.playSuccess();
      markStageDone(5);
    } else {
      labAudio.playError();
      setTotalMistakes((m) => m + 1);
    }
  };

  // The final report is generated from verified decisions, not an extra writing task.
  useEffect(() => {
    if (activeStage === 6 && completedStages.includes(5) && !reportFinalized) {
      markStageDone(6);
      setReportFinalized(true);
      labAudio.playSuccess();
    }
  }, [activeStage, completedStages, reportFinalized]);

  const verifiedDecisions = scenario.interpretationTasks.map(task => ({
    prompt: task.prompt,
    option: task.options.find(o => o.id === interpAnswers[task.id])
  }));

  // Collect measured parameters from performed experiments
  const measuredItems = [
    ...Object.values(journal.soil)
      .map((r) => r?.measuredParam)
      .filter((x): x is NonNullable<AgroReactionResult['measuredParam']> => Boolean(x)),
    ...Object.values(journal.water)
      .map((r) => r?.measuredParam)
      .filter((x): x is NonNullable<AgroReactionResult['measuredParam']> => Boolean(x)),
  ];

  const hintsUsedCount = usedHints.length;
  const scoring = [
    {stage:1 as AgroStage,label:'Аналіз даних',max:2},
    {stage:2 as AgroStage,label:'Добір методів',max:2},
    {stage:3 as AgroStage,label:'Дотримання протоколу дослідів',max:2},
    {stage:4 as AgroStage,label:'Розрахунки',max:3},
    {stage:5 as AgroStage,label:'Інтерпретація',max:3}
  ];
  const rawScore = scoring.reduce((total, row) => total + (firstScores[row.stage] ?? 0),0);
  const score100 = Math.round(rawScore / 12 * 100);
  const score12 = Math.max(1, Math.round(rawScore));
  const researcherRank = score12 >= 11 ? 'Провідний агрохімік-експерт' : score12 >= 9 ? 'Інженер-агрохімік' : 'Учасник експедиції';

  const handleCopyReport = async () => {
    const lines = [
      `ЗВІТ АГРОХІМІЧНОЇ ЕКСПЕДИЦІЇ (${scenario.code} · ${scenario.region})`,
      `Студент(ка): ${studentName || 'Не вказано'} | Клас / Група: ${studentGroup || 'Не вказано'}`,
      `Культура: ${scenario.cropName} | Об’єкт: ${scenario.plotName}`,
      `Навчальний результат: ${score12}/12 балів (${score100}%) | Звання: ${researcherRank}`,
      `Проведено дослідів: ${experimentCount} | Порушень чистоти проб: ${violationsCount} | Помилок перевірки: ${totalMistakes}`,
      '',
      'Виміряні показники ґрунту й води:',
      ...measuredItems.map((m) => `• ${m.label}: ${m.valueText}`),
      ...supplemental.map(m=>`• Додатковий протокол: ${m.label}: ${m.valueText}`),
      '',
      'Підтверджені хімічні розрахунки:',
      ...scenario.calcTasks.map((c) => `• ${c.title}: ${c.solutionText}`),
      '',
      'Підтверджені рішення:',
      ...verifiedDecisions.map(d => `• ${d.prompt} ${d.option?.label ?? ''}`),
      '',
      'Бали за першою перевіркою:',
      ...scoring.map(row=>`${row.label}: ${firstScores[row.stage] ?? 0}/${row.max}`),
      'Підказки не знижують бал.',
      'Резюме навчального випадку:',
      scenario.modelConclusion,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="agro-quest mx-auto w-full max-w-[1200px] px-3 sm:px-6 py-5 space-y-6">
      {/* Header & Expedition Scenario Switcher */}
      <section className="agro-hero p-5 sm:p-7 space-y-5">
        <div className="agro-hero-grid">
          <div className="space-y-3 min-w-0 flex flex-col justify-center">
            <div className="text-xs font-semibold text-sky-800 flex flex-wrap items-center gap-2">
              <span>Місія 05 · Агрохімія · 6 етапів</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{scenario.code}</span>
              <span aria-hidden="true">·</span>
              <span>{scenario.region}</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
              Агрохімічна експедиція
            </h1>
            <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
              Дослідіть два модельні зразки - ґрунт і поливну воду. Оберіть методи аналізу, проведіть віртуальні проби, виконайте розрахунки та обґрунтуйте рішення для господарства.
            </p>
            <p className="text-xs text-slate-600">Навчальна модель: всі дані й критерії умовні, не є нормативами придатності води; якісні реакції не замінюють кількісного лабораторного аналізу. Досліди лише в симуляторі.</p>
            <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => { if (window.confirm("Почати експедицію заново? Поточний прогрес буде скинуто.")) resetExpedition(scenarioId); }}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 hover:bg-white text-slate-800 flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Почати заново
            </button>
            </div>
          </div>
          <img className="agro-hero-photo no-print" src={`${import.meta.env.BASE_URL}src/assets/images/agro-card.webp`} alt="Польова агрохімічна лабораторія зі зразками ґрунту й поливної води" />
        </div>

        {/* Scenario Switcher + 6-Stage Stepper */}
        <div className="pt-4 border-t border-slate-100 space-y-4 no-print">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="w-full space-y-2">
              <h2 className="text-sm font-semibold text-slate-800">Оберіть регіон експедиції</h2>
              <div className="agro-scenario-switch">
                {SCENARIO_CARDS.map(card => (
                  <button key={card.id} type="button" data-scenario={card.id}
                    aria-pressed={scenarioId === card.id}
                    onClick={() => { if (scenarioId !== card.id && ((completedStages.length === 0 && Object.keys(screeningAnswers).length === 0) || window.confirm('Змінити сценарій? Поточний прогрес буде скинуто.'))) resetExpedition(card.id); }}
                    className="agro-region-card">
                    <img src={agroImage(card.id)} alt={card.alt} />
                    <span className="agro-region-copy"><strong>{card.label}</strong><small>{card.subtitle}</small></span>
                  </button>
                ))}
              </div>
            </div>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              Завершено етапів: <strong className="text-slate-900">{completedStages.length}/6</strong>
            </span>
          </div>

          <div className="agro-progress" role="progressbar" aria-label="Прогрес експедиції" aria-valuemin={0} aria-valuemax={6} aria-valuenow={completedStages.length}><span style={{width: `${completedStages.length / 6 * 100}%`}} /></div>
          {/* 6-Stage Expedition Stepper */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {STAGES_META.map((st) => {
              const isActive = activeStage === st.id;
              const isDone = completedStages.includes(st.id);
              const isLocked = st.id > maxUnlockedStage && !isDone;
              return (
                <button
                  key={st.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    labAudio.playClink();
                    setActiveStage(st.id);
                  }}
                  aria-current={isActive ? "step" : undefined}
                  className={`agro-step px-3 py-2 rounded-lg border text-left text-xs font-medium transition-colors flex items-center justify-between gap-1.5 ${
                    isActive
                      ? 'bg-sky-700 border-sky-700 text-white'
                      : isDone
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950 hover:bg-emerald-100'
                        : isLocked
                          ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-white border-slate-300 text-slate-800 hover:border-sky-600'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono mr-1">0{st.id}</span>
                    {st.short}
                  </span>
                  {isDone ? (
                    <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-sky-200' : 'text-emerald-600'}`} />
                  ) : isLocked ? (
                    <Lock className="w-3 h-3 shrink-0" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div ref={stageGuideRef} className="agro-action-guide bg-white border border-slate-200 rounded-xl px-4 sm:px-5 py-4 flex items-start gap-3 no-print" aria-live="polite">
        <Compass className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
        <p className="text-sm text-slate-700 leading-relaxed"><strong className="text-slate-950">Що робити зараз: </strong>{currentAction}</p>
      </div>

      {/* ===================================================================== */}
      {/* STAGE 1: INITIAL FIELD DATA ANALYSIS */}
      {/* ===================================================================== */}
      {activeStage === 1 && (
        <section className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-xs text-slate-500">Етап 1 із 6</p>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-slate-950">
                  Аналіз вихідних польових даних: {scenario.title}
                </h2>
              </div>
              <span className="text-xs font-medium text-sky-800">Культура: {scenario.cropName}</span>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed bg-[#F7F9FB] border border-slate-200 rounded-lg p-4">
              {scenario.fieldSummary}
            </p>

            <details className="rounded-lg border border-slate-200 bg-white p-3 text-xs sm:text-sm text-slate-700">
              <summary className="cursor-pointer font-semibold text-slate-800">Методичні орієнтири та український контекст</summary>
              <p className="mt-2">Усі числові критерії в квесті умовні. У практиці придатність зрошувальної води залежить від її складу, властивостей ґрунту й культури. Окремий показник не є достатнім для висновку.</p>
              <ul className="mt-2 list-disc pl-5 space-y-1">
                <li><a className="text-sky-800 underline" href="https://online.budstandart.com/ua/catalog/doc-page.html?id_doc=62381" target="_blank" rel="noreferrer">ДСТУ 2730:2015 - агрономічні критерії якості води для зрошення</a></li>
                <li><a className="text-sky-800 underline" href="https://online.budstandart.com/ua/catalog/doc-page.html?id_doc=118660" target="_blank" rel="noreferrer">ДСТУ 7286:2012 - екологічні критерії</a></li>
                <li><a className="text-sky-800 underline" href="https://journals.pdau.edu.ua/visnyk/article/download/1189/1642/3075" target="_blank" rel="noreferrer">Дослідження чорнозему типового (ПДАУ)</a></li>
              </ul>
            </details>
            {/* Regional photograph and sample passports */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <figure className="lg:col-span-5 bg-[#F7F9FB] border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                <img src={agroImage(scenarioId)} alt={selectedCard.alt} className="w-full aspect-[4/3] object-cover" />
                <figcaption className="p-4 space-y-2 text-xs text-slate-600">
                  <strong className="block text-sm text-slate-800">{scenario.region}</strong>
                  <p>Умовна навчальна ділянка. Візуальні ознаки допомагають сформулювати гіпотезу, але не замінюють аналізу.</p>
                  <p><strong>Орієнтири задачі ({scenario.cropName}):</strong> {scenario.cropRequirements.phRange} · Твердість {scenario.cropRequirements.hardnessMax} · NO₃⁻ {scenario.cropRequirements.nitratesMax} · Cl⁻ {scenario.cropRequirements.chloridesMax}.</p>
                </figcaption>
              </figure>

              {/* Sample Passports */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-xl p-4 space-y-2.5">
                  <div className="text-xs font-semibold text-sky-800">Паспорт зразка ґрунту (Зразок Ґ)</div>
                  <dl className="space-y-1.5 text-xs sm:text-sm">
                    <div>
                      <dt className="text-slate-500 text-xs">Тип ґрунту</dt>
                      <dd className="font-medium text-slate-900">{scenario.soilPassport.type}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 text-xs">Опис</dt>
                      <dd className="text-slate-700">{scenario.soilPassport.appearance}</dd>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <dt className="text-slate-500 text-xs">Вологість</dt>
                        <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                          {scenario.soilPassport.moisture}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500 text-xs">Глибина відбору</dt>
                        <dd className="font-mono text-slate-900">{scenario.soilPassport.depth}</dd>
                      </div>
                    </div>
                  </dl>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 space-y-2.5">
                  <div className="text-xs font-semibold text-sky-800">Паспорт зразка води (Зразок В)</div>
                  <dl className="space-y-1.5 text-xs sm:text-sm">
                    <div>
                      <dt className="text-slate-500 text-xs">Джерело</dt>
                      <dd className="font-medium text-slate-900">{scenario.waterPassport.source}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 text-xs">Фізичні властивості</dt>
                      <dd className="text-slate-700">{scenario.waterPassport.appearance}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 text-xs">Поруч розташовано</dt>
                      <dd className="text-slate-700">{scenario.waterPassport.nearbyObject}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 text-xs">Температура при відборі</dt>
                      <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                        {scenario.waterPassport.temp}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>

            {/* Stage 1 Screening Questions */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <h3 className="text-base font-semibold text-slate-900">
                Перевірка розуміння вихідних даних (2 запитання)
              </h3>
              {scenario.screeningQuestions.map((q, qIdx) => {
                const chosen = screeningAnswers[q.id];
                const chosenOpt = q.options.find((o) => o.id === chosen);
                return (
                  <div key={q.id} className="space-y-2">
                    <p className="text-sm font-medium text-slate-900">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt) => {
                        const active = chosen === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={completedStages.includes(1)}
                            onClick={() => {
                              labAudio.playClink();
                              if(completedStages.includes(1)) return;
                              setScreeningAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                              setScreeningChecked(false);
                            }}
                            className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm transition-colors ${
                              active
                                ? 'bg-sky-50 border-sky-600 text-sky-950 font-medium'
                                : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                    {screeningChecked && chosenOpt && (
                      <div
                        className={`p-3 rounded-lg text-xs sm:text-sm border ${
                          chosenOpt.correct
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                            : 'bg-rose-50 border-rose-300 text-rose-950'
                        }`}
                      >
                        <strong>{chosenOpt.correct ? 'Правильно: ' : 'Потребує перегляду: '}</strong>
                        {chosenOpt.explanation}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={completedStages.includes(1) || scenario.screeningQuestions.some(q=>!screeningAnswers[q.id])}
                  onClick={handleCheckScreening}
                  className="px-4 py-2.5 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  Підтвердити аналіз даних
                </button>
                {completedStages.includes(1) && (
                  <button
                    type="button"
                    onClick={() => setActiveStage(2)}
                    className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-1.5"
                  >
                    <span>Перейти до етапу 2: Добір методів</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* STAGE 2: METHOD & REAGENT SELECTION */}
      {/* ===================================================================== */}
      {activeStage === 2 && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <p className="text-xs text-slate-500">Етап 2 із 6</p>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-slate-950">
              Добір методів і реактивів для польової лабораторії
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Перш ніж розпочати лабораторні проби, сформуйте аналітичний протокол: доберіть точний метод (реактив)
              для кожного з чотирьох завдань.
            </p>
          </div>

          <div className="space-y-3.5">
            {scenario.methodTasks.map((task, idx) => {
              const chosen = methodAnswers[task.id] ?? '';
              const isCorrect = methodChecked && chosen === task.correctReagent;
              const isWrong = methodChecked && chosen !== task.correctReagent;
              return (
                <div
                  key={task.id}
                  className={`p-4 rounded-xl border space-y-2.5 ${
                    isCorrect
                      ? 'bg-emerald-50/50 border-emerald-400'
                      : isWrong
                        ? 'bg-rose-50/50 border-rose-300'
                        : 'bg-[#F7F9FB] border-slate-200'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <label htmlFor={`method-${task.id}`} className="text-sm font-semibold text-slate-900">
                      {idx + 1}. {task.goal}
                    </label>
                    <select
                      id={`method-${task.id}`}
                      value={chosen}
                      disabled={completedStages.includes(2)}
                      onChange={(e) => {
                        setMethodAnswers((prev) => ({
                          ...prev,
                          [task.id]: e.target.value as AgroReagentKey | '',
                        }));
                        setMethodChecked(false);
                      }}
                      className="md:w-80 px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-sky-600 focus:outline-none"
                    >
                      <option value="">Оберіть метод / реактив...</option>
                      {AGRO_REAGENTS.map((r) => (
                        <option key={r.key} value={r.key}>
                          {r.label} ({r.formula})
                        </option>
                      ))}
                    </select>
                  </div>
                  {methodChecked && (
                    <div className={`text-xs ${isCorrect ? 'text-emerald-900' : 'text-rose-900'}`}>
                      {isCorrect ? `Правильно: ${task.explanation}` : 'Невідповідний метод. Подумайте, яка якісна реакція або прилад визначає саме цей показник.'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={completedStages.includes(2) || scenario.methodTasks.some(q=>!methodAnswers[q.id])}
              onClick={handleCheckMethods}
              className="px-4 py-2.5 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5"
            >
              <ClipboardCheck className="w-4 h-4" />
              Перевірити план дослідження
            </button>
            {completedStages.includes(2) && (
              <button
                type="button"
                onClick={() => setActiveStage(3)}
                className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-1.5"
              >
                <span>Перейти до етапу 3: Віртуальні експерименти</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* STAGE 3: VIRTUAL LAB EXPERIMENTS */}
      {/* ===================================================================== */}
      {activeStage === 3 && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Column 1: Soil & Water Samples (3 cols) */}
              <div className="lg:col-span-3 space-y-3">
                <h2 className="text-xs font-semibold text-slate-500">1. Оберіть модельний зразок</h2>
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
                  {(
                    [
                      {
                        key: 'soil' as AgroSampleKey,
                        title: 'Проба ґрунту',
                        sub: `Зразок Ґ · Проб: ${soilTestsDone}/5`,
                        fill: '#D6D3D1',
                      },
                      {
                        key: 'water' as AgroSampleKey,
                        title: 'Поливна вода',
                        sub: `Зразок В · Проб: ${waterTestsDone}/5`,
                        fill: '#BAE6FD',
                      },
                    ]
                  ).map((item) => {
                    const active = activeSample === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => handleSelectSample(item.key)}
                        className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all ${
                          active
                            ? 'bg-sky-50 border-sky-600 text-slate-950'
                            : 'bg-slate-50/70 border-slate-200 hover:bg-white text-slate-800'
                        }`}
                      >
                        <svg viewBox="0 0 38 46" className="w-8 h-10 shrink-0" aria-hidden="true">
                          <rect x="12" y="2" width="14" height="6" rx="2" fill={active ? '#0369A1' : '#64748B'} />
                          <path
                            d="M12 8 L26 8 L33 38 Q34 43 29 43 L9 43 Q4 43 5 38 Z"
                            fill="#FFFFFF"
                            stroke={active ? '#0369A1' : '#64748B'}
                            strokeWidth="2"
                          />
                          <path d="M8 26 L30 26 L32 39 Q32 41 29 41 L9 41 Q6 41 6 39 Z" fill={item.fill} />
                        </svg>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold">{item.title}</div>
                          <div className="text-xs text-slate-500 font-mono tabular-nums">{item.sub}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="p-3 rounded-lg bg-[#F7F9FB] border border-slate-200 text-xs text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-800">Чистота експерименту</div>
                  <div className="font-mono tabular-nums">
                    Дослідів: <strong>{experimentCount}</strong> · Порушень:{' '}
                    <strong className={violationsCount > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                      {violationsCount}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Column 2: Central Test Tube Stage (5 cols) */}
              <div className="lg:col-span-5 bg-[#F7F9FB] border border-slate-200 rounded-xl p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-semibold flex items-center gap-1.5 ${
                      tubeUsedBy === null ? 'text-emerald-700' : 'text-amber-800'
                    }`}
                  >
                    {tubeUsedBy === null ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Чиста пробірка готова
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-4 h-4" />
                        Пробірка використана
                      </>
                    )}
                  </span>
                  <span className="font-mono text-slate-700">
                    {activeSample === 'soil' ? 'Зразок Ґ (ґрунт)' : 'Зразок В (вода)'}
                  </span>
                </div>

                <details className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
                  <summary className="cursor-pointer font-semibold">Підготовка проби та методика</summary>
                  <p className="mt-2">Симулятор автоматично готує окремі проби: ґрунтовий матеріал для карбонатної проби з HCl; витяжку для інших методів. Для AgNO₃ пробу попередньо підкислено HNO₃, не HCl. Кольори нітрат-тесту умовні; pH, твердість і концентрації отримано з окремих модельних вимірювань. Реактиви застосовують лише у віртуальній лабораторії.</p>
                </details>
                {activeReaction && tubeUsedBy === 'hcl' && activeSample === 'soil' && <p className="text-xs text-slate-700">Підготовлена окрема проба ґрунтового матеріалу; не прозора витяжка.</p>}
                {activeReaction && tubeUsedBy === 'agno3' && <p className="text-xs text-slate-700">Підготовлена окрема проба: модельне підкислення HNO₃, потім AgNO₃.</p>}
                {activeReaction && tubeUsedBy === 'nitrate' && <div className="text-xs text-slate-700 space-y-1"><strong>Умовна шкала нітрат-тесту симулятора</strong><div className="grid grid-cols-3 gap-1 text-center"><span className="bg-blue-50 rounded p-1">Слабка</span><span className="bg-blue-200 rounded p-1">Середня</span><span className="bg-blue-900 text-white rounded p-1">Інтенсивна</span></div><p>Інтенсивність лише орієнтовна; числовий результат - окремий калібрований аналіз.</p></div>}
                {/* Animated SVG Reaction Tube */}
                <div className="flex justify-center py-1">
                  <svg
                    viewBox="0 0 220 195"
                    className={`w-52 h-48 transition-all duration-200 ${swappingTube ? 'opacity-30 -translate-y-2' : 'opacity-100'}`}
                    aria-label="Лабораторна пробірка агрохімічного аналізу"
                  >
                    {pouringDrop && (
                      <g>
                        <rect x="103" y="4" width="14" height="16" rx="5" fill="#0369A1" />
                        <path d="M107 20 L113 20 L111 40 L109 40 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
                        <circle cx="110" cy="68" r="4.5" fill="#0284C7" />
                      </g>
                    )}

                    {/* Liquid column */}
                    <path
                      d="M84 88 L84 158 Q84 178 110 178 Q136 178 136 158 L136 88 Z"
                      fill={
                        activeReaction
                          ? activeReaction.liquidColor
                          : activeSample === 'soil'
                            ? 'rgba(214, 211, 209, 0.5)'
                            : 'rgba(224, 242, 254, 0.55)'
                      }
                      className="transition-colors duration-500"
                    />
                    <ellipse
                      cx="110"
                      cy="88"
                      rx="26"
                      ry="4"
                      fill={
                        activeReaction
                          ? activeReaction.liquidColor
                          : activeSample === 'soil'
                            ? 'rgba(214, 211, 209, 0.7)'
                            : 'rgba(186, 230, 253, 0.75)'
                      }
                    />

                    {activeSample === 'soil' && tubeUsedBy === 'hcl' && (
                      <g><path d="M86 153 Q99 146 112 155 Q124 148 134 155 L134 162 Q134 176 110 176 Q86 176 86 162 Z" fill={scenarioId==='polissia'?'#C1A681':'#69513B'} stroke="#80674D"/>{[0,1,2,3,4,5].map(i=><circle key={i} cx={92+i*7} cy={157+(i%3)*3} r="2" fill="#977C61"/>)}</g>
                    )}
                    {/* White curdy / carbonate precipitate */}
                    {activeReaction?.effect === 'precipitate-white' && (
                      <path
                        d="M86 156 Q110 144 134 156 L134 160 Q134 176 110 176 Q86 176 86 160 Z"
                        fill="#FFFFFF"
                        stroke="#CBD5E1"
                        strokeWidth="1.2"
                      />
                    )}
                    {activeReaction?.effect === 'precipitate-light' && (
                      <ellipse cx="110" cy="166" rx="18" ry="6" fill="#FFFFFF" opacity="0.55" />
                    )}

                    {/* Gas bubbles (CO2↑) */}
                    {activeReaction?.effect === 'gas' && (
                      <g>
                        <circle cx="96" cy="154" r="3.6" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                        <circle cx="109" cy="146" r="4.2" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                        <circle cx="122" cy="156" r="3.4" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                        <circle cx="104" cy="126" r="3.2" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                        <circle cx="117" cy="118" r="2.8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                      </g>
                    )}

                    {/* Glass outline */}
                    <path
                      d="M82 40 L82 158 Q82 180 110 180 Q138 180 138 158 L138 40"
                      fill="none"
                      stroke="#475569"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <path d="M76 40 L84 40 M136 40 L144 40" stroke="#475569" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="90" y1="54" x2="90" y2="152" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.7" strokeLinecap="round" />
                    <rect x="92" y="56" width="36" height="17" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
                    <text x="110" y="68" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
                      {activeSample === 'soil' ? 'Ґрунт' : 'Вода'}
                    </text>
                  </svg>
                </div>

                {reactionPhoto && (
                  <figure className="agro-reaction-photo rounded-lg border border-slate-200 bg-white overflow-hidden">
                    <img src={agroImage('reaction-'+reactionPhoto.id)} alt={reactionPhoto.label} />
                    <figcaption className="p-3 text-xs text-slate-700"><strong>Типова візуальна ознака</strong><p className="mt-1">{reactionPhoto.label}. Ілюстрація явища, не числове вимірювання.</p></figcaption>
                  </figure>
                )}
                {activeReaction?.measuredParam && (
                  <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
                    <strong>Результат модельного протоколу</strong>
                    <p className="mt-1">{activeReaction.measuredParam.label}: {activeReaction.measuredParam.valueText}</p>
                  </div>
                )}

                {/* Universal pH Scale when pH indicator used */}
                {activeReaction?.effect === 'indicator' && (
                  <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-1.5">
                    <div className="text-xs font-semibold text-slate-700">Шкала універсального індикатора</div>
                    <div className="grid grid-cols-3 gap-1.5 text-[11px] font-medium text-white text-center">
                      {PH_BANDS.map((b) => (
                        <div key={b.label} style={{ backgroundColor: b.color }} className="py-1.5 px-1 rounded">
                          {b.label}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    labAudio.playClink();
                    resetTubeClean(true);
                    setObservationText(
                      `Взято чисту пробірку (${activeSample === 'soil' ? 'Зразок Ґ' : 'Зразок В'}). Можна виконувати наступний аналіз.`,
                    );
                  }}
                  className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                    protocolWarning
                      ? 'bg-emerald-700 hover:bg-emerald-800 text-white ring-2 ring-emerald-400 ring-offset-2'
                      : tubeUsedBy !== null
                        ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        : 'bg-white border border-slate-300 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  Взяти чисту пробірку
                </button>

                {protocolWarning && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-950 text-xs sm:text-sm space-y-1"
                  >
                    <div className="font-semibold flex items-center gap-1.5 text-rose-800">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      Порушення чистоти проби!
                    </div>
                    <p>{protocolWarning}</p>
                  </div>
                )}

                <div className="bg-white border border-slate-200 rounded-lg p-3.5 text-sm text-slate-700" aria-live="polite">
                  <div className="text-xs font-semibold text-sky-800 mb-0.5">Поточне спостереження</div>
                  <p className="leading-relaxed">{observationText}</p>
                </div>
              </div>

              {/* Column 3: 5 Analytical Reagents (4 cols) */}
              <div className="lg:col-span-4 space-y-2.5">
                <h2 className="text-xs font-semibold text-slate-500">2. Застосуйте метод / реактив</h2>
                <div className="space-y-2">
                  {AGRO_REAGENTS.map((reagent) => {
                    const alreadyDone = Boolean(journal[activeSample][reagent.key]);
                    const needsClean = tubeUsedBy !== null;
                    return (
                      <button
                        key={reagent.key}
                        type="button"
                        disabled={isAnimating}
                        onClick={() => handleAddReagent(reagent.key)}
                        className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                          needsClean
                            ? 'border-dashed border-amber-400 bg-amber-50/70 hover:bg-amber-100/70 text-slate-900'
                            : alreadyDone
                              ? 'border-emerald-300 bg-emerald-50/60 hover:bg-emerald-50 text-slate-900'
                              : 'border-slate-200 bg-white hover:border-sky-600 hover:bg-sky-50/40 text-slate-900'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold">{reagent.label}</div>
                          <div className="text-xs text-slate-500">
                            <span className="font-mono font-medium text-slate-700">{reagent.formula}</span> ·{' '}
                            {reagent.purpose}
                          </div>
                        </div>
                        <span className="text-xs font-medium shrink-0 whitespace-nowrap">
                          {needsClean ? (
                            <span className="text-amber-800">Чиста пробірка</span>
                          ) : alreadyDone ? (
                            <span className="text-emerald-700 font-semibold">Виконано</span>
                          ) : (
                            <span className="text-sky-700">Провести</span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Automatic Expedition Lab Journal */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Журнал віртуальних експериментів</h2>
                <p className="text-xs text-slate-500">
                  Для переходу до розрахунків потрібні саме досліди з плану експедиції. Ґрунт: {requiredSoil.map(key => AGRO_REAGENT_LABELS[key]).join(", ")}. Вода: {requiredWater.map(key => AGRO_REAGENT_LABELS[key]).join(", ")}.
                </p>
              </div>
              {stage3Ready && (
                <button
                  type="button"
                  onClick={() => setActiveStage(4)}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>Перейти до етапу 4: Розрахунки</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[720px]">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                    <th className="py-2.5 px-3 font-semibold">Зразок</th>
                    <th className="py-2.5 px-3 font-semibold">pH-індикатор</th>
                    <th className="py-2.5 px-3 font-semibold">HCl (CO₃²⁻)</th>
                    <th className="py-2.5 px-3 font-semibold">HNO₃ + AgNO₃ (Cl⁻)</th>
                    <th className="py-2.5 px-3 font-semibold">Na₂CO₃ (Ca²⁺/Mg²⁺)</th>
                    <th className="py-2.5 px-3 font-semibold">Нітрат-тест (NO₃⁻)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(['soil', 'water'] as AgroSampleKey[]).map((sKey) => (
                    <tr key={sKey} className={activeSample === sKey ? 'bg-sky-50/40' : ''}>
                      <td className="py-3 px-3 font-semibold text-slate-900 whitespace-nowrap">
                        {sKey === 'soil' ? 'Ґрунт (Зразок Ґ)' : 'Поливна вода (Зразок В)'}
                      </td>
                      {AGRO_REAGENTS.map((r) => {
                        const rec = journal[sKey][r.key];
                        return (
                          <td key={r.key} className="py-3 px-3">
                            {rec ? (
                              <span
                                className={`inline-block px-2 py-0.5 text-xs font-medium rounded border ${TONE_BADGE[rec.tone]}`}
                              >
                                {rec.shortText}
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STAGE 4: AGROCHEMICAL CALCULATIONS */}
      {/* ===================================================================== */}
      {activeStage === 4 && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <p className="text-xs text-slate-500">Етап 4 із 6</p>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-slate-950">
              Хімічні розрахунки за результатами експедиції
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Виконайте три розрахунки (десяткові дроби можна вводити через кому або крапку). За потреби відкрийте
              підказку формули.
            </p>
          </div>

          <div className="space-y-4">
            {scenario.calcTasks.map((task) => {
              const status = calcResults[task.id];
              const hintVisible = Boolean(shownHints[task.id]);
              return (
                <div
                  key={task.id}
                  className={`p-4 sm:p-5 rounded-xl border space-y-3 ${
                    status === 'correct'
                      ? 'bg-emerald-50/50 border-emerald-400'
                      : status === 'wrong'
                        ? 'bg-rose-50/50 border-rose-300'
                        : 'bg-[#F7F9FB] border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900">{task.title}</h3>
                    <button
                      type="button"
                      onClick={() => { if (!hintVisible) setUsedHints(prev => prev.includes(task.id) ? prev : [...prev, task.id]); setShownHints((prev) => ({ ...prev, [task.id]: !prev[task.id] })); }}
                      className="text-xs font-medium text-sky-800 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      {hintVisible ? 'Сховати формулу' : 'Підказка формули'}
                    </button>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">{task.prompt}</p>

                  {hintVisible && (
                    <div className="p-3 rounded-lg bg-white border border-slate-200 text-sm text-slate-700">
                      Формула: {task.formulaHint}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5">
                    <label htmlFor={`calc-${task.id}`} className="text-xs font-semibold text-slate-700">
                      Відповідь:
                    </label>
                    <input
                      id={`calc-${task.id}`}
                      type="text"
                      inputMode="decimal"
                      value={calcInputs[task.id] ?? ''}
                      disabled={completedStages.includes(4)}
                      onChange={(e) => {
                        setCalcInputs((prev) => ({ ...prev, [task.id]: e.target.value }));
                        setCalcResults((prev) => ({ ...prev, [task.id]: undefined }));
                      }}
                      placeholder="Введіть число..."
                      className="w-36 px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
                    />
                    <span className="text-sm font-medium text-slate-700">{task.unit}</span>

                    {status === 'correct' && (
                      <span className="text-xs font-semibold text-emerald-800 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        Вірно!
                      </span>
                    )}
                    {status === 'wrong' && (
                      <span className="text-xs font-semibold text-rose-800">
                        Перевірте обчислення або одиниці вимірювання.
                      </span>
                    )}
                  </div>

                  {status === 'correct' && (
                    <div className="text-sm text-emerald-950 bg-white border border-emerald-200 rounded-lg px-3 py-2 overflow-x-auto">
                      Розв’язання: {task.solutionText}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={completedStages.includes(4) || scenario.calcTasks.some(q=>!calcInputs[q.id]?.trim())}
              onClick={handleCheckCalcs}
              className="px-4 py-2.5 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-1.5"
            >
              <Calculator className="w-4 h-4" />
              Перевірити розрахунки
            </button>
            {completedStages.includes(4) && (
              <button
                type="button"
                onClick={() => setActiveStage(5)}
                className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-1.5"
              >
                <span>Перейти до етапу 5: Інтерпретація</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* STAGE 5: INTERPRETATION OF RESULTS */}
      {/* ===================================================================== */}
      {activeStage === 5 && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <p className="text-xs text-slate-500">Етап 5 із 6</p>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-slate-950">
              Інтерпретація результатів та вибір рішення
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Зіставте отримані експериментальні дані з умовними орієнтирами задачі для ({scenario.cropName}) і сформуйте правильний
              діагноз та план дій.
            </p>
          </div>

          {/* Side-by-side summary of measured parameters */}
          {measuredItems.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-[#F7F9FB] border border-slate-200 rounded-xl p-4">
              {measuredItems.map((m, i) => (
                <div key={`${m.label}-${i}`} className="bg-white border border-slate-200 rounded-lg p-3 space-y-1">
                  <div className="text-xs text-slate-500">{m.label}</div>
                  <div className="text-sm font-mono font-semibold text-slate-900 tabular-nums">{m.valueText}</div>
                  <div
                    className={`text-xs font-semibold ${
                      m.status === 'critical'
                        ? 'text-rose-700'
                        : m.status === 'warning'
                          ? 'text-amber-800'
                          : 'text-emerald-700'
                    }`}
                  >
                    {m.status === 'critical'
                      ? 'Відхилення від орієнтира'
                      : m.status === 'warning'
                        ? 'Потребує уваги'
                        : 'Без виявленого відхилення'}
                  </div>
                </div>
              ))}
            </div>
          )}

          {supplemental.length > 0 && <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2"><h3 className="text-sm font-semibold">Додатковий модельний лабораторний протокол</h3>{supplemental.map(m=><p key={m.label} className="text-sm text-slate-700"><strong>{m.label}:</strong> {m.valueText}</p>)}</div>}
          {/* 3 Interpretation Tasks */}
          <div className="space-y-4">
            {scenario.interpretationTasks.map((task) => {
              const chosen = interpAnswers[task.id];
              const chosenOpt = task.options.find((o) => o.id === chosen);
              return (
                <div key={task.id} className="space-y-2">
                  <p className="text-sm font-semibold text-slate-900">{task.prompt}</p>
                  <div className="space-y-1.5">
                    {task.options.map((opt) => {
                      const active = chosen === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={completedStages.includes(5)}
                          onClick={() => {
                            labAudio.playClink();
                            if(completedStages.includes(5)) return;
                            setInterpAnswers((prev) => ({ ...prev, [task.id]: opt.id }));
                            setInterpChecked(false);
                          }}
                          className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${
                            active
                              ? 'bg-sky-50 border-sky-600 text-sky-950 font-medium'
                              : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                  {interpChecked && chosenOpt && (
                    <div
                      className={`p-3 rounded-lg text-xs sm:text-sm border ${
                        chosenOpt.correct
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                          : 'bg-rose-50 border-rose-300 text-rose-950'
                      }`}
                    >
                      <strong>{chosenOpt.correct ? 'Обґрунтовано вірно: ' : 'Уточніть: '}</strong>
                      {chosenOpt.feedback}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={completedStages.includes(5) || scenario.interpretationTasks.some(q=>!interpAnswers[q.id])}
              onClick={handleCheckInterpretation}
              className="px-4 py-2.5 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-lg"
            >
              Перевірити інтерпретацію
            </button>
            {completedStages.includes(5) && (
              <button
                type="button"
                onClick={() => setActiveStage(6)}
                className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-1.5"
              >
                <span>Перейти до етапу 6: Підсумки експедиції</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* STAGE 6: EVIDENCE-BASED REPORT */}
      {/* ===================================================================== */}
      {activeStage === 6 && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
          <div>
            <p className="text-xs text-slate-500">Етап 6 із 6</p>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-slate-950">
              Підсумки експедиції
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Звіт сформовано за вашими підтвердженими результатами. За бажанням заповніть ім’я та групу, скопіюйте або збережіть звіт у PDF.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 no-print">
            <input
              aria-label="Прізвище та ім’я дослідника"
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Прізвище та ім’я дослідника"
              className="px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
            />
            <input
              aria-label="Клас або група"
              type="text"
              value={studentGroup}
              onChange={(e) => setStudentGroup(e.target.value)}
              placeholder="Клас / Група"
              className="px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
            />
          </div>

          {/* Final Graded Agrochemical Report */}
          {reportFinalized && (
            <div className="p-5 sm:p-6 rounded-xl border border-emerald-600 bg-emerald-50/35 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-emerald-200">
                <div>
                  <p className="text-xs font-semibold text-emerald-800">
                    Експедиція {scenario.code} · {scenario.region} · Звання: {researcherRank}
                  </p>
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-slate-950 mt-0.5">
                    Навчальний результат: {score12}/12 балів ({score100}%)
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">Бали за першу перевірку; після виправлення помилок усі завдання зараховуються як виконані. Підказки не знижують бал.</p>
                  <p className="text-xs text-slate-600 mt-1 font-mono tabular-nums">
                    Дослідник: {studentName || 'Не вказано'} · {studentGroup || 'Група не вказана'} · Дослідів:{' '}
                    {experimentCount} · Помилок: {totalMistakes} · Підказок формул: {hintsUsedCount}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 no-print">
                  <button
                    type="button"
                    onClick={handleCopyReport}
                    className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copied ? 'Звіт скопійовано' : 'Копіювати звіт'}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3.5 py-2 bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Друкувати / PDF
                  </button>
                </div>
              </div>

              {/* 6-Stage Research Competency Checklist */}
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
                <div className="text-xs font-semibold text-slate-600">Виконання 6 етапів дослідження</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                  {STAGES_META.map((s) => (
                    <div key={s.id} className="flex items-center gap-1.5 text-emerald-900 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{s.title}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Measurements & Calculations Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
                  <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                    <FlaskConical className="w-4 h-4 text-sky-700" />
                    Експериментальні показники
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc list-inside">
                    {measuredItems.map((m, i) => (
                      <li key={i}>
                        <strong>{m.label}:</strong> <span className="font-mono">{m.valueText}</span>
                      </li>
                    ))}
                    {supplemental.map(m=><li key={m.label}><strong>{m.label}:</strong> {m.valueText}</li>)}
                  </ul>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
                  <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                    <Calculator className="w-4 h-4 text-sky-700" />
                    Підтверджені розрахунки
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc list-inside">
                    {scenario.calcTasks.map((c) => (
                      <li key={c.id}>
                        <strong>{c.title}:</strong> <span className="font-mono">{c.solutionText}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">Підтверджені рішення</h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {verifiedDecisions.map(d=><li key={d.prompt} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-1"/><span>{d.option?.label}</span></li>)}
                </ul>
                <div className="pt-3 border-t border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-900">Резюме навчального випадку</h3>
                  <p className="text-sm text-slate-700 mt-1 leading-relaxed">{scenario.modelConclusion}</p>
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">Як сформовано результат</h3>
                {scoring.map(row => <div key={row.stage} className="flex justify-between gap-3 text-sm text-slate-700"><span>{row.label}</span><strong>{(firstScores[row.stage] ?? 0).toLocaleString('uk-UA')}/{row.max}</strong></div>)}
                <p className="text-xs text-slate-600">За 4 методичні завдання - по 0,5 бала; за порушення чистоти проби - мінус 1 бал із 2 за протокол до завершення обов’язкових дослідів. Підказки доступні без штрафу. Підсумок округлюється до цілого бала.</p>
              </div>

              <div className="flex flex-wrap gap-2.5 no-print">
                <button
                  type="button"
                  onClick={() => resetExpedition(nextCard.id)}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg"
                >
                  Перейти до іншого варіанту експедиції ({nextCard.label})
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
