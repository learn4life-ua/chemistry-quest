import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  HelpCircle,
  Lock,
  Printer,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getMetalProtocolWarning,
  METAL_AMPHOTERIC_QUESTION,
  METAL_REAGENT_LABELS,
  METAL_REAGENTS,
  MetalKey,
  MetalReactionResult,
  MetalReagentKey,
  METALS_MODEL,
  REACTIVITY_SERIES,
  shuffleMetals,
} from '../data/metalQuestData';
import { labAudio } from '../utils/labAudio';
import { StationGuideBar } from './StationGuideBar';

type MetalJournalRow = Partial<Record<MetalReagentKey, MetalReactionResult>>;

const TONE_BADGE: Record<MetalReactionResult['tone'], string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  pink: 'bg-pink-100 text-pink-900 border-pink-300',
  'gas-strong': 'bg-sky-100 text-sky-950 border-sky-300',
  'gas-mid': 'bg-cyan-50 text-cyan-900 border-cyan-300',
  green: 'bg-emerald-100 text-emerald-950 border-emerald-300',
  copper: 'bg-orange-100 text-orange-950 border-orange-300',
  'copper-green': 'bg-teal-100 text-teal-950 border-teal-300',
};

const ALL_METAL_KEYS: MetalKey[] = ['Mg', 'Al', 'Zn', 'Fe', 'Cu'];
const DENSITY: Record<MetalKey, string> = { Mg: '1,74', Al: '2,70', Zn: '7,14', Fe: '7,87', Cu: '8,96' };

function seen(key: MetalReagentKey, a: MetalReactionResult): string {
  if (key === 'cuso4') return a.metalState === 'copper-coat' || a.metalState === 'copper-specks'
    ? 'На поверхні видно рудуватий наліт' : 'Видимої зміни поверхні немає';
  if (a.tone === 'pink') return 'Бульбашки й рожевий відтінок біля зразка';
  if (a.tone === 'green') return 'Бульбашки й блідо-зелений відтінок розчину';
  return a.gas === 'none' ? 'Видимих змін немає' : 'Бульбашки безбарвного газу';
}

export const MetalCodeQuest: React.FC = () => {
  const [caseNumber, setCaseNumber] = useState<number>(() => 400 + Math.floor(Math.random() * 89));
  const [assignedMetals, setAssignedMetals] = useState<MetalKey[]>(() => shuffleMetals());
  const [activeSampleIdx, setActiveSampleIdx] = useState<number>(0);
  const [tubeUsedBy, setTubeUsedBy] = useState<MetalReagentKey | null>(null);
  const [activeReaction, setActiveReaction] = useState<MetalReactionResult | null>(null);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [pouringDrop, setPouringDrop] = useState<boolean>(false);
  const [oxideLagActive, setOxideLagActive] = useState<boolean>(false);
  const [swappingTube, setSwappingTube] = useState<boolean>(false);
  const [showSeries, setShowSeries] = useState<boolean>(true);

  const [journal, setJournal] = useState<MetalJournalRow[]>([{}, {}, {}, {}, {}]);
  const [experimentCount, setExperimentCount] = useState<number>(0);
  const [violationsCount, setViolationsCount] = useState<number>(0);
  const [protocolWarning, setProtocolWarning] = useState<string | null>(null);
  const [observationText, setObservationText] = useState<string>(
    'У чисту пробірку поміщено металеві гранули Зразка №1. Оберіть реагент праворуч — наприклад, розбавлену HCl, розчин NaOH або гарячу воду.',
  );

  // Hints modal
  const [hintsOpen, setHintsOpen] = useState<boolean>(false);
  const [unlockedHints, setUnlockedHints] = useState<number>(0);
  const [confirmKey, setConfirmKey] = useState<boolean>(false);

  // Final identification form
  const [guesses, setGuesses] = useState<Record<number, MetalKey | ''>>({});
  const [densityShown, setDensityShown] = useState<Record<number, boolean>>({});
  const [evidence, setEvidence] = useState<Record<number, string>>({});
  const [amphotericAnswer, setAmphotericAnswer] = useState<string>('');
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [studentName, setStudentName] = useState<string>('');
  const [studentGroup, setStudentGroup] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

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

  const currentMetalKey = assignedMetals[activeSampleIdx] ?? 'Mg';
  const currentMetalSpec = METALS_MODEL[currentMetalKey];

  const testedOnceCount = journal.filter((r) => Object.keys(r).length >= 1).length;
  const sufficient = assignedMetals.map((key, idx) => {
    const records = Object.entries(journal[idx] ?? {}) as [MetalReagentKey, MetalReactionResult][];
    if (!records.length) return false;
    const compatible = ALL_METAL_KEYS.filter(k => records.every(([r, v]) => seen(r, METALS_MODEL[k].reactions[r]) === seen(r,v)));
    return densityShown[idx] ? compatible.includes(key) : records.length >= 2 && compatible.length === 1;
  });
  const testedTwiceCount = sufficient.filter(Boolean).length;
  const filledGuessesCount = assignedMetals.filter((_, idx) => Boolean(guesses[idx] && evidence[idx]?.trim())).length;
  const currentAction = submitted ? 'Зіставте свої докази з поясненнями у звіті.'
    : isAnimating ? 'Спостерігайте за поверхнею зразка й рідиною.'
    : tubeUsedBy !== null ? 'Для наступної реакції візьміть свіжий зразок у чистій пробірці.'
    : testedTwiceCount < 5 ? `Зберіть достатньо доказів для всіх зразків (${testedTwiceCount}/5). Якщо ознаки збігаються, звіртеся з даними про густину.`
    : 'Запишіть склад і докази для кожного зразка, дайте відповідь на запитання та подайте звіт.';

  const startNewCase = () => {
    clearTimers();
    labAudio.playClink();
    setCaseNumber((n) => n + 1);
    setAssignedMetals(shuffleMetals());
    setActiveSampleIdx(0);
    setTubeUsedBy(null);
    setActiveReaction(null);
    setIsAnimating(false);
    setPouringDrop(false);
    setOxideLagActive(false);
    setJournal([{}, {}, {}, {}, {}]);
    setExperimentCount(0);
    setViolationsCount(0);
    setProtocolWarning(null);
    setUnlockedHints(0);
    setConfirmKey(false);
    setGuesses({});
    setDensityShown({});
    setEvidence({});
    setSwappingTube(false);
    setAmphotericAnswer('');
    setValidationMsg(null);
    setSubmitted(false);
    setCopied(false);
    setObservationText(
      'Згенеровано нову серію з 5 зашифрованих металевих зразків. У чисту пробірку внесено Зразок №1. Оберіть реагент праворуч.',
    );
  };

  const resetTubeClean = (animate = true) => {
    clearTimers();
    setIsAnimating(false);
    setPouringDrop(false);
    setOxideLagActive(false);
    setTubeUsedBy(null);
    setActiveReaction(null);
    setProtocolWarning(null);
    if (animate) {
      setSwappingTube(true);
      schedule(() => setSwappingTube(false), 240);
    }
  };

  const handleSelectSample = (idx: number) => {
    if (idx === activeSampleIdx && tubeUsedBy === null && !isAnimating) return;
    labAudio.playClink();
    setActiveSampleIdx(idx);
    resetTubeClean(true);
    setObservationText(
      `Взято чисту пробірку та внесено гранули Зразка №${idx + 1}. Оберіть реагент праворуч.`,
    );
  };

  const handleReagentClick = (reagentKey: MetalReagentKey) => {
    if (isAnimating) return;

    if (tubeUsedBy !== null) {
      labAudio.playError();
      setViolationsCount((v) => v + 1);
      setProtocolWarning(getMetalProtocolWarning(tubeUsedBy, reagentKey));
      return;
    }

    setIsAnimating(true);
    setProtocolWarning(null);
    setPouringDrop(true);
    labAudio.playDrop();

    const reaction = currentMetalSpec.reactions[reagentKey];
    const finishReaction = () => {
      setOxideLagActive(false);
      setIsAnimating(false);
      setTubeUsedBy(reagentKey);
      setActiveReaction(reaction);
      setExperimentCount((c) => c + 1);
      if (reaction.gas !== 'none') {
        labAudio.playFizz();
      }
      setJournal((prev) =>
        prev.map((row, idx) => (idx === activeSampleIdx ? { ...row, [reagentKey]: reaction } : row)),
      );
      setObservationText(
        `Зразок №${activeSampleIdx + 1} + ${METAL_REAGENT_LABELS[reagentKey]}: ${seen(reagentKey, reaction)}`,
      );
    };

    schedule(() => {
      setPouringDrop(false);
      if (reaction.lagMs) {
        // Authentic induction delay while the dense Al₂O₃ protective film dissolves in HCl
        setOxideLagActive(true);
        setTubeUsedBy(reagentKey);
        setObservationText(
          `Зразок №${activeSampleIdx + 1} + ${METAL_REAGENT_LABELS[reagentKey]}: спочатку видимих змін немає. Продовжуйте спостерігати…`,
        );
        schedule(finishReaction, reaction.lagMs);
      } else {
        finishReaction();
      }
    }, 480);
  };

  const handleSubmit = () => {
    setValidationMsg(null);
    if (isAnimating) { setValidationMsg('Дочекайтеся завершення досліду.'); return; }
    const missingEvidence = sufficient.findIndex(ok => !ok);
    if (missingEvidence !== -1) {
      setValidationMsg(`Зразок №${missingEvidence + 1}: доказів недостатньо. Потрібна реакція та незалежна ознака: інша перевірка або дані про густину.`);
      return;
    }
    const missingNote = assignedMetals.findIndex((_, idx) => !evidence[idx]?.trim());
    if (missingNote !== -1) { setValidationMsg(`Запишіть обґрунтування для зразка №${missingNote + 1}.`); return; }
    const missing = assignedMetals
      .map((_, idx) => idx + 1)
      .filter((num) => !guesses[num - 1]);
    if (missing.length > 0) {
      labAudio.playError();
      setValidationMsg(`Визначте метал для всіх п’яти зразків! Ще не заповнено: № ${missing.join(', ')}.`);
      return;
    }

    // Warn gently if student accidentally picked the same metal twice
    const chosenList = assignedMetals.map((_, idx) => guesses[idx]);
    const uniqueCount = new Set(chosenList).size;
    if (uniqueCount < 5) {
      labAudio.playError();
      setValidationMsg(
        'У серії кожен із п’яти металів (Mg, Al, Zn, Fe, Cu) трапляється рівно один раз. Перевірте повторення у ваших відповідях.',
      );
      return;
    }

    if (!amphotericAnswer) {
      labAudio.playError();
      setValidationMsg('Дайте відповідь на практичне запитання про амфотерність перед перевіркою.');
      return;
    }

    labAudio.playSuccess();
    setSubmitted(true);
  };

  const correctCount = assignedMetals.reduce(
    (acc, key, idx) => acc + (guesses[idx] === key ? 1 : 0),
    0,
  );
  const amphotericCorrect =
    METAL_AMPHOTERIC_QUESTION.options.find((o) => o.id === amphotericAnswer)?.correct ?? false;

  const totalPoints = 6; // 5 metals + 1 amphotericity question
  const earnedPoints = correctCount + (amphotericCorrect ? 1 : 0);
  const rawPercent = Math.round((earnedPoints / totalPoints) * 100);
  const score100 = rawPercent;
  const score12 = Math.round((earnedPoints / totalPoints) * 12);

  const expertRank =
    correctCount === 5 && amphotericCorrect && violationsCount === 0
      ? 'Аналітик-металург вищої категорії'
      : correctCount >= 4
        ? 'Дослідник ряду активності'
        : 'Лаборант-практикант';

  // Ordered code from most active (Mg) to least active (Cu) showing true sample numbers
  const activityCodeOrder: Array<{ metal: MetalKey; sampleNum: number }> = ALL_METAL_KEYS.map(
    (metal) => ({
      metal,
      sampleNum: assignedMetals.indexOf(metal) + 1,
    }),
  );

  const handleCopyProtocol = async () => {
    const codeStr = activityCodeOrder.map((x) => `№${x.sampleNum}(${x.metal})`).join(' > ');
    const lines = [
      `ПРОТОКОЛ ЕКСПЕРТИЗИ «КОД МЕТАЛУ: 5 НЕВІДОМИХ ЗРАЗКІВ» (Експертиза № ${caseNumber})`,
      `Студент(ка): ${studentName || 'Не вказано'} | Клас / Група: ${studentGroup || 'Не вказано'}`,
      `Результат: ${correctCount}/5 металів + питання з амфотерності (${amphotericCorrect ? 'правильно' : 'помилка'}) → ${score12}/12 балів (${score100}%)`,
      `Звання: ${expertRank} | Дослідів: ${experimentCount} | Порушень методики: ${violationsCount} | Підказок: ${unlockedHints}/4`,
      `Код активності (від найактивнішого): ${codeStr}`,
      '',
      'Обґрунтування:',
      ...assignedMetals.map((_, idx) => `• Зразок №${idx+1}: ${evidence[idx] ?? ''}`),
      'Підтверджені метали та рівняння реакцій:',
      ...assignedMetals.map((key, idx) => `• Зразок №${idx + 1}: ${METALS_MODEL[key].equationNote}`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  // Bubble specs scaled to gas intensity
  const bubbleSet =
    activeReaction?.gas === 'violent'
      ? [
          { cx: 92, cy: 162, r: 4.4 },
          { cx: 101, cy: 150, r: 5.0 },
          { cx: 110, cy: 166, r: 4.8 },
          { cx: 119, cy: 155, r: 4.2 },
          { cx: 127, cy: 164, r: 3.8 },
          { cx: 96, cy: 132, r: 3.6 },
          { cx: 114, cy: 124, r: 4.5 },
          { cx: 123, cy: 138, r: 3.4 },
          { cx: 105, cy: 112, r: 3.2 },
          { cx: 118, cy: 106, r: 3.6 },
        ]
      : activeReaction?.gas === 'vigorous'
        ? [
            { cx: 95, cy: 160, r: 4.0 },
            { cx: 108, cy: 152, r: 4.4 },
            { cx: 121, cy: 162, r: 3.8 },
            { cx: 102, cy: 134, r: 3.6 },
            { cx: 115, cy: 126, r: 3.8 },
            { cx: 124, cy: 140, r: 3.2 },
            { cx: 110, cy: 112, r: 3.0 },
          ]
        : activeReaction?.gas === 'moderate'
          ? [
              { cx: 98, cy: 160, r: 3.4 },
              { cx: 112, cy: 150, r: 3.6 },
              { cx: 122, cy: 162, r: 3.0 },
              { cx: 106, cy: 132, r: 3.2 },
              { cx: 116, cy: 122, r: 2.8 },
            ]
          : activeReaction?.gas === 'slow'
            ? [
                { cx: 103, cy: 162, r: 2.6 },
                { cx: 117, cy: 156, r: 2.8 },
                { cx: 110, cy: 138, r: 2.4 },
              ]
            : [];

  return (
    <div className="mx-auto w-full max-w-[1200px] px-3 sm:px-6 py-5 space-y-6">
      <style>{`
        @keyframes metalRise {0%{transform:translate(0,0) scale(.72);opacity:0}18%{opacity:.9}83%{opacity:.72}100%{transform:translate(2px,-70px) scale(1.08);opacity:0}}
        @keyframes metalFall {0%{transform:translateY(-24px);opacity:0}15%{opacity:.95}100%{transform:translateY(31px);opacity:.95}}
        @keyframes metalMix {0%{opacity:.12}100%{opacity:1}}
        .metal-rise{animation:metalRise var(--rise,1.5s) ease-in infinite;transform-box:fill-box;transform-origin:center}
        .metal-fall{animation:metalFall .47s ease-in both}
        .metal-mix{animation:metalMix .85s ease-out both}
        @media(prefers-reduced-motion:reduce){.metal-fall,.metal-rise,.metal-mix{animation:none!important}}
      `}</style>
      {/* Header & Controls */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-2">
              <span>Ряд активності металів та амфотерність</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">Експертиза № {caseNumber}</span>
              <span aria-hidden="true">·</span>
              <span>Віртуальна експертиза</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-950">
              Код металу: 5 невідомих зразків
            </h1>
            <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
              Перед вами п’ять модельних зразків: Mg, Al, Zn, Fe і Cu. Зіставте ознаки реакцій та, за потреби, густину.
              Анімація показує можливий перебіг за умов моделі, а не точну швидкість чи температуру. Не повторюйте ці досліди самостійно.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
            <button
              type="button"
              onClick={() => setShowSeries((s) => !s)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 hover:bg-white text-slate-800 whitespace-nowrap"
            >
              {showSeries ? 'Сховати ряд активності' : 'Показати ряд активності'}
            </button>
            <button
              type="button"
              onClick={() => setHintsOpen(true)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 hover:bg-white text-slate-800 flex items-center gap-1.5 whitespace-nowrap"
            >
              <HelpCircle className="w-3.5 h-3.5 text-sky-700" />
              Підказки ({unlockedHints}/4)
            </button>
            <button
              type="button"
              onClick={startNewCase}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Нова експертиза
            </button>
          </div>
        </div>

        {/* Interactive Reference Strip: Beketov Reactivity Series */}
        {showSeries && (
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                <strong className="text-slate-800">Ряд активності металів (М. М. Бекетова)</strong> — активність
                зменшується зліва направо
              </span>
              <span className="font-mono text-slate-600 tabular-nums">
                Дослідів: <strong className="text-slate-900">{experimentCount}</strong> · Порушень:{' '}
                <strong className={violationsCount > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                  {violationsCount}
                </strong>
              </span>
            </div>
            <div className="overflow-x-auto pb-1">
              <div className="flex items-center gap-1 min-w-max font-mono text-xs">
                {REACTIVITY_SERIES.map((el) => (
                  <span
                    key={el.symbol}
                    className={`px-2 py-1 rounded border ${
                      el.isHydrogen
                        ? 'bg-rose-50 border-rose-300 text-rose-800 font-semibold'
                        : el.highlight
                          ? 'bg-sky-50 border-sky-400 text-sky-950 font-bold'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    {el.isHydrogen ? '(H₂)' : el.symbol}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-xs text-slate-500">
              За відповідних умов метали ліворуч від <span className="font-mono text-rose-800 font-semibold">(H₂)</span> можуть витісняти водень
              з розбавлених неокиснювальних кислот. <strong className="text-slate-700">Алюміній і цинк</strong> також
              реагують із розчином лугу <span className="font-mono">NaOH</span> із виділенням{' '}
              <span className="font-mono">H₂↑</span>.
            </p>
          </div>
        )}
      </section>

      {/* Live Step-by-Step Guide */}
      <div className="no-print">
        <StationGuideBar
          steps={[
            {
              id: 'scan',
              label: `Дослідіть зразки №1–№5 (${testedOnceCount}/5)`,
              done: testedOnceCount === 5,
            },
            {
              id: 'confirm',
              label: `Достатньо доказів (${testedTwiceCount}/5)`,
              done: testedTwiceCount === 5,
            },
            {
              id: 'decode',
              label: `Підпишіть метали й питання (${filledGuessesCount}/5)`,
              done: filledGuessesCount === 5 && Boolean(amphotericAnswer),
            },
            { id: 'submit', label: 'Перевірте код металу', done: submitted },
          ]}
          currentAction={currentAction}
        />
      </div>

      {/* 3-Column Analytical Metallurgy Workbench */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 no-print">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Column 1: 5 Blind Metal Specimen Vials (3 cols) */}
          <div className="lg:col-span-3 space-y-2.5">
            <h2 className="text-xs font-semibold text-slate-500">1. Оберіть невідомий зразок</h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-1 gap-2">
              {assignedMetals.map((_, idx) => {
                const isActive = idx === activeSampleIdx;
                const doneCount = Object.keys(journal[idx] ?? {}).length;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSample(idx)}
                    className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                      isActive
                        ? 'bg-sky-50 border-sky-600 text-slate-950'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-white hover:border-slate-300 text-slate-800'
                    }`}
                  >
                    {/* Crisp SVG Metal Specimen Capsule */}
                    <svg viewBox="0 0 36 46" className="w-7 h-9 shrink-0" aria-hidden="true">
                      <rect x="11" y="2" width="14" height="5" rx="1.5" fill={isActive ? '#0369A1' : '#64748B'} />
                      <path
                        d="M9 8 L27 8 L27 36 Q27 43 18 43 Q9 43 9 36 Z"
                        fill="#FFFFFF"
                        stroke={isActive ? '#0369A1' : '#64748B'}
                        strokeWidth="2"
                      />
                      {/* Blind metallic granules */}
                      <polygon points="13,38 17,32 21,38" fill="#64748B" />
                      <polygon points="18,39 22,33 25,39" fill="#94A3B8" />
                      <polygon points="11,36 14,31 17,36" fill="#475569" />
                      <text x="18" y="24" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
                        №{idx + 1}
                      </text>
                    </svg>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold">Зразок №{idx + 1}</div>
                      <div className="text-xs text-slate-500 font-mono tabular-nums">
                        {isActive ? 'У пробірці' : `Проб: ${doneCount}/4`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Column 2: Central Test Tube Stage with Live Thermometer & Gas Indicator (5 cols) */}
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
                    Чистий зразок готовий
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4" />
                    Пробірка використана
                  </>
                )}
              </span>
              <span className="font-mono text-slate-700">
                {tubeUsedBy === null
                  ? `Зразок №${activeSampleIdx + 1}`
                  : `Зразок №${activeSampleIdx + 1} + ${METAL_REAGENT_LABELS[tubeUsedBy]}`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm">
              <button type="button" disabled={!Object.keys(journal[activeSampleIdx] ?? {}).length || isAnimating}
                onClick={() => setDensityShown(prev => ({...prev,[activeSampleIdx]:true}))}
                className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold disabled:opacity-50">
                Дані про густину
              </button>
              <span aria-live="polite" className="text-slate-700">{densityShown[activeSampleIdx]
                ? `Зразок №${activeSampleIdx+1}: близько ${DENSITY[currentMetalKey]} г/см³`
                : 'Доступні після першого спостереження.'}</span>
            </div>
            <details className="text-xs text-slate-700">
              <summary className="cursor-pointer font-semibold">Довідкові густини чистих металів</summary>
              <p className="mt-2">{ALL_METAL_KEYS.map(k => `${k}: ${DENSITY[k]}`).join(' · ')} г/см³. Значення округлено для моделі.</p>
              <a className="underline" href="https://periodic-table.rsc.org/" target="_blank" rel="noopener noreferrer">Періодична таблиця Королівського хімічного товариства</a>
            </details>

            {/* Animated SVG Reaction Test Tube */}
            <div className="flex justify-center rounded-xl border border-slate-700 bg-[radial-gradient(ellipse_at_50%_33%,#4e4a69_0%,#2a2a43_62%,#1b1b31_100%)] px-2 py-3">
              <svg
                viewBox="0 0 220 205"
                className={`h-auto w-full max-w-[295px] transition-all duration-200 ${swappingTube ? 'opacity-30 -translate-y-2' : 'opacity-100'}`}
                aria-label="Пробірка з металевими гранулами та реагентом"
              >
                <defs>
                  <linearGradient id="metal-glass"><stop stopColor="#b9d8ff" stopOpacity=".48"/><stop offset=".18" stopColor="#91a7ca" stopOpacity=".16"/><stop offset=".54" stopColor="#eef2ff" stopOpacity=".08"/><stop offset=".85" stopColor="#c5d8ff" stopOpacity=".15"/><stop offset="1" stopColor="#eff6ff" stopOpacity=".4"/></linearGradient>
                  <linearGradient id="metal-silver" x2=".62" y2="1"><stop stopColor="#edf4ff"/><stop offset=".42" stopColor="#9baabf"/><stop offset="1" stopColor="#3c485d"/></linearGradient>
                  <linearGradient id="metal-copper" x2=".65" y2="1"><stop stopColor="#ffca98"/><stop offset=".38" stopColor="#bc6341"/><stop offset="1" stopColor="#632713"/></linearGradient>
                  <linearGradient id="metal-liquid-light" x2="0" y2="1"><stop stopColor="#ecf6ff" stopOpacity=".14"/><stop offset=".48" stopColor="#ecf6ff" stopOpacity=".02"/><stop offset="1" stopColor="#181a32" stopOpacity=".25"/></linearGradient>
                  <clipPath id="metal-liquid-window"><path d="M85 96 Q110 101 135 96 V165 Q135 184 110 185 Q85 184 85 165 Z"/></clipPath>
                </defs>
                <ellipse cx="110" cy="193" rx="49" ry="5" fill="#101022" opacity=".48"/>
                <path d="M82 44V165Q82 188 110 188Q138 188 138 165V44Z" fill="url(#metal-glass)"/>
                <path d="M157 43v146m-17-119h17m-13 119h31" fill="none" stroke="#79849f" strokeWidth="4" opacity=".75" strokeLinecap="round"/><path d="M156 44v142m-14-117h13" fill="none" stroke="#c7d3ec" strokeOpacity=".48" strokeWidth="1.1"/><path d="M137 67h7v7h-7" fill="none" stroke="#bac6df" strokeWidth="1.8" strokeLinejoin="round"/>
                {/* Dropper animation */}
                {pouringDrop && (
                  <g>
                    <rect x="103" y="4" width="14" height="16" rx="5" fill="#0369A1" />
                    <path d="M107 20 L113 20 L111 40 L109 40 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
                    <path className="metal-fall" d="M110 47 Q103 56 110 59 Q117 56 110 47" fill="#c4ebff" stroke="#f3faff" strokeWidth=".7"/>
                  </g>
                )}

                {/* Liquid fill when reagent added or during lag */}
                {(activeReaction || oxideLagActive) && (
                  <>
                    <path
                      d="M84 96 Q110 101 136 96 L136 166 Q136 186 110 186 Q84 186 84 166 Z"
                      fill={
                        oxideLagActive
                          ? 'rgba(224, 242, 254, 0.5)'
                          : (activeReaction?.liquidColor ?? 'rgba(224, 242, 254, 0.45)')
                      }
                      className="metal-mix transition-colors duration-500"
                    />
                    <path d="M85 96 Q110 101 135 96 V165 Q135 184 110 185 Q85 184 85 165 Z" fill="url(#metal-liquid-light)" />
                    <path d="M86 97 Q110 104 134 97" fill="none" stroke="#f1f7ff" strokeOpacity=".46" strokeWidth="1.25" />
                    <ellipse
                      cx="110"
                      cy="96"
                      rx="26"
                      ry="4"
                      fill={
                        oxideLagActive
                          ? 'rgba(186, 230, 253, 0.85)'
                          : (activeReaction?.liquidColor ?? 'rgba(224, 242, 254, 0.7)')
                      }
                    />
                  </>
                )}

                {/* Metal Granules at bottom of tube */}
                <g
                  className="transition-all duration-500"
                  opacity={activeReaction?.metalState === 'dissolved-fast' ? 0.45 : 1}
                >
                  {/* Main metallic chunks */}
                  <polygon
                    points="91,175 96,166 105,162 113,168 112,178 101,181"
                    fill={
                      activeReaction?.metalState === 'copper-coat'
                        ? 'url(#metal-copper)'
                        : 'url(#metal-silver)'
                    }
                    stroke={
                      activeReaction?.metalState === 'copper-coat'
                        ? 'url(#metal-copper)'
                        : '#334155'
                    }
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="109,175 115,165 125,166 131,175 124,182 115,184"
                    fill={
                      activeReaction?.metalState === 'copper-coat'
                        ? 'url(#metal-copper)'
                        : 'url(#metal-silver)'
                    }
                    stroke={
                      activeReaction?.metalState === 'copper-coat'
                        ? '#7C2D12'
                        : 'url(#metal-silver)'
                    }
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="98,181 104,174 114,173 121,182 111,186 102,185"
                    fill={
                      activeReaction?.metalState === 'copper-coat'
                        ? '#9A3412'
                        : '#475569'
                    }
                    stroke="#334155"
                    strokeWidth="1"
                  />
                  <path d="M96 166l9-4 8 6-10 2-12 5m24-10 10 1 6 9-10-2m-17 1 10-1 7 9" fill="none" stroke="#fff0dd" strokeOpacity=".43" strokeWidth=".8"/>
                  <path d="M92 175l10 4 10-1m-3-3 11 5 10-5m-32 6 13 4 10-3" fill="none" stroke="#15192b" strokeOpacity=".36" strokeWidth=".8"/>
                  {activeReaction?.metalState === 'copper-coat' && <g fill="#f5ad74" opacity=".72">{[[94,173],[99,168],[103,176],[107,170],[117,168],[122,170],[124,176],[128,173],[112,182],[109,176],[105,180]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%3===0?.95:.55}/>)}</g>}
                  {/* Subtle copper specks for Al + CuSO4 */}
                  {activeReaction?.metalState === 'copper-specks' && (
                    <g>
                      <circle cx="102" cy="173" r="1.8" fill="#C2410C" />
                      <circle cx="118" cy="175" r="1.5" fill="#B45309" />
                      <circle cx="110" cy="179" r="1.4" fill="#C2410C" />
                    </g>
                  )}
                </g>

                {/* Gas evolution bubbles (H2↑) */}
                {!oxideLagActive && bubbleSet.length > 0 && (
                  <g clipPath="url(#metal-liquid-window)">
                    {bubbleSet.map((b, i) => (
                      <circle
                        key={i}
                        cx={b.cx}
                        cy={160 + (i % 3) * 7}
                        r={b.r * .65}
                        fill="#e6f4ff"
                        fillOpacity=".24"
                        stroke="#eaf7ff"
                        strokeWidth=".85"
                        className="metal-rise"
                        style={{animationDelay: `${i * 117}ms`, '--rise': `${1250 + i * 67}ms`} as React.CSSProperties}
                      />
                    ))}
                  </g>
                )}

                {/* Test Tube Glass Outline */}
                <path
                  d="M82 44 L82 166 Q82 188 110 188 Q138 188 138 166 L138 44"
                  fill="none"
                  stroke="#d9e5fb"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <ellipse cx="110" cy="44" rx="30" ry="5.5" fill="#29324e" fillOpacity=".28" stroke="#dfebff" strokeWidth="1.5" />
                <line
                  x1="90"
                  y1="56"
                  x2="90"
                  y2="162"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  opacity="0.7"
                  strokeLinecap="round"
                />

                {/* Sample label tag on glass */}
                <rect x="93" y="60" width="34" height="17" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
                <text x="110" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
                  №{activeSampleIdx + 1}
                </text>
              </svg>
            </div>

            {/* Clean Test Tube Button */}
            <button
              type="button"
              onClick={() => {
                labAudio.playClink();
                resetTubeClean(true);
                setObservationText(
                  `Взято чисту пробірку зі свіжими гранулами Зразка №${activeSampleIdx + 1}. Можна додавати інший реагент.`,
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
                className="p-3.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-950 text-xs sm:text-sm leading-relaxed space-y-1"
              >
                <div className="font-semibold flex items-center gap-1.5 text-rose-800">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Порушення правила «1 дослід — 1 чиста пробірка»!
                </div>
                <p>{protocolWarning}</p>
              </div>
            )}

            {/* Live Observation Readout */}
            <div className="bg-white border border-slate-200 rounded-lg p-3.5 text-sm text-slate-700" aria-live="polite">
              <div className="text-xs font-semibold text-sky-800 mb-0.5">Поточне спостереження</div>
              <p className="leading-relaxed">{observationText}</p>
            </div>
          </div>

          {/* Column 3: 4 Reagent Bottles (4 cols) */}
          <div className="lg:col-span-4 space-y-2.5">
            <h2 className="text-xs font-semibold text-slate-500">2. Додайте реагент у пробірку</h2>
            <div className="space-y-2.5">
              {METAL_REAGENTS.map((reagent) => {
                const alreadyDone = Boolean(journal[activeSampleIdx]?.[reagent.key]);
                const needsClean = tubeUsedBy !== null;
                return (
                  <button
                    key={reagent.key}
                    type="button"
                    disabled={isAnimating}
                    onClick={() => handleReagentClick(reagent.key)}
                    className={`w-full p-3.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                      needsClean
                        ? 'border-dashed border-amber-400 bg-amber-50/70 hover:bg-amber-100/70 text-slate-900'
                        : alreadyDone
                          ? 'border-emerald-300 bg-emerald-50/60 hover:bg-emerald-50 text-slate-900'
                          : 'border-slate-200 bg-white hover:border-sky-600 hover:bg-sky-50/40 text-slate-900'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold">{reagent.label}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        <span className="font-mono font-medium text-slate-700">{reagent.formula}</span> ·{' '}
                        {reagent.subtitle}
                      </div>
                    </div>
                    <span className="text-xs font-medium shrink-0 whitespace-nowrap">
                      {needsClean ? (
                        <span className="text-amber-800">Потрібна чиста</span>
                      ) : alreadyDone ? (
                        <span className="text-emerald-700 font-semibold">Проведено</span>
                      ) : (
                        <span className="text-sky-700">Додати</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Automatic Observation Matrix Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="text-base font-semibold text-slate-900">Таблиця спостережень за зразками</h2>
          <span className="text-xs text-slate-500">Автоматичний запис кожного досліду</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                <th className="py-2.5 px-3 font-semibold">Зразок</th>
                <th className="py-2.5 px-3 font-semibold">Гаряча H₂O (+ ф/ф)</th>
                <th className="py-2.5 px-3 font-semibold">HCl (розб.)</th>
                <th className="py-2.5 px-3 font-semibold">NaOH (водн.)</th>
                <th className="py-2.5 px-3 font-semibold">CuSO₄ (блакитний)</th>
                <th className="py-2.5 px-3 font-semibold">Густина, г/см³</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignedMetals.map((_, idx) => (
                <tr key={idx} className={idx === activeSampleIdx ? 'bg-sky-50/40' : 'hover:bg-slate-50/60'}>
                  <td className="py-3 px-3 font-semibold text-slate-900 whitespace-nowrap">Зразок №{idx + 1}</td>
                  {METAL_REAGENTS.map((r) => {
                    const rec = journal[idx]?.[r.key];
                    return (
                      <td key={r.key} className="py-3 px-3">
                        {rec ? (
                          <span
                            className={`inline-block px-2 py-0.5 text-xs font-medium rounded border ${TONE_BADGE[rec.tone]}`}
                          >
                            {seen(r.key, rec)}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="py-3 px-3">{densityShown[idx] ? DENSITY[assignedMetals[idx]] : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Final Identification Form & Amphotericity Question */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div>
          <p className="text-xs text-slate-500">Підсумковий висновок</p>
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-slate-900 mt-0.5">
            Розшифрування коду металу
          </h2>
          <p className="mt-2 text-sm text-slate-600">Зіставте кілька ознак: дві розрізнювальні реакції або реакцію й дані про густину. Швидкість бульбашок сама по собі не визначає метал. Відповіді не зберігаються та не передаються на сервер.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {assignedMetals.map((trueKey, idx) => {
            const chosen = guesses[idx] ?? '';
            const isCorrect = submitted && chosen === trueKey;
            const isWrong = submitted && chosen !== trueKey;
            return (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border ${
                  isCorrect
                    ? 'bg-emerald-50/70 border-emerald-500'
                    : isWrong
                      ? 'bg-rose-50/70 border-rose-400'
                      : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <label htmlFor={`metal-guess-${idx}`} className="block text-sm font-semibold text-slate-900 mb-2">
                  Зразок №{idx + 1}
                </label>
                <select
                  id={`metal-guess-${idx}`}
                  value={chosen}
                  onChange={(e) => {
                    setGuesses((prev) => ({
                      ...prev,
                      [idx]: e.target.value as MetalKey | '',
                    }));
                    setSubmitted(false);
                  }}
                  className="w-full px-2.5 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-sky-600 focus:outline-none"
                >
                  <option value="">Оберіть метал...</option>
                  {ALL_METAL_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {METALS_MODEL[k].symbol} — {METALS_MODEL[k].nameUk}
                    </option>
                  ))}
                </select>
                <label htmlFor={`metal-evidence-${idx}`} className="mt-3 block text-xs font-semibold">На чому ґрунтується висновок?</label>
                <textarea id={`metal-evidence-${idx}`} rows={3} maxLength={350}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
                  value={evidence[idx] ?? ''} onChange={e => { setEvidence(prev => ({...prev,[idx]:e.target.value})); setSubmitted(false); }}
                />
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <p className="text-sm font-semibold text-slate-900">{METAL_AMPHOTERIC_QUESTION.prompt}</p>
          <div className="space-y-2">
            {METAL_AMPHOTERIC_QUESTION.options.map((opt) => {
              const active = amphotericAnswer === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    labAudio.playClink();
                    setAmphotericAnswer(opt.id);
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

        <div className="no-print">
          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-2.5 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            Перевірити код металу
          </button>
        </div>

        {/* Graded Protocol & Verified Activity Code */}
        {submitted && (
          <div className="mt-4 p-5 sm:p-6 rounded-xl border border-emerald-600 bg-emerald-50/40 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-emerald-200">
              <div>
                <p className="text-xs font-semibold text-emerald-800">
                  Експертиза № {caseNumber} · Звання: {expertRank}
                </p>
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-slate-950 mt-0.5">
                  Результат: {correctCount} із 5 металів · Оцінка {score12}/12 ({score100}%)
                </h3>
                <p className="text-xs text-slate-600 mt-1">Бали за склад зразків і практичне питання. Обґрунтування перевіряє викладач.</p>
                <p className="text-sm text-slate-700 mt-1">
                  Питання з амфотерності:{' '}
                  <strong>
                    {amphotericCorrect
                      ? 'правильно (луг руйнує оксидну плівку; водень виділяється під час реакції самого металу)'
                      : 'потребує уточнення (правильна відповідь — руйнування плівки Al₂O₃ лугом і реакція Al із NaOH)'}
                  </strong>
                  .
                </p>
              </div>

              <div className="flex flex-wrap gap-2 no-print">
                <button
                  type="button"
                  onClick={handleCopyProtocol}
                  className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? 'Протокол скопійовано' : 'Копіювати протокол'}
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

            {/* Decoded Reactivity Series Code */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
              <div className="text-xs font-semibold text-slate-600">
                Розшифрований код активності для цієї серії (від найактивнішого до найменш активного):
              </div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-sm">
                {activityCodeOrder.map((item, i) => (
                  <React.Fragment key={item.metal}>
                    <span className="px-2.5 py-1 rounded-md bg-sky-50 border border-sky-300 text-sky-950 font-semibold">
                      №{item.sampleNum} · {item.metal}
                    </span>
                    {i < activityCodeOrder.length - 1 && <span className="text-slate-400 font-bold">&gt;</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 no-print">
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Прізвище та ім’я (для протоколу)"
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
              />
              <input
                type="text"
                value={studentGroup}
                onChange={(e) => setStudentGroup(e.target.value)}
                placeholder="Клас / Група"
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2.5">
              <div className="text-sm font-semibold text-slate-900">
                Підтверджені метали, властивості та рівняння реакцій:
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700 list-disc list-inside">
                {assignedMetals.map((key, idx) => (
                  <li key={idx}>
                    <strong>Зразок №{idx + 1}:</strong>{' '}
                    <span className="font-mono text-xs">{METALS_MODEL[key].equationNote}</span>
                    <div className="text-xs text-slate-500 pl-5 mt-0.5">{METALS_MODEL[key].physicalSummary}</div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="no-print">
              <button
                type="button"
                onClick={startNewCase}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                Пройти нову серію зразків
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 4-Stage Progressive Hints Modal */}
      {hintsOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="metal-hints-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 space-y-4 shadow-xl max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4">
              <h2 id="metal-hints-title" className="text-lg font-semibold text-slate-950">
                Поетапні підказки експертизи металів
              </h2>
              <button
                type="button"
                onClick={() => {
                  setConfirmKey(false);
                  setHintsOpen(false);
                }}
                aria-label="Закрити"
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {[
                {
                  stage: 1,
                  title: 'Етап 1. Оптимальний алгоритм розпізнавання',
                  body: (
                    <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-700">
                      <li>Запишіть, що видно в пробірці: газ, зміну кольору або наліт на поверхні.</li>
                      <li>Якщо два зразки дають схожі ознаки, оберіть незалежну перевірку.</li>
                    </ol>
                  ),
                },
                {
                  stage: 2,
                  title: 'Етап 2. Коли ознак недостатньо',
                  body: (
                    <ul className="list-disc list-inside space-y-1.5 text-sm text-slate-700">
                      <li>Стан поверхні, концентрація й температура змінюють швидкість. Пауза чи інтенсивність бульбашок не є надійним тестом.</li>
                      <li>Зіставте надану густину з довідковими значеннями. Це окремий доказ, який не залежить від перебігу реакції.</li>
                    </ul>
                  ),
                },
                {
                  stage: 3,
                  title: 'Етап 3. Ключові рівняння реакцій',
                  body: (
                    <div className="space-y-1.5 font-mono text-xs text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <div>Mg + 2H₂O (t°) → Mg(OH)₂↓ + H₂↑</div>
                      <div>2Al + 2NaOH + 6H₂O → 2Na[Al(OH)₄] + 3H₂↑</div>
                      <div>Zn + 2NaOH + 2H₂O → Na₂[Zn(OH)₄] + H₂↑</div>
                      <div>Fe + 2HCl → FeCl₂ (блідо-зелений) + H₂↑</div>
                      <div>Fe + CuSO₄ → FeSO₄ (блідо-зелений) + Cu↓</div>
                    </div>
                  ),
                },
                {
                  stage: 4,
                  title: 'Етап 4. Ключ поточної експертизи (для самоперевірки)',
                  body: (
                    <div className="space-y-1.5 text-sm text-slate-700">
                      {assignedMetals.map((key, idx) => (
                        <div key={idx}>
                          <strong>Зразок №{idx + 1}:</strong> {METALS_MODEL[key].reportLabel}
                        </div>
                      ))}
                    </div>
                  ),
                },
              ].map((item) => {
                const isUnlocked = unlockedHints >= item.stage && (item.stage < 3 || submitted);
                const isNext = unlockedHints + 1 === item.stage && (item.stage < 3 || submitted);
                return (
                  <div key={item.stage} className="border border-slate-200 rounded-xl p-4 bg-slate-50/60 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">{item.title}</span>
                      {!isUnlocked && (
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Lock className="w-3.5 h-3.5" />
                          Закрито
                        </span>
                      )}
                    </div>
                    {isUnlocked ? (
                      item.body
                    ) : isNext ? (
                      item.stage === 4 && !confirmKey ? (
                        <button
                          type="button"
                          onClick={() => setConfirmKey(true)}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-800 text-xs font-semibold hover:bg-rose-100"
                        >
                          Відкрити ключ експертизи
                        </button>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              labAudio.playClink();
                              setUnlockedHints(item.stage);
                              setConfirmKey(false);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold"
                          >
                            {item.stage === 4 ? 'Підтвердити відкриття ключа' : `Відкрити етап ${item.stage}`}
                          </button>
                          {item.stage === 4 && (
                            <button
                              type="button"
                              onClick={() => setConfirmKey(false)}
                              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs"
                            >
                              Скасувати
                            </button>
                          )}
                        </div>
                      )
                    ) : (
                      <p className="text-xs text-slate-500">{item.stage >= 3 && !submitted ? 'Після подання звіту.' : 'Спочатку відкрийте попередній етап.'}</p>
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
