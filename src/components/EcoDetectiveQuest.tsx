import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  HelpCircle,
  Lock,
  Printer,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  ECO_REAGENT_LABELS,
  ECO_REAGENT_LIST,
  ECO_SAFETY_STAGES,
  ECO_SAMPLE_LETTERS,
  ECO_SAMPLES_MODEL,
  EcoDifficulty,
  EcoReactionResult,
  EcoReagentKey,
  EcoSampleKey,
  getEcoProtocolWarning,
  REMEDIATION_QUESTION,
  RIVER_BUOY_COORDS,
  shuffleEcoSamples,
} from '../data/ecoDetectiveData';
import { labAudio } from '../utils/labAudio';
import { StationGuideBar } from './StationGuideBar';

type JournalMap = Partial<Record<EcoReagentKey, EcoReactionResult>>;

const observed = (r: EcoReactionResult) => {
  if (r.type === 'ph') return r.phText ?? r.shortText;
  if (r.type === 'gas') return 'Бульбашки безбарвного газу';
  if (r.type !== 'precipitate') return 'Без видимих змін';
  return ({ brown: 'Бурий осад', blue: 'Блакитний осад', yellow: 'Блідо-жовтий осад' } as Record<string, string>)[r.tone] ?? 'Білий осад';
};

const PH_STEPS = [
  { step: 2, label: '1–2', bg: '#DC2626' },
  { step: 3, label: '3–4', bg: '#EA580C' },
  { step: 5, label: '5–6', bg: '#CA8A04' },
  { step: 7, label: '7', bg: '#16A34A' },
  { step: 9, label: '8–9', bg: '#0D9488' },
  { step: 10, label: '10–11', bg: '#2563EB' },
  { step: 13, label: '12–14', bg: '#4F46E5' },
];

const TONE_BADGE_CLASSES: Record<EcoReactionResult['tone'], string> = {
  neutral: 'bg-slate-100 text-slate-600 border-slate-200',
  acid: 'bg-orange-50 text-orange-800 border-orange-200',
  base: 'bg-blue-50 text-blue-800 border-blue-200',
  ok: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  brown: 'bg-amber-100 text-amber-950 border-amber-300',
  white: 'bg-slate-50 text-slate-900 border-slate-300',
  yellow: 'bg-yellow-50 text-yellow-900 border-yellow-300',
  blue: 'bg-sky-100 text-sky-900 border-sky-300',
  gas: 'bg-cyan-50 text-cyan-900 border-cyan-200',
};

export const EcoDetectiveQuest: React.FC = () => {
  const [difficulty, setDifficulty] = useState<EcoDifficulty>('standard');
  const [caseNumber, setCaseNumber] = useState<number>(() => 400 + Math.floor(Math.random() * 90));
  const [assignedSamples, setAssignedSamples] = useState<EcoSampleKey[]>(() =>
    shuffleEcoSamples('standard'),
  );
  const [activeSampleIdx, setActiveSampleIdx] = useState<number>(0);
  const [tubeUsedBy, setTubeUsedBy] = useState<EcoReagentKey | null>(null);
  const [activeReaction, setActiveReaction] = useState<EcoReactionResult | null>(null);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [dropperPhase, setDropperPhase] = useState<'idle' | 'dropper' | 'falling'>('idle');
  const [phStripPhase, setPhStripPhase] = useState<'hidden' | 'dipping' | 'lifted'>('hidden');
  const [phStripColor, setPhStripColor] = useState<string>('#FDE68A');
  const [swappingTube, setSwappingTube] = useState<boolean>(false);

  const [journal, setJournal] = useState<JournalMap[]>([{}, {}, {}, {}]);
  const [experimentCount, setExperimentCount] = useState<number>(0);
  const [protocolViolations, setProtocolViolations] = useState<number>(0);
  const [protocolWarning, setProtocolWarning] = useState<string | null>(null);
  const [observationText, setObservationText] = useState<string>(
    'У чисту пробірку налито 2 мл Проби А. Спочатку натисніть «Індикатор (pH)» праворуч, щоб визначити середовище.',
  );

  // Memo collapsible
  const [memoOpen, setMemoOpen] = useState<boolean>(true);

  // Safety briefing modal (optional trigger + accessible anytime)
  const [safetyModalOpen, setSafetyModalOpen] = useState<boolean>(false);
  const [safetyStep, setSafetyStep] = useState<number>(1);
  const [safetyStatus, setSafetyStatus] = useState<'pending' | 'passed' | 'skipped'>('pending');

  // Hints modal (4 progressive levels)
  const [hintsModalOpen, setHintsModalOpen] = useState<boolean>(false);
  const [unlockedHints, setUnlockedHints] = useState<number>(0);
  const [pendingKeyConfirm, setPendingKeyConfirm] = useState<boolean>(false);

  // Detective report & remediation
  const [reportChoices, setReportChoices] = useState<Record<number, EcoSampleKey | ''>>({});
  const [evidenceNotes, setEvidenceNotes] = useState<Record<number, string>>({});
  const [remediationChoice, setRemediationChoice] = useState<string>('');
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [studentName, setStudentName] = useState<string>('');
  const [studentGroup, setStudentGroup] = useState<string>('');
  const [copiedReport, setCopiedReport] = useState<boolean>(false);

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

  const sampleCount = assignedSamples.length;
  const activeLetters = ECO_SAMPLE_LETTERS.slice(0, sampleCount);
  const activeBuoys = RIVER_BUOY_COORDS.slice(0, sampleCount);
  const currentSampleKey = assignedSamples[activeSampleIdx] ?? 'clean';
  const currentSampleSpec = ECO_SAMPLES_MODEL[currentSampleKey];

  const phTestedCount = journal.filter((row) => Boolean(row.ph)).length;
  const availableOptions: EcoSampleKey[] = difficulty === 'advanced'
    ? ['clean', 'fe_so4', 'nacl', 'na2co3', 'cuso4']
    : ['clean', 'fe_so4', 'nacl', 'na2co3'];
  const sufficient = activeLetters.map((_, i) => {
    const row = journal[i] ?? {};
    const recorded = Object.entries(row) as [EcoReagentKey, EcoReactionResult][];
    return recorded.length >= 2 && availableOptions.filter(key => recorded.every(([reagent, result]) =>
      observed(ECO_SAMPLES_MODEL[key].reactions[reagent]) === observed(result)
    )).length === 1;
  });
  const sufficientCount = sufficient.filter(Boolean).length;
  const reportFilledCount = activeLetters.filter((_, idx) => Boolean(reportChoices[idx] && evidenceNotes[idx]?.trim())).length;
  const currentAction = submitted
    ? 'Справу розглянуто. Зіставте свій висновок із поясненнями у звіті.'
    : isAnimating ? 'Дочекайтеся завершення досліду й зафіксуйте ознаку.'
    : tubeUsedBy !== null ? 'Перед наступною перевіркою візьміть свіжу порцію.'
    : sufficientCount < sampleCount
      ? `Зберіть достатньо доказів для кожної проби (${sufficientCount} із ${sampleCount}). Почніть з pH або самі оберіть іншу перевірку.`
      : 'Доказів достатньо. Запишіть, які ознаки підтримують ваш висновок, і подайте звіт.';

  const startNewCase = (nextDifficulty: EcoDifficulty = difficulty) => {
    clearTimers();
    labAudio.playClink();
    const nextSamples = shuffleEcoSamples(nextDifficulty);
    setDifficulty(nextDifficulty);
    setCaseNumber((n) => n + 1);
    setAssignedSamples(nextSamples);
    setActiveSampleIdx(0);
    setTubeUsedBy(null);
    setActiveReaction(null);
    setIsAnimating(false);
    setDropperPhase('idle');
    setPhStripPhase('hidden');
    setPhStripColor('#FDE68A');
    setJournal(nextSamples.map(() => ({})));
    setExperimentCount(0);
    setProtocolViolations(0);
    setProtocolWarning(null);
    setUnlockedHints(0);
    setPendingKeyConfirm(false);
    setReportChoices({});
    setEvidenceNotes({});
    setSwappingTube(false);
    setRemediationChoice('');
    setValidationMsg(null);
    setSubmitted(false);
    setCopiedReport(false);
    setObservationText(
      `Розпочато нову справу (${nextDifficulty === 'advanced' ? '5 проб із CuSO₄' : '4 проби'}). У чисту пробірку налито 2 мл Проби А. Оберіть реактив праворуч.`,
    );
  };

  const resetTubeToClean = (withAnimation = true) => {
    clearTimers();
    setIsAnimating(false);
    setTubeUsedBy(null);
    setActiveReaction(null);
    setDropperPhase('idle');
    setPhStripPhase('hidden');
    setPhStripColor('#FDE68A');
    setProtocolWarning(null);

    if (withAnimation) {
      setSwappingTube(true);
      schedule(() => setSwappingTube(false), 260);
    }
  };

  const handleSelectSample = (idx: number) => {
    if (idx === activeSampleIdx && tubeUsedBy === null && !isAnimating) return;
    labAudio.playClink();
    setActiveSampleIdx(idx);
    resetTubeToClean(true);
    setObservationText(
      `Взято чисту пробірку та відібрано свіжу порцію (2 мл) Проби ${activeLetters[idx]} (${activeBuoys[idx].sector}).`,
    );
  };

  const handleCleanTube = () => {
    labAudio.playClink();
    resetTubeToClean(true);
    setObservationText(
      `Відпрацьовану суміш утилізовано у контейнер для хімічних відходів. Взято чисту пробірку зі свіжою порцією (2 мл) Проби ${activeLetters[activeSampleIdx]}.`,
    );
  };

  const handleReagentClick = (reagentKey: EcoReagentKey) => {
    if (isAnimating) return;
    if (safetyStatus === 'pending') {
      setSafetyStep(1);
      setSafetyModalOpen(true);
      return;
    }

    // Crucial Methodological Rule: 1 Experiment = 1 Clean Test Tube
    if (tubeUsedBy !== null) {
      labAudio.playError();
      setProtocolViolations((v) => v + 1);
      setProtocolWarning(getEcoProtocolWarning(tubeUsedBy, reagentKey));
      return;
    }

    setIsAnimating(true);
    setProtocolWarning(null);
    const reaction = currentSampleSpec.reactions[reagentKey];

    const finish = () => {
      setIsAnimating(false);
      setTubeUsedBy(reagentKey);
      setActiveReaction(reaction);
      setExperimentCount((c) => c + 1);
      setJournal((prev) =>
        prev.map((row, idx) => (idx === activeSampleIdx ? { ...row, [reagentKey]: reaction } : row)),
      );
      setObservationText(
        `Проба ${activeLetters[activeSampleIdx]} + ${ECO_REAGENT_LABELS[reagentKey]}: ${observed(reaction)}`,
      );
    };

    if (reagentKey === 'ph') {
      labAudio.playDrop();
      setPhStripColor('#FDE68A');
      setPhStripPhase('dipping');
      schedule(() => {
        setPhStripColor(reaction.stripColor ?? '#16A34A');
      }, 360);
      schedule(() => {
        setPhStripPhase('lifted');
        finish();
      }, 820);
    } else {
      setDropperPhase('dropper');
      schedule(() => {
        labAudio.playDrop();
        setDropperPhase('falling');
      }, 150);
      schedule(() => {
        setDropperPhase('idle');
        if (reaction.type === 'gas') {
          labAudio.playFizz();
        }
        finish();
      }, 720);
    }
  };

  const handleSubmitReport = () => {
    setValidationMsg(null);

    if (isAnimating) { setValidationMsg('Дочекайтеся завершення досліду.'); return; }
    const missingEvidence = sufficient.findIndex(ok => !ok);
    if (missingEvidence !== -1) {
      setValidationMsg(`Проба ${activeLetters[missingEvidence]}: доказів недостатньо. Оберіть ще одну перевірку, яка допоможе розрізнити варіанти.`);
      return;
    }
    const missingNotes = activeLetters.findIndex((_, i) => !evidenceNotes[i]?.trim());
    if (missingNotes !== -1) {
      setValidationMsg(`Запишіть обґрунтування для проби ${activeLetters[missingNotes]}.`);
      return;
    }
    const missingSamples = activeLetters.filter((_, idx) => !reportChoices[idx]);
    if (missingSamples.length > 0) {
      labAudio.playError();
      setValidationMsg(
        `Оберіть висновок для всіх проб (${activeLetters.join(', ')}). Ще не заповнено: ${missingSamples.join(', ')}.`,
      );
      return;
    }
    if (!remediationChoice) {
      labAudio.playError();
      setValidationMsg('Оберіть екологічну рекомендацію для знешкодження забруднених стоків перед поданням звіту.');
      return;
    }

    labAudio.playSuccess();
    setSubmitted(true);
  };

  // Compute results
  const correctSamplesCount = activeLetters.reduce(
    (acc, _, idx) => acc + (reportChoices[idx] === assignedSamples[idx] ? 1 : 0),
    0,
  );
  const remediationCorrect =
    REMEDIATION_QUESTION.options.find((o) => o.id === remediationChoice)?.correct ?? false;
  const totalTasks = sampleCount + 1;
  const earnedTasks = correctSamplesCount + (remediationCorrect ? 1 : 0);
  const rawPercent = Math.round((earnedTasks / totalTasks) * 100);
  const finalScore100 = rawPercent;
  const finalScore12 = Math.round((earnedTasks / totalTasks) * 12);

  const detectiveRank =
    correctSamplesCount === sampleCount && remediationCorrect && protocolViolations === 0
      ? 'Головний екодетектив'
      : correctSamplesCount >= sampleCount - 1
        ? 'Аналітик-дослідник'
        : 'Лаборант-стажер';

  const handleCopyProtocol = async () => {
    const lines = [
      `ПРОТОКОЛ КВЕСТУ «ЕКОДЕТЕКТИВ: ТАЄМНИЦЯ РІЧКОВОЇ ВОДИ» (Справа № ${caseNumber})`,
      `Студент(ка): ${studentName || 'Не вказано'} | Група / Клас: ${studentGroup || 'Не вказано'}`,
      `Рівень: ${difficulty === 'advanced' ? 'Поглиблений (5 проб)' : 'Стандартний (4 проби)'}`,
      `Результат: ${correctSamplesCount}/${sampleCount} проб + екорішення (${remediationCorrect ? 'правильно' : 'помилка'}) → ${finalScore12}/12 балів (${finalScore100}%)`,
      `Звання: ${detectiveRank} | Дослідів: ${experimentCount} | Порушень методики: ${protocolViolations} | Підказок: ${unlockedHints}/4`,
      '',
      'Обґрунтування студента:',
      ...activeLetters.map((letter, i) => `• Проба ${letter}: ${evidenceNotes[i] ?? ''}`),
      '',
      'Правильні висновки та йонні рівняння:',
      ...assignedSamples.map((key, idx) => `• Проба ${activeLetters[idx]}: ${ECO_SAMPLES_MODEL[key].equationNote}`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedReport(true);
      window.setTimeout(() => setCopiedReport(false), 2500);
    } catch {
      setCopiedReport(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] px-3 sm:px-6 py-5 space-y-6">
      {/* Header & Standalone Quest Controls */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-2">
              <span>Окремий екологічний квест</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">Справа № {caseNumber}</span>
              <span aria-hidden="true">·</span>
              <span>Правило «1 дослід — 1 чиста пробірка»</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-950">
              Екодетектив: Таємниця річкової води
            </h1>
            <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
              На карті річки позначено {sampleCount} модельні проби. Встановіть їхній склад за сукупністю ознак.
              Модель не встановлює джерела забруднення та не підтверджує безпечність реальної води.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
            <button
              type="button"
              onClick={() => {
                setSafetyStep(1);
                setSafetyModalOpen(true);
              }}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 hover:bg-white text-slate-800 flex items-center gap-1.5 whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              Техніка безпеки
            </button>
            <button
              type="button"
              onClick={() => setHintsModalOpen(true)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 hover:bg-white text-slate-800 flex items-center gap-1.5 whitespace-nowrap"
            >
              <HelpCircle className="w-3.5 h-3.5 text-sky-700" />
              Підказки ({unlockedHints}/4)
            </button>
            <button
              type="button"
              onClick={() => startNewCase(difficulty)}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Нова справа
            </button>
          </div>
        </div>

        {/* Difficulty Switcher & Live Counters */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 no-print">
          <div className="flex w-full sm:w-auto flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => startNewCase('standard')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                difficulty === 'standard'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Стандартна справа (4 проби)
            </button>
            <button
              type="button"
              onClick={() => startNewCase('advanced')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                difficulty === 'advanced'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Поглиблена справа (5 проб із CuSO₄)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 font-mono tabular-nums">
            <span>Дослідів: <strong className="text-slate-900">{experimentCount}</strong></span>
            <span aria-hidden="true">·</span>
            <span>
              Порушень методики:{' '}
              <strong className={protocolViolations > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                {protocolViolations}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Інструктаж ТБ:{' '}
              <strong className={safetyStatus === 'passed' ? 'text-emerald-700' : 'text-slate-800'}>
                {safetyStatus === 'passed' ? 'пройдено' : safetyStatus === 'skipped' ? 'пропущено' : 'не відкривався'}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* Collapsible Analyst Rule Memo */}
      <section className="bg-sky-50/70 border border-sky-200 rounded-xl overflow-hidden no-print">
        <button
          type="button"
          onClick={() => setMemoOpen((v) => !v)}
          aria-expanded={memoOpen}
          className="w-full px-5 py-3 flex items-center justify-between text-left text-sm font-semibold text-sky-950"
        >
          <span>Пам’ятка хіміка-аналітика: Правило 1 пробірки</span>
          {memoOpen ? <ChevronUp className="w-4 h-4 text-sky-800" /> : <ChevronDown className="w-4 h-4 text-sky-800" />}
        </button>
        {memoOpen && (
          <div className="px-5 pb-3.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
            Для кожного нового досліду використовуйте <strong>чисту пробірку зі свіжою порцією води (2 мл)</strong>.
            Змішування різних реактивів в одній пробірці спричиняє побічні реакції (наприклад, додавання AgNO₃ після
            BaCl₂ дасть хибний білий осад AgCl навіть у чистій воді).
          </div>
        )}
      </section>

      {/* Live Step-by-Step Guide Bar */}
      <div className="no-print">
        <StationGuideBar
          steps={[
            { id: 'ph', label: `pH перевірено (${phTestedCount}/${sampleCount}) · за потреби`, done: phTestedCount === sampleCount },
            { id: 'react', label: `Достатні докази (${sufficientCount}/${sampleCount})`, done: sufficientCount === sampleCount },
            {
              id: 'report',
              label: `Висновок та екорішення (${reportFilledCount}/${sampleCount})`,
              done: reportFilledCount === sampleCount && Boolean(remediationChoice),
            },
            { id: 'submit', label: 'Подайте звіт', done: submitted },
          ]}
          currentAction={currentAction}
        />
      </div>

      {/* Interactive SVG River Investigation Map */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 no-print">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <div>
            <p className="text-xs text-slate-500">Інтерактивна карта русла · Натисніть на буйок, щоб відібрати пробу у пробірку</p>
            <h2 className="text-base font-semibold text-slate-900">Точки відбору річкової води</h2>
          </div>
          <span className="text-xs text-slate-500">
            Активна точка: <strong className="text-sky-800">Проба {activeLetters[activeSampleIdx]} ({activeBuoys[activeSampleIdx].sector})</strong>
          </span>
        </div>

        <div className="bg-[#F2F8FC] border border-slate-200 rounded-xl overflow-hidden">
          <svg viewBox="0 0 740 190" className="w-full h-44 sm:h-48" aria-label="Карта річки з точками відбору проб води">
            {/* Subtle topographic bank contours */}
            <path d="M0 32 Q190 12 370 36 T740 24 L740 0 L0 0 Z" fill="#E6F4EC" opacity="0.7" />
            <path d="M0 162 Q220 182 420 156 T740 168 L740 190 L0 190 Z" fill="#E6F4EC" opacity="0.7" />

            {/* River main winding channel */}
            <path
              d="M-10 92 C110 74, 155 138, 255 128 C345 120, 340 76, 425 84 C500 92, 495 136, 585 122 C645 112, 685 88, 750 96"
              fill="none"
              stroke="#7DD3FC"
              strokeWidth="42"
              strokeLinecap="round"
            />
            {/* Flow centerline */}
            <path
              d="M-10 92 C110 74, 155 138, 255 128 C345 120, 340 76, 425 84 C500 92, 495 136, 585 122 C645 112, 685 88, 750 96"
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="2.5"
              strokeDasharray="10 10"
            />

            {/* Flow direction arrow */}
            <text x="16" y="24" fontSize="11" fill="#475569" fontWeight="600">
              Течія річки →
            </text>

            {/* Sampling Buoys */}
            {activeBuoys.map((buoy, idx) => {
              const isSelected = idx === activeSampleIdx;
              const phResult = journal[idx]?.ph;
              const testedNum = Object.keys(journal[idx] ?? {}).length;
              const ringColor = phResult?.stripColor ?? (isSelected ? '#0369A1' : '#64748B');
              return (
                <g
                  key={buoy.letter}
                  onClick={() => handleSelectSample(idx)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Обрати Пробу ${buoy.letter} (${buoy.sector})`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectSample(idx);
                    }
                  }}
                >
                  {isSelected && (
                    <circle cx={buoy.x} cy={buoy.y} r="25" fill="#0284C7" opacity="0.16" />
                  )}
                  <circle
                    cx={buoy.x}
                    cy={buoy.y}
                    r="18"
                    fill={isSelected ? '#0369A1' : '#FFFFFF'}
                    stroke={ringColor}
                    strokeWidth={isSelected ? 3 : 2.5}
                  />
                  <text
                    x={buoy.x}
                    y={buoy.y + 5}
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="700"
                    fill={isSelected ? '#FFFFFF' : '#0F172A'}
                  >
                    {buoy.letter}
                  </text>
                  <text
                    x={buoy.x}
                    y={buoy.y + 34}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="600"
                    fill="#334155"
                  >
                    {buoy.sector}
                  </text>
                  <text
                    x={buoy.x}
                    y={buoy.y - 24}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono"
                    fill={phResult ? '#0F172A' : '#64748B'}
                  >
                    {phResult ? phResult.phText : `${testedNum}/5 проб`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* 3-Column Analytical Lab Workbench */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 no-print">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Column 1: Sample Bottles (3 cols) */}
          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-500">1. Пляшки з пробами води</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-2.5">
              {activeLetters.map((letter, idx) => {
                const isActive = idx === activeSampleIdx;
                const doneCount = Object.keys(journal[idx] ?? {}).length;
                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => handleSelectSample(idx)}
                    className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                      isActive
                        ? 'bg-sky-50 border-sky-600 text-slate-950'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-white hover:border-slate-300 text-slate-800'
                    }`}
                  >
                    <svg viewBox="0 0 36 48" className="w-8 h-10 shrink-0" aria-hidden="true">
                      <rect x="13" y="2" width="10" height="5" rx="1.5" fill={isActive ? '#0369A1' : '#64748B'} />
                      <path
                        d="M14 7 L22 7 L22 14 L29 21 L29 42 C29 44.5 27 46 24.5 46 L11.5 46 C9 46 7 44.5 7 42 L7 21 L14 14 Z"
                        fill="#FFFFFF"
                        stroke={isActive ? '#0369A1' : '#64748B'}
                        strokeWidth="2"
                      />
                      <path
                        d="M9 26 L27 26 L27 42 C27 43.5 26 44 24.5 44 L11.5 44 C10 44 9 43.5 9 42 Z"
                        fill={isActive ? '#BAE6FD' : '#E2E8F0'}
                      />
                      <text x="18" y="38" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                        {letter}
                      </text>
                    </svg>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold">Проба {letter}</div>
                      <div className="text-xs text-slate-500 font-mono tabular-nums">
                        {isActive ? 'У пробірці' : `Дослідів: ${doneCount}/5`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Column 2: Central Borosilicate Test Tube Stage (5 cols) */}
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
                    Чиста порція готова
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4" />
                    Використана пробірка
                  </>
                )}
              </span>
              <span className="font-mono text-slate-700">
                {tubeUsedBy === null
                  ? `Проба ${activeLetters[activeSampleIdx]} (2 мл)`
                  : `Проба ${activeLetters[activeSampleIdx]} + ${ECO_REAGENT_LABELS[tubeUsedBy]}`}
              </span>
            </div>

            {/* SVG Test Tube & Dropper / pH Strip */}
            <div className="flex justify-center py-1">
              <svg
                viewBox="0 0 220 225"
                className={`w-56 h-56 transition-all duration-200 ${swappingTube ? 'opacity-30 -translate-y-2' : 'opacity-100'}`}
                aria-label="Лабораторна пробірка у штативі"
              >
                {/* Dropper */}
                {dropperPhase !== 'idle' && (
                  <g>
                    <rect x="103" y="4" width="14" height="18" rx="6" fill="#0369A1" />
                    <path d="M107 22 L113 22 L111 46 L109 46 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
                  </g>
                )}
                {dropperPhase === 'falling' && (
                  <circle cx="110" cy="88" r="4.5" fill="#0284C7" opacity="0.85" />
                )}

                {/* pH Indicator Strip */}
                {phStripPhase !== 'hidden' && (
                  <g
                    transform={phStripPhase === 'dipping' ? 'translate(0, 56)' : 'translate(0, 6)'}
                    className="transition-transform duration-500"
                  >
                    <rect x="103" y="14" width="14" height="86" rx="2" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
                    <rect x="103" y="68" width="14" height="32" rx="1.5" fill={phStripColor} />
                  </g>
                )}

                {/* Rack pillars & bar */}
                <rect x="44" y="128" width="8" height="84" fill="#94A3B8" />
                <rect x="168" y="128" width="8" height="84" fill="#94A3B8" />
                <rect x="38" y="124" width="144" height="8" rx="3" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1" />
                <rect x="28" y="206" width="164" height="12" rx="5" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1" />

                {/* Liquid inside tube */}
                <path
                  d="M84 114 L84 176 A26 26 0 0 0 136 176 L136 114 Z"
                  fill={
                    activeReaction?.type === 'precipitate' && activeReaction.cloudColor
                      ? activeReaction.cloudColor
                      : currentSampleSpec.baseLiquidColor
                  }
                  className="transition-colors duration-500"
                />
                <ellipse cx="110" cy="114" rx="26" ry="4" fill="#E0F2FE" opacity="0.8" />

                {/* Precipitate settling layer */}
                {activeReaction?.type === 'precipitate' && (
                  <g className="animate-precipitate">
                    <path
                      d={
                        activeReaction.style === 'curdy'
                          ? 'M86 168 Q98 160 110 166 Q122 160 134 168 L134 176 A24 24 0 0 1 86 176 Z'
                          : 'M86 174 A24 24 0 0 0 134 174 Z'
                      }
                      fill={activeReaction.color ?? '#FFFFFF'}
                      stroke="#CBD5E1"
                      strokeWidth="1"
                    />
                    <circle cx="98" cy="176" r="3" fill={activeReaction.color ?? '#FFFFFF'} />
                    <circle cx="114" cy="180" r="3.5" fill={activeReaction.color ?? '#FFFFFF'} />
                    <circle cx="124" cy="174" r="2.5" fill={activeReaction.color ?? '#FFFFFF'} />
                  </g>
                )}

                {/* Gas effervescence bubbles */}
                {activeReaction?.type === 'gas' && (
                  <g>
                    <circle cx="96" cy="164" r="3.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                    <circle cx="110" cy="172" r="4" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                    <circle cx="122" cy="158" r="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                    <circle cx="104" cy="146" r="2.8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                  </g>
                )}

                {/* Borosilicate test tube glass */}
                <path
                  d="M82 54 L82 176 A28 28 0 0 0 138 176 L138 54"
                  fill="none"
                  stroke="#475569"
                  strokeWidth="2.8"
                />
                <path d="M76 54 L144 54" stroke="#475569" strokeWidth="3.2" strokeLinecap="round" />
                <line x1="90" y1="64" x2="90" y2="168" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.7" strokeLinecap="round" />
              </svg>
            </div>

            {/* Universal pH Scale (shown when pH tested) */}
            {activeReaction?.type === 'ph' && (
              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Шкала універсального індикатора (pH 1–14)</span>
                  <span className="font-mono text-slate-950">{activeReaction.phText}</span>
                </div>
                <div className="grid grid-cols-7 gap-1 text-[10px] font-mono font-semibold text-white text-center">
                  {PH_STEPS.map((item) => {
                    const isHit = item.step === activeReaction.phStep;
                    return (
                      <div
                        key={item.step}
                        style={{ backgroundColor: item.bg }}
                        className={`py-1 rounded ${isHit ? 'ring-2 ring-slate-900 scale-105 opacity-100' : 'opacity-70'}`}
                      >
                        {item.label}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Clean & Dispose Tube Button */}
            <button
              type="button"
              onClick={handleCleanTube}
              className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                protocolWarning
                  ? 'bg-emerald-700 hover:bg-emerald-800 text-white ring-2 ring-emerald-400 ring-offset-2'
                  : tubeUsedBy !== null
                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                    : 'bg-white border border-slate-300 hover:bg-slate-50 text-slate-800'
              }`}
            >
              <Trash2 className="w-4 h-4" />
              Утилізувати та взяти чисту пробірку
            </button>

            {/* Contextual 1-Tube Protocol Warning */}
            {protocolWarning && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-950 text-xs sm:text-sm leading-relaxed space-y-1"
              >
                <div className="font-semibold flex items-center gap-1.5 text-rose-800">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Порушення лабораторної методики!
                </div>
                <p>{protocolWarning}</p>
              </div>
            )}

            {/* Live Observation Box */}
            <div className="bg-white border border-slate-200 rounded-lg p-3.5 text-sm text-slate-700" aria-live="polite">
              <div className="text-xs font-semibold text-sky-800 mb-0.5">Поточне спостереження</div>
              <p className="leading-relaxed">{observationText}</p>
            </div>
          </div>

          {/* Column 3: Reagents Shelf (4 cols) */}
          <div className="lg:col-span-4 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-500">2. Додайте один реактив у пробірку</h3>
            <div className="space-y-2">
              {ECO_REAGENT_LIST.map((reagent) => {
                const alreadyDone = Boolean(journal[activeSampleIdx]?.[reagent.key]);
                const needsClean = tubeUsedBy !== null;
                return (
                  <button
                    key={reagent.key}
                    type="button"
                    disabled={isAnimating}
                    onClick={() => handleReagentClick(reagent.key)}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                      needsClean
                        ? 'border-dashed border-amber-400 bg-amber-50/70 hover:bg-amber-100/70 text-slate-900'
                        : alreadyDone
                          ? 'border-emerald-300 bg-emerald-50/60 hover:bg-emerald-50 text-slate-900'
                          : 'border-slate-200 bg-white hover:border-sky-600 hover:bg-sky-50/40 text-slate-900'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold font-mono">{reagent.formula}</div>
                      <div className="text-xs text-slate-500 truncate">{reagent.name}</div>
                    </div>
                    <div className="text-xs font-medium shrink-0 whitespace-nowrap">
                      {needsClean ? (
                        <span className="text-amber-800">Потрібна чиста</span>
                      ) : alreadyDone ? (
                        <span className="text-emerald-700 font-semibold">Проведено</span>
                      ) : (
                        <span className="text-sky-700">Додати</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Automatic Observation Journal Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="text-base font-semibold text-slate-900">Журнал спостережень (автоматичний запис)</h2>
          <span className="text-xs text-slate-500">Заповнюється після кожного досліду</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[660px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                <th className="py-2.5 px-3 font-semibold">Проба води</th>
                <th className="py-2.5 px-3 font-semibold">pH</th>
                <th className="py-2.5 px-3 font-mono font-semibold">BaCl₂</th>
                <th className="py-2.5 px-3 font-mono font-semibold">AgNO₃</th>
                <th className="py-2.5 px-3 font-mono font-semibold">NaOH</th>
                <th className="py-2.5 px-3 font-mono font-semibold">HCl</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeLetters.map((letter, idx) => (
                <tr key={letter} className={idx === activeSampleIdx ? 'bg-sky-50/40' : 'hover:bg-slate-50/60'}>
                  <td className="py-3 px-3 font-semibold text-slate-900 whitespace-nowrap">
                    Проба {letter}
                    <span className="block text-[11px] font-normal text-slate-500">{activeBuoys[idx].sector}</span>
                  </td>
                  {ECO_REAGENT_LIST.map((r) => {
                    const rec = journal[idx]?.[r.key];
                    return (
                      <td key={r.key} className="py-3 px-3">
                        {rec ? (
                          <span
                            className={`inline-block px-2 py-0.5 text-xs font-medium rounded border ${TONE_BADGE_CLASSES[rec.tone]}`}
                          >
                            {observed(rec)}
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

      {/* Detective Conclusion & Remediation Form */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div>
          <p className="text-xs text-slate-500">Підсумковий звіт розслідування</p>
          <p className="text-sm text-slate-600 mt-2">Не треба виконувати всі досліди. Для кожної проби потрібні щонайменше дві перевірки, які разом залишають один варіант. Дані цього квесту не зберігаються й не передаються на сервер.</p>
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-slate-900 mt-0.5">
            Висновок екодетектива та екологічна рекомендація
          </h2>
        </div>

        {/* Sample Matching Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {activeLetters.map((letter, idx) => {
            const chosen = reportChoices[idx] ?? '';
            const isCorrect = submitted && chosen === assignedSamples[idx];
            const isWrong = submitted && chosen !== assignedSamples[idx];
            return (
              <div
                key={letter}
                className={`p-3.5 rounded-xl border ${
                  isCorrect
                    ? 'bg-emerald-50/70 border-emerald-500'
                    : isWrong
                      ? 'bg-rose-50/70 border-rose-400'
                      : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <label htmlFor={`eco-report-${idx}`} className="block text-sm font-semibold text-slate-900 mb-2">
                  Проба {letter} · <span className="font-normal text-xs text-slate-500">{activeBuoys[idx].sector}</span>
                </label>
                <select
                  id={`eco-report-${idx}`}
                  value={chosen}
                  onChange={(e) => {
                    setReportChoices((prev) => ({
                      ...prev,
                      [idx]: e.target.value as EcoSampleKey | '',
                    }));
                    setSubmitted(false);
                  }}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-sky-600 focus:outline-none"
                >
                  <option value="">Оберіть склад…</option>
                  {availableOptions.map((optKey) => (
                    <option key={optKey} value={optKey}>
                      {ECO_SAMPLES_MODEL[optKey].reportLabel}
                    </option>
                  ))}
                </select>
                <label htmlFor={`eco-evidence-${idx}`} className="block mt-3 text-xs font-semibold text-slate-800">Що підтверджує ваш висновок?</label>
                <textarea id={`eco-evidence-${idx}`} rows={3} maxLength={350}
                  className="w-full mt-1 rounded-lg border border-slate-300 bg-white p-2 text-sm"
                  value={evidenceNotes[idx] ?? ''}
                  onChange={(e) => { setEvidenceNotes(prev => ({ ...prev, [idx]: e.target.value })); setSubmitted(false); }}
                  placeholder="Назвіть ознаки і поясніть, як вони розрізняють варіанти."
                />
              </div>
            );
          })}
        </div>

        {/* Ecological Remediation Question */}
        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <p className="text-sm font-semibold text-slate-900">{REMEDIATION_QUESTION.prompt}</p>
          <div className="space-y-2">
            {REMEDIATION_QUESTION.options.map((opt) => {
              const active = remediationChoice === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    labAudio.playClink();
                    setRemediationChoice(opt.id);
                    setSubmitted(false);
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
        </div>

        {validationMsg && (
          <div role="status" className="p-3.5 rounded-lg bg-amber-50 border border-amber-300 text-sm text-amber-950">
            {validationMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 no-print">
          <button
            type="button"
            onClick={handleSubmitReport}
            className="px-5 py-2.5 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            Подати звіт екодетектива
          </button>
        </div>

        {/* Graded Result & Printable Protocol */}
        {submitted && (
          <div className="mt-4 p-5 sm:p-6 rounded-xl border border-emerald-600 bg-emerald-50/40 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-emerald-200">
              <div>
                <p className="text-xs font-semibold text-emerald-800">
                  Справа № {caseNumber} · Звання: {detectiveRank}
                </p>
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-slate-950 mt-0.5">
                  Результат: {correctSamplesCount} із {sampleCount} проб · Оцінка {finalScore12}/12 ({finalScore100}%)
                </h3>
                <p className="text-xs text-slate-600 mt-1">Автоматична самоперевірка оцінює склад і екорішення. Обґрунтування перевіряє викладач.</p>
                <p className="text-sm text-slate-700 mt-1">
                  Екологічне рішення:{' '}
                  <strong>{remediationCorrect ? 'підхід обрано правильно' : 'перегляньте модельний варіант із контрольованим осадженням і перевіркою води'}</strong>.
                  Це навчальний вибір, а не дозвіл на скидання стоків.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 no-print">
                <button
                  type="button"
                  onClick={handleCopyProtocol}
                  className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedReport ? 'Протокол скопійовано' : 'Копіювати протокол'}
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

            {/* Optional student info for report */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 no-print">
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Прізвище та ім’я (для звіту викладачу)"
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
              />
              <input
                type="text"
                value={studentGroup}
                onChange={(e) => setStudentGroup(e.target.value)}
                placeholder="Група / Клас"
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
              />
            </div>

            {/* Culture / Safety / Hints Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                <div className="font-semibold text-slate-900">Культура експерименту</div>
                <p className="text-slate-600 mt-1">
                  {protocolViolations === 0
                    ? 'Бездоганно! Жодної спроби змішати реактиви в одній пробірці.'
                    : `Зафіксовано порушень правила 1 пробірки: ${protocolViolations}.`}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                <div className="font-semibold text-slate-900">Техніка безпеки</div>
                <p className="text-slate-600 mt-1">
                  {safetyStatus === 'passed'
                    ? 'Повний 3-етапний інструктаж пройдено.'
                    : 'Інструктаж не пройдено або пропущено.'}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                <div className="font-semibold text-slate-900">Самостійність аналізу</div>
                <p className="text-slate-600 mt-1">
                  {unlockedHints === 0
                    ? 'Повністю самостійне розслідування без підказок (0 із 4).'
                    : `Відкрито етапів підказок і пояснень: ${unlockedHints} із 4.`}
                </p>
              </div>
            </div>

            {/* Verified Equations */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
              <div className="text-sm font-semibold text-slate-900">
                Правильні висновки та скорочені йонні рівняння справи № {caseNumber}:
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc list-inside">
                {assignedSamples.map((key, idx) => (
                  <li key={idx}>
                    <strong>Проба {activeLetters[idx]}:</strong>{' '}
                    <span className="font-mono text-xs">{ECO_SAMPLES_MODEL[key].equationNote}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="no-print">
              <button
                type="button"
                onClick={() => startNewCase(difficulty)}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                Розпочати нову справу
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Safety Briefing Modal (3 Stages) */}
      {safetyModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="eco-safety-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4">
              <h2 id="eco-safety-title" className="text-lg font-semibold text-slate-950">
                Допуск до лабораторії: Техніка безпеки
              </h2>
              <button
                type="button"
                onClick={() => setSafetyModalOpen(false)}
                aria-label="Закрити"
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
              {['1. Захист і поведінка', '2. Реактиви й чистота', '3. Утилізація'].map((label, idx) => {
                const stepNum = idx + 1;
                return (
                  <div
                    key={label}
                    className={`px-3 py-2 rounded-lg border text-center ${
                      stepNum === safetyStep
                        ? 'bg-sky-50 border-sky-600 text-sky-900'
                        : stepNum < safetyStep
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    {label}
                  </div>
                );
              })}
            </div>

            <div className="bg-[#F7F9FB] border border-slate-200 rounded-xl p-5 space-y-3">
              <h3 className="text-base font-semibold text-slate-900">
                {ECO_SAFETY_STAGES[safetyStep - 1].title}
              </h3>
              <ul className="space-y-2 text-sm text-slate-700 list-disc list-inside leading-relaxed">
                {ECO_SAFETY_STAGES[safetyStep - 1].items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  if (safetyStatus === 'pending') setSafetyStatus('skipped');
                  setSafetyModalOpen(false);
                }}
                className="text-xs text-slate-500 hover:text-slate-800 underline"
              >
                Пропустити (для викладача)
              </button>
              <div className="flex items-center gap-2">
                {safetyStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setSafetyStep((s) => s - 1)}
                    className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
                  >
                    Назад
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (safetyStep < 3) {
                      setSafetyStep((s) => s + 1);
                    } else {
                      labAudio.playSuccess();
                      setSafetyStatus('passed');
                      setSafetyModalOpen(false);
                    }
                  }}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white"
                >
                  {safetyStep === 3 ? 'Отримати допуск' : 'Далі'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4-Stage Progressive Hints & Case Key Modal */}
      {hintsModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="eco-hints-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 space-y-4 shadow-xl max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4">
              <h2 id="eco-hints-title" className="text-lg font-semibold text-slate-950">
                Поетапні підказки та ключі
              </h2>
              <button
                type="button"
                onClick={() => {
                  setPendingKeyConfirm(false);
                  setHintsModalOpen(false);
                }}
                aria-label="Закрити"
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 bg-sky-50 border border-sky-200 rounded-lg p-3">
              Підказки відкриваються послідовно — від стратегії аналізу до ключа поточної справи. Кількість відкритих
              рівнів фіксується у підсумковому звіті.
            </p>

            <div className="space-y-3">
              {[
                {
                  stage: 1,
                  title: 'Етап 1. Алгоритм дослідження (стратегія)',
                  content: (
                    <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-700">
                      <li>Спершу виміряйте pH усіх проб за допомогою універсальної смужки.</li>
                       <li>Якщо дві проби мають однаковий pH, оберіть незалежну перевірку на свіжій порції.</li>
                    </ol>
                  ),
                },
                {
                  stage: 2,
                  title: 'Етап 2. Ознаки якісних реакцій',
                  content: (
                    <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
                      <li><strong>HCl → газ CO₂↑:</strong> карбонат-йон CO₃²⁻ (Na₂CO₃).</li>
                      <li>Однаковий білий осад може мати різний склад. Зіставте його з іншими ознаками, перш ніж робити висновок.</li>
                      <li>Відсутність видимих змін теж є результатом, але лише за умов цієї моделі.</li>
                    </ul>
                  ),
                },
                {
                  stage: 3,
                  title: 'Етап 3. Скорочені йонні рівняння',
                  content: (
                    <ul className="space-y-1.5 font-mono text-xs text-slate-800 list-disc list-inside">
                      <li>Fe³⁺ + 3OH⁻ → Fe(OH)₃↓ ; Ba²⁺ + SO₄²⁻ → BaSO₄↓</li>
                      <li>Cu²⁺ + 2OH⁻ → Cu(OH)₂↓ (для поглибленої справи)</li>
                      <li>Ag⁺ + Cl⁻ → AgCl↓</li>
                      <li>CO₃²⁻ + 2H⁺ → H₂O + CO₂↑</li>
                    </ul>
                  ),
                },
                {
                  stage: 4,
                  title: `Етап 4. Ключ перевірки (Справа № ${caseNumber})`,
                  content: (
                    <ul className="space-y-1 text-sm text-slate-800 list-disc list-inside">
                      {assignedSamples.map((key, idx) => (
                        <li key={idx}>
                          <strong>Проба {activeLetters[idx]}:</strong> {ECO_SAMPLES_MODEL[key].reportLabel}
                        </li>
                      ))}
                    </ul>
                  ),
                },
              ].map((item) => {
                const isUnlocked = item.stage <= unlockedHints && (item.stage < 3 || submitted);
                const canUnlock = item.stage === unlockedHints + 1 && (item.stage < 3 || submitted);
                return (
                  <div
                    key={item.stage}
                    className={`rounded-xl border overflow-hidden ${
                      isUnlocked ? 'border-sky-500 bg-white' : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 bg-slate-50 border-b border-slate-100">
                      <span className="text-sm font-semibold text-slate-900">{item.title}</span>
                      {isUnlocked ? (
                        <span className="text-xs font-semibold text-emerald-700">Відкрито</span>
                      ) : canUnlock ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (item.stage === 4) {
                              setPendingKeyConfirm(true);
                            } else {
                              setUnlockedHints(item.stage);
                            }
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg text-white ${
                            item.stage === 4 ? 'bg-amber-600 hover:bg-amber-700' : 'bg-sky-700 hover:bg-sky-800'
                          }`}
                        >
                          Відкрити етап {item.stage}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          {item.stage >= 3 && !submitted ? 'Після подання звіту' : `Спочатку етап ${item.stage - 1}`}
                        </span>
                      )}
                    </div>

                    {isUnlocked && <div className="p-4">{item.content}</div>}

                    {!isUnlocked && item.stage === 4 && canUnlock && pendingKeyConfirm && (
                      <div className="p-4 bg-amber-50 border-t border-amber-200 space-y-3 text-xs text-amber-950">
                        <p>
                          <strong>Увага!</strong> Цей крок розкриє правильні відповіді для всіх проб поточної справи.
                          Відкрити ключ?
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setPendingKeyConfirm(false);
                              setUnlockedHints(4);
                            }}
                            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg"
                          >
                            Так, відкрити ключ
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingKeyConfirm(false)}
                            className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 font-medium rounded-lg"
                          >
                            Скасувати
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
