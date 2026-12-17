import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  HelpCircle,
  Lock,
  Printer,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getKitchenProtocolWarning,
  KITCHEN_CULINARY_QUESTION,
  KITCHEN_POWDERS_MODEL,
  KITCHEN_REAGENT_LABELS,
  KITCHEN_REAGENTS,
  KitchenDifficulty,
  KitchenPowderKey,
  KitchenReactionResult,
  KitchenReagentKey,
  shuffleKitchenPowders,
} from '../data/kitchenQuestData';
import { labAudio } from '../utils/labAudio';
import { StationGuideBar } from './StationGuideBar';

type KitchenJournalRow = Partial<Record<KitchenReagentKey, KitchenReactionResult>>;

const TONE_BADGE: Record<KitchenReactionResult['tone'], string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  'blue-black': 'bg-indigo-950 text-indigo-100 border-indigo-900',
  crimson: 'bg-rose-100 text-rose-900 border-rose-300',
  turquoise: 'bg-teal-100 text-teal-900 border-teal-300',
  gas: 'bg-sky-100 text-sky-900 border-sky-300',
  cloudy: 'bg-slate-50 text-slate-800 border-slate-300',
  amber: 'bg-amber-50 text-amber-900 border-amber-200',
};

export function kitchenObservation(reagent: KitchenReagentKey, r: KitchenReactionResult) {
  if (reagent === 'water') return r.type === 'dissolve' ? 'Прозорий розчин' : 'Видно тверді частинки';
  if (reagent === 'iodine') return r.type === 'iodine-positive' ? 'Темно-синє забарвлення' : 'Йодне забарвлення не змінилося';
  if (reagent === 'vinegar' || reagent === 'sodaSolution') return r.type === 'gas' ? 'Бульбашки газу' : 'Без бульбашок';
  if (r.powderState === 'settled') return 'Видно осад; pH за кольором не визначаємо';
  if (r.tone === 'crimson') return 'Малиновий відтінок';
  if (r.tone === 'turquoise') return 'Синьо-бірюзовий відтінок';
  return 'Фіолетовий відтінок';
}

const CABBAGE_SCALE = [
  { id: 'acid', label: 'Кисле', color: '#E11D48' },
  { id: 'neutral', label: 'Близьке до нейтрального', color: '#7E22CE' },
  { id: 'weak-base', label: 'Слаболужне', color: '#0D9488' },
];

export const KitchenChemistryQuest: React.FC = () => {
  const [difficulty, setDifficulty] = useState<KitchenDifficulty>('standard');
  const [caseNumber, setCaseNumber] = useState<number>(() => 100 + Math.floor(Math.random() * 89));
  const [assignedPowders, setAssignedPowders] = useState<KitchenPowderKey[]>(() =>
    shuffleKitchenPowders('standard'),
  );
  const [activeJarIdx, setActiveJarIdx] = useState<number>(0);
  const [cupUsedBy, setCupUsedBy] = useState<KitchenReagentKey | null>(null);
  const [activeReaction, setActiveReaction] = useState<KitchenReactionResult | null>(null);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [swappingCup, setSwappingCup] = useState<boolean>(false);
  const [pouringDrop, setPouringDrop] = useState<boolean>(false);

  const [journal, setJournal] = useState<KitchenJournalRow[]>([{}, {}, {}, {}]);
  const [experimentCount, setExperimentCount] = useState<number>(0);
  const [violationsCount, setViolationsCount] = useState<number>(0);
  const [protocolWarning, setProtocolWarning] = useState<string | null>(null);
  const [tasteWarning, setTasteWarning] = useState<boolean>(false);
  const [observationText, setObservationText] = useState<string>(
    'Насипано чисту порцію з Банки №1. Оберіть реагент праворуч — радимо почати з теплої води, розчину йоду або відвару червоної капусти.',
  );

  // Hints modal
  const [hintsOpen, setHintsOpen] = useState<boolean>(false);
  const [unlockedHints, setUnlockedHints] = useState<number>(0);
  const [confirmKey, setConfirmKey] = useState<boolean>(false);

  // Final expertise form
  const [guesses, setGuesses] = useState<Record<number, KitchenPowderKey | ''>>({});
  const [evidenceNotes, setEvidenceNotes] = useState<Record<number,string>>({});
  const [culinaryAnswer, setCulinaryAnswer] = useState<string>('');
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

  const jarCount = assignedPowders.length;
  const currentPowderKey = assignedPowders[activeJarIdx] ?? 'soda';
  const currentPowderSpec = KITCHEN_POWDERS_MODEL[currentPowderKey];

  const jarsTestedAtLeastOnce = journal.filter((r) => Object.keys(r).length >= 1).length;
  const optionKeys: KitchenPowderKey[] =
    difficulty === 'advanced'
      ? ['soda', 'citric', 'starch', 'salt', 'chalk']
      : ['soda', 'citric', 'starch', 'salt'];

  const sufficient = assignedPowders.map((_, i) => {
    const records = Object.entries(journal[i] ?? {}) as [KitchenReagentKey, KitchenReactionResult][];
    return records.length >= 2 && optionKeys.filter(k => records.every(([key, r]) =>
      kitchenObservation(key, KITCHEN_POWDERS_MODEL[k].reactions[key]) === kitchenObservation(key, r)
    )).length === 1;
  });
  const jarsTestedTwice = sufficient.filter(Boolean).length;
  const filledGuessesCount = assignedPowders.filter((_, idx) => Boolean(guesses[idx])).length;

  const currentAction =
    jarsTestedAtLeastOnce < jarCount
      ? `Обирайте по черзі баночки №1–№${jarCount} ліворуч та перевіряйте їх реагентами праворуч (почніть із теплої води, йоду або відвару червоної капусти; перевірено ${jarsTestedAtLeastOnce} із ${jarCount}).`
      : cupUsedBy !== null && jarsTestedTwice < jarCount
        ? 'У склянці вже проведено дослід — натисніть «Взяти чисту склянку» або перейдіть до іншої баночки ліворуч.'
        : jarsTestedTwice < jarCount
          ? `Знайдіть для кожної баночки дві або більше ознаки, які відрізняють її від інших варіантів (${jarsTestedTwice} із ${jarCount}).`
          : filledGuessesCount < jarCount || !culinaryAnswer
            ? `Заповніть розділ «Акт експертизи» нижче: підпишіть усі ${jarCount} баночок і дайте відповідь на прикладне кулінарно-хімічне запитання.`
            : !submitted
              ? 'Усі висновки готові — натисніть «Затвердити акт експертизи», щоб отримати оцінку й рівняння реакцій.'
              : 'Експертизу завершено! Ви можете скопіювати протокол, зберегти в PDF або розпочати нову експертизу.';

  const startNewCase = (nextDiff: KitchenDifficulty = difficulty) => {
    clearTimers();
    labAudio.playClink();
    const nextList = shuffleKitchenPowders(nextDiff);
    setDifficulty(nextDiff);
    setCaseNumber((n) => n + 1);
    setAssignedPowders(nextList);
    setActiveJarIdx(0);
    setCupUsedBy(null);
    setActiveReaction(null);
    setIsAnimating(false);
    setPouringDrop(false);
    setJournal(nextList.map(() => ({})));
    setExperimentCount(0);
    setViolationsCount(0);
    setProtocolWarning(null);
    setTasteWarning(false);
    setUnlockedHints(0);
    setConfirmKey(false);
    setGuesses({});
    setEvidenceNotes({});
    setSwappingCup(false);
    setCulinaryAnswer('');
    setValidationMsg(null);
    setSubmitted(false);
    setCopied(false);
    setObservationText(
      `Розпочато нову експертизу (${nextDiff === 'advanced' ? '5 білих порошків із крейдою CaCO₃' : '4 базові порошки'}). У чисту склянку відібрано порцію з Банки №1.`,
    );
  };

  const resetCupClean = (animate = true) => {
    clearTimers();
    setIsAnimating(false);
    setPouringDrop(false);
    setCupUsedBy(null);
    setActiveReaction(null);
    setProtocolWarning(null);
    setTasteWarning(false);
    if (animate) {
      setSwappingCup(true);
      schedule(() => setSwappingCup(false), 240);
    }
  };

  const handleSelectJar = (idx: number) => {
    if (idx === activeJarIdx && cupUsedBy === null && !isAnimating) return;
    labAudio.playClink();
    setActiveJarIdx(idx);
    resetCupClean(true);
    setObservationText(
      `Взято чисту склянку та відібрано свіжу порцію порошку з Банки №${idx + 1}. Оберіть реагент праворуч.`,
    );
  };

  const handleReagentClick = (reagentKey: KitchenReagentKey) => {
    if (isAnimating) return;

    if (cupUsedBy !== null) {
      labAudio.playError();
      setViolationsCount((v) => v + 1);
      setProtocolWarning(getKitchenProtocolWarning(cupUsedBy, reagentKey));
      return;
    }

    setIsAnimating(true);
    setProtocolWarning(null);
    setTasteWarning(false);
    setPouringDrop(true);
    labAudio.playDrop();

    const reaction = currentPowderSpec.reactions[reagentKey];
    schedule(() => {
      setPouringDrop(false);
      setIsAnimating(false);
      setCupUsedBy(reagentKey);
      setActiveReaction(reaction);
      setExperimentCount((c) => c + 1);
      if (reaction.type === 'gas') {
        labAudio.playFizz();
      }
      setJournal((prev) =>
        prev.map((row, idx) => (idx === activeJarIdx ? { ...row, [reagentKey]: reaction } : row)),
      );
      setObservationText(
        `Банка №${activeJarIdx + 1} + ${KITCHEN_REAGENT_LABELS[reagentKey]}: ${kitchenObservation(reagentKey, reaction)}`,
      );
    }, 520);
  };

  const handleTryTaste = () => {
    labAudio.playError();
    setViolationsCount((v) => v + 1);
    setTasteWarning(true);
  };

  const handleSubmit = () => {
    setValidationMsg(null);
    if (isAnimating) { setValidationMsg('Дочекайтеся завершення досліду.'); return; }
    const noEvidence = sufficient.findIndex(ok => !ok);
    if (noEvidence !== -1) {
      setValidationMsg(`Банка №${noEvidence + 1}: доказів недостатньо. Проведіть іншу перевірку, щоб розрізнити варіанти.`);
      return;
    }
    const noExplanation = assignedPowders.findIndex((_,i) => !evidenceNotes[i]?.trim());
    if (noExplanation !== -1) {
      setValidationMsg(`Запишіть обґрунтування для банки №${noExplanation + 1}.`);
      return;
    }
    const missing = assignedPowders
      .map((_, idx) => idx + 1)
      .filter((num) => !guesses[num - 1]);
    if (missing.length > 0) {
      labAudio.playError();
      setValidationMsg(`Визначте речовину для всіх баночок! Ще не підписано: № ${missing.join(', ')}.`);
      return;
    }
    if (!culinaryAnswer) {
      labAudio.playError();
      setValidationMsg('Дайте відповідь на прикладне кулінарно-хімічне запитання перед затвердженням акта.');
      return;
    }
    labAudio.playSuccess();
    setSubmitted(true);
  };

  const correctCount = assignedPowders.reduce(
    (acc, key, idx) => acc + (guesses[idx] === key ? 1 : 0),
    0,
  );
  const culinaryCorrect =
    KITCHEN_CULINARY_QUESTION.options.find((o) => o.id === culinaryAnswer)?.correct ?? false;
  const totalPoints = jarCount + 1;
  const earnedPoints = correctCount + (culinaryCorrect ? 1 : 0);
  const rawPercent = Math.round((earnedPoints / totalPoints) * 100);
  const score100 = rawPercent;
  const score12 = Math.round((earnedPoints / totalPoints) * 12);

  const expertRank =
    correctCount === jarCount && culinaryCorrect && violationsCount === 0
      ? 'Експерт-хімік вищої категорії'
      : correctCount >= jarCount - 1
        ? 'Кулінарний аналітик'
        : 'Дослідник-початківець';

  const handleCopyProtocol = async () => {
    const lines = [
      `АКТ ЕКСПЕРТИЗИ «ХІМІЯ НА КУХНІ: БІЛІ ПОРОШКИ» (Експертиза № ${caseNumber})`,
      `Студент(ка): ${studentName || 'Не вказано'} | Група / Клас: ${studentGroup || 'Не вказано'}`,
      `Рівень: ${difficulty === 'advanced' ? 'Поглиблений (5 порошків із крейдою CaCO₃)' : 'Стандартний (4 порошки)'}`,
      `Результат: ${correctCount}/${jarCount} порошків + прикладне запитання (${culinaryCorrect ? 'правильно' : 'помилка'}) → ${score12}/12 балів (${score100}%)`,
      `Звання: ${expertRank} | Дослідів: ${experimentCount} | Порушень безпеки/методики: ${violationsCount} | Підказок: ${unlockedHints}/4`,
      '',
      'Підтверджені речовини та рівняння:',
      ...assignedPowders.map((key, idx) => `• Банка №${idx + 1}: ${KITCHEN_POWDERS_MODEL[key].equationNote}`),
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
    <div className="mx-auto max-w-[1200px] px-3 sm:px-6 py-5 space-y-6">
      {/* Header & Quest Controls */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-2">
              <span>Прикладний квест побутової хімії</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">Експертиза № {caseNumber}</span>
              <span aria-hidden="true">·</span>
              <span>Навчальна модель · Без куштування</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-950">
              Хімія на кухні: Експертиза білих порошків
            </h1>
            <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
              На кухонній полиці переплуталися {jarCount} прозорі баночки з однаковими на вигляд білими порошками
              (харчова сода, лимонна кислота, крохмаль, кухонна сіль{difficulty === 'advanced' ? ' та крейда' : ''}).
              Визначте вміст кожної баночки за ознаками у віртуальній моделі. Не куштуйте невідомих порошків і не повторюйте експертизу з реальними невідомими речовинами.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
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
              onClick={() => startNewCase(difficulty)}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Нова експертиза
            </button>
          </div>
        </div>

        {/* Difficulty Switcher & Counters */}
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
              Базова (4 порошки)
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
              Поглиблена (5 порошків із крейдою CaCO₃)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 font-mono tabular-nums">
            <span>Дослідів: <strong className="text-slate-900">{experimentCount}</strong></span>
            <span aria-hidden="true">·</span>
            <span>
              Порушень методики/ТБ:{' '}
              <strong className={violationsCount > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                {violationsCount}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* Live Step-by-Step Guide */}
      <div className="no-print">
        <StationGuideBar
          steps={[
            {
              id: 'select',
              label: `Перевірте баночки №1–№${jarCount} (${jarsTestedAtLeastOnce}/${jarCount})`,
              done: jarsTestedAtLeastOnce === jarCount,
            },
            {
              id: 'confirm',
              label: `Мінімум 2 проби на порошок (${jarsTestedTwice}/${jarCount})`,
              done: jarsTestedTwice === jarCount,
            },
            {
              id: 'identify',
              label: `Заповніть акт (${filledGuessesCount}/${jarCount})`,
              done: filledGuessesCount === jarCount && Boolean(culinaryAnswer),
            },
            { id: 'submit', label: 'Затвердіть експертизу', done: submitted },
          ]}
          currentAction={currentAction}
        />
      </div>

      {/* 3-Column Kitchen-Lab Workbench */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 no-print">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Column 1: Jars with White Powders (3 cols) */}
          <div className="lg:col-span-3 space-y-2.5">
            <h2 className="text-xs font-semibold text-slate-500">1. Оберіть баночку з порошком</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-2.5">
              {assignedPowders.map((_, idx) => {
                const isActive = idx === activeJarIdx;
                const doneCount = Object.keys(journal[idx] ?? {}).length;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectJar(idx)}
                    className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                      isActive
                        ? 'bg-sky-50 border-sky-600 text-slate-950'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-white hover:border-slate-300 text-slate-800'
                    }`}
                  >
                    {/* Crisp SVG Kitchen Glass Jar */}
                    <svg viewBox="0 0 40 48" className="w-8 h-10 shrink-0" aria-hidden="true">
                      <rect x="10" y="3" width="20" height="6" rx="2" fill={isActive ? '#0369A1' : '#64748B'} />
                      <rect
                        x="7"
                        y="10"
                        width="26"
                        height="34"
                        rx="5"
                        fill="#FFFFFF"
                        stroke={isActive ? '#0369A1' : '#64748B'}
                        strokeWidth="2"
                      />
                      {/* White powder mound inside jar */}
                      <path
                        d="M9 28 Q20 22 31 28 L31 41 Q31 42 29 42 L11 42 Q9 42 9 41 Z"
                        fill="#F1F5F9"
                        stroke="#CBD5E1"
                        strokeWidth="1"
                      />
                      <text x="20" y="37" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                        №{idx + 1}
                      </text>
                    </svg>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold">Банка №{idx + 1}</div>
                      <div className="text-xs text-slate-500 font-mono tabular-nums">
                        {isActive ? 'У склянці' : `Проб: ${doneCount}/5`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Column 2: Central Glass Beaker & Inspection Stage (5 cols) */}
          <div className="lg:col-span-5 bg-[#F7F9FB] border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span
                className={`font-semibold flex items-center gap-1.5 ${
                  cupUsedBy === null ? 'text-emerald-700' : 'text-amber-800'
                }`}
              >
                {cupUsedBy === null ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Чиста порція готова
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4" />
                    Проба використана
                  </>
                )}
              </span>
              <span className="font-mono text-slate-700">
                {cupUsedBy === null
                  ? `Банка №${activeJarIdx + 1}`
                  : `Банка №${activeJarIdx + 1} + ${KITCHEN_REAGENT_LABELS[cupUsedBy]}`}
              </span>
            </div>

            {/* Subtle physical appearance cue (non-spoiling) */}
            <div className="text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2">
              <span className="font-semibold text-slate-800">Зовнішній вигляд: </span>
              Білий порошок. За виглядом склад не встановити.
            </div>

            {/* Animated SVG Beaker with Powder & Reagent */}
            <div className="flex justify-center py-1">
              <svg
                viewBox="0 0 220 190"
                className={`w-56 h-48 transition-all duration-200 ${swappingCup ? 'opacity-30 -translate-y-2' : 'opacity-100'}`}
                aria-label="Склянка з білим порошком для досліду"
              >
                {/* Dropper / Pouring indicator */}
                {pouringDrop && (
                  <g>
                    <rect x="103" y="4" width="14" height="18" rx="6" fill="#0369A1" />
                    <path d="M107 22 L113 22 L111 44 L109 44 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
                    <circle cx="110" cy="76" r="4.5" fill="#0284C7" />
                  </g>
                )}

                {/* Liquid fill when reagent added */}
                {activeReaction && (
                  <>
                    <path
                      d="M58 94 L58 156 Q58 166 68 166 L152 166 Q162 166 162 156 L162 94 Z"
                      fill={activeReaction.liquidColor}
                      className="transition-colors duration-500"
                    />
                    <ellipse cx="110" cy="94" rx="52" ry="4.5" fill={activeReaction.liquidColor} opacity="0.9" />
                  </>
                )}

                {/* Powder state at bottom of beaker */}
                {(!activeReaction || activeReaction.powderState === 'wet') && (
                  <path
                    d="M72 165 Q110 132 148 165 Z"
                    fill={activeReaction?.type === 'iodine-negative' ? '#FDE68A' : '#FFFFFF'}
                    stroke="#CBD5E1"
                    strokeWidth="1.4"
                  />
                )}
                {activeReaction?.powderState === 'dark-blue' && (
                  <path
                    d="M70 165 Q110 132 150 165 Z"
                    fill="#1E1B4B"
                    stroke="#312E81"
                    strokeWidth="1.4"
                  />
                )}
                {(activeReaction?.powderState === 'settled' || activeReaction?.powderState === 'cloudy') && (
                  <path
                    d="M64 165 Q110 148 156 165 Z"
                    fill="#FFFFFF"
                    opacity={activeReaction.powderState === 'cloudy' ? 0.65 : 0.95}
                    stroke="#CBD5E1"
                    strokeWidth="1"
                  />
                )}

                {/* Gas effervescence bubbles (CO2) */}
                {activeReaction?.type === 'gas' && (
                  <g>
                    <circle cx="84" cy="148" r="4" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                    <circle cx="102" cy="154" r="4.8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                    <circle cx="120" cy="144" r="3.8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                    <circle cx="136" cy="152" r="3.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                    <circle cx="110" cy="130" r="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble-rise" />
                  </g>
                )}

                {/* Glass Beaker Outline */}
                <path
                  d="M55 48 L55 156 Q55 168 67 168 L153 168 Q165 168 165 156 L165 48"
                  fill="none"
                  stroke="#475569"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path d="M48 48 L57 48 M163 48 L172 48" stroke="#475569" strokeWidth="2.8" strokeLinecap="round" />
                <line x1="65" y1="62" x2="65" y2="152" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.7" strokeLinecap="round" />

                {/* Measurement ticks */}
                <line x1="150" y1="100" x2="162" y2="100" stroke="#64748B" strokeWidth="1.2" />
                <line x1="154" y1="125" x2="162" y2="125" stroke="#64748B" strokeWidth="1.2" />
                <line x1="150" y1="148" x2="162" y2="148" stroke="#64748B" strokeWidth="1.2" />
              </svg>
            </div>

            {/* Red Cabbage Indicator Scale (shown when cabbage reagent used) */}
            {activeReaction?.type === 'indicator' && activeReaction.powderState !== 'settled' && (
              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                <div className="text-xs font-semibold text-slate-700">
                  Кольори капустяного індикатора в цій моделі · не вимірювання pH
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-[11px] font-medium text-white text-center">
                  {CABBAGE_SCALE.map((band) => {
                    const hit = band.id === activeReaction.indicatorBand;
                    return (
                      <div
                        key={band.id}
                        style={{ backgroundColor: band.color }}
                        className={`py-1.5 px-1 rounded ${hit ? 'ring-2 ring-slate-900 opacity-100 font-semibold' : 'opacity-60'}`}
                      >
                        {band.label}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Clean Cup & Safety Trap Buttons */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  labAudio.playClink();
                  resetCupClean(true);
                  setObservationText(
                    `Взято чисту склянку зі свіжою порцією з Банки №${activeJarIdx + 1}. Можна проводити наступну пробу.`,
                  );
                }}
                className={`flex-1 py-2.5 px-3.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                  protocolWarning
                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white ring-2 ring-emerald-400 ring-offset-2'
                    : cupUsedBy !== null
                      ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                      : 'bg-white border border-slate-300 hover:bg-slate-50 text-slate-800'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                Взяти чисту склянку
              </button>

              <button
                type="button"
                onClick={handleTryTaste}
                className="px-3 py-2.5 rounded-lg border border-slate-300 bg-white hover:border-rose-400 hover:bg-rose-50 text-xs font-medium text-slate-700 whitespace-nowrap"
              >
                Спробувати на смак
              </button>
            </div>

            {tasteWarning && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-950 text-xs sm:text-sm leading-relaxed space-y-1"
              >
                <div className="font-semibold flex items-center gap-1.5 text-rose-800">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  Заборонено правилами техніки безпеки!
                </div>
                <p>
                  Невідомі білі порошки ніколи не куштують на смак: на кухні чи в лабораторії схожий вигляд можуть
                  мати пральні засоби, бура або токсичні солі. Користуйтеся лише фізико-хімічними пробами.
                </p>
              </div>
            )}

            {protocolWarning && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-950 text-xs sm:text-sm leading-relaxed space-y-1"
              >
                <div className="font-semibold flex items-center gap-1.5 text-rose-800">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Порушення правила чистої проби!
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

          {/* Column 3: Everyday Reagents Shelf (4 cols) */}
          <div className="lg:col-span-4 space-y-2.5">
            <h2 className="text-xs font-semibold text-slate-500">2. Додайте домашній реагент</h2>
            <div className="space-y-2">
              {KITCHEN_REAGENTS.map((reagent) => {
                const alreadyDone = Boolean(journal[activeJarIdx]?.[reagent.key]);
                const needsClean = cupUsedBy !== null;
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
                      <div className="text-sm font-semibold">{reagent.label}</div>
                      <div className="text-xs text-slate-500">
                        <span className="font-mono">{reagent.formula}</span> · {reagent.subtitle}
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

      {/* Automatic Expertise Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="text-base font-semibold text-slate-900">Таблиця спостережень експертизи</h2>
          <span className="text-xs text-slate-500">Автоматична фіксація результатів</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                <th className="py-2.5 px-3 font-semibold">Зразок</th>
                <th className="py-2.5 px-3 font-semibold">Вода (H₂O)</th>
                <th className="py-2.5 px-3 font-semibold">Йод (I₂)</th>
                <th className="py-2.5 px-3 font-semibold">Оцет (CH₃COOH)</th>
                <th className="py-2.5 px-3 font-semibold">Відвар капусти</th>
                <th className="py-2.5 px-3 font-semibold">Розчин соди</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignedPowders.map((_, idx) => (
                <tr key={idx} className={idx === activeJarIdx ? 'bg-sky-50/40' : 'hover:bg-slate-50/60'}>
                  <td className="py-3 px-3 font-semibold text-slate-900 whitespace-nowrap">Банка №{idx + 1}</td>
                  {KITCHEN_REAGENTS.map((r) => {
                    const rec = journal[idx]?.[r.key];
                    return (
                      <td key={r.key} className="py-3 px-3">
                        {rec ? (
                          <span
                            className={`inline-block px-2 py-0.5 text-xs font-medium rounded border ${TONE_BADGE[rec.tone]}`}
                          >
                            {kitchenObservation(r.key, rec)}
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

      {/* Final Expertise Form & Culinary-Chemistry Question */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div>
          <p className="text-xs text-slate-500">Підсумковий висновок</p>
          <p className="text-sm text-slate-600 mt-2">Не виконуйте всі проби підряд: для кожної банки потрібні щонайменше дві ознаки, що залишають один варіант. Відповіді не зберігаються та не передаються на сервер.</p>
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-slate-900 mt-0.5">
            Акт експертизи білих порошків
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {assignedPowders.map((trueKey, idx) => {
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
                <label htmlFor={`kitchen-guess-${idx}`} className="block text-sm font-semibold text-slate-900 mb-2">
                  Банка №{idx + 1}
                </label>
                <select
                  id={`kitchen-guess-${idx}`}
                  value={chosen}
                  onChange={(e) => {
                    setGuesses((prev) => ({
                      ...prev,
                      [idx]: e.target.value as KitchenPowderKey | '',
                    }));
                    setSubmitted(false);
                  }}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-sky-600 focus:outline-none"
                >
                  <option value="">Оберіть речовину...</option>
                  {optionKeys.map((k) => (
                    <option key={k} value={k}>
                      {KITCHEN_POWDERS_MODEL[k].reportLabel}
                    </option>
                  ))}
                </select>
                <label className="block mt-3 text-xs font-semibold" htmlFor={`kitchen-evidence-${idx}`}>Які ознаки підтверджують висновок?</label>
                <textarea id={`kitchen-evidence-${idx}`} rows={3} maxLength={350}
                  className="w-full mt-1 rounded-lg border border-slate-300 bg-white p-2 text-sm"
                  value={evidenceNotes[idx] ?? ''}
                  onChange={e => { setEvidenceNotes(prev => ({...prev,[idx]:e.target.value})); setSubmitted(false); }}
                />
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <p className="text-sm font-semibold text-slate-900">{KITCHEN_CULINARY_QUESTION.prompt}</p>
          <div className="space-y-2">
            {KITCHEN_CULINARY_QUESTION.options.map((opt) => {
              const active = culinaryAnswer === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    labAudio.playClink();
                    setCulinaryAnswer(opt.id);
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
            Затвердити акт експертизи
          </button>
        </div>

        {/* Graded Protocol */}
        {submitted && (
          <div className="mt-4 p-5 sm:p-6 rounded-xl border border-emerald-600 bg-emerald-50/40 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-emerald-200">
              <div>
                <p className="text-xs font-semibold text-emerald-800">
                  Експертиза № {caseNumber} · Звання: {expertRank}
                </p>
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-slate-950 mt-0.5">
                  Результат: {correctCount} із {jarCount} порошків · Оцінка {score12}/12 ({score100}%)
                </h3>
                <p className="text-xs text-slate-600 mt-1">Автоматично перевіряються вибрані відповіді. Пояснення оцінює викладач.</p>
                <p className="text-sm text-slate-700 mt-1">
                  Прикладне запитання:{' '}
                  <strong>
                    {culinaryCorrect
                      ? 'правильно (виділення CO₂↑ розпушує тісто)'
                      : 'потребує уточнення (правильна відповідь — взаємодія кислоти із содою виділяє CO₂↑)'}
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
                  {copied ? 'Акт скопійовано' : 'Копіювати акт'}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 no-print">
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Прізвище та ім’я (для акта експертизи)"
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

            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
              <div className="text-sm font-semibold text-slate-900">
                Хімічне пояснення та рівняння реакцій:
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc list-inside">
                {assignedPowders.map((key, idx) => (
                  <li key={idx}>
                    <strong>Банка №{idx + 1}:</strong>{' '}
                    <span className="font-mono text-xs">{KITCHEN_POWDERS_MODEL[key].equationNote}</span>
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
                Провести нову експертизу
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
          aria-labelledby="kitchen-hints-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 space-y-4 shadow-xl max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4">
              <h2 id="kitchen-hints-title" className="text-lg font-semibold text-slate-950">
                Поетапні підказки експертизи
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
                  title: 'Етап 1. З чого почати експертизу',
                  body: (
                    <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-700">
                      <li>Порівняйте, чи залишаються тверді частинки після додавання води.</li>
                      <li>Підберіть другу пробу, яка відрізнить порошки з однаковою першою ознакою.</li>
                    </ol>
                  ),
                },
                {
                  stage: 2,
                  title: 'Етап 2. Характерні ознаки кожної речовини',
                  body: (
                    <ul className="list-disc list-inside space-y-1.5 text-sm text-slate-700">
                      <li>Темно-синє забарвлення у пробі з йодом, зміна кольору індикатора та бульбашки — різні типи ознак.</li>
                      <li>Для висновку зіставте їх: самі бульбашки не розрізняють усі порошки.</li>
                    </ul>
                  ),
                },
                {
                  stage: 3,
                  title: 'Етап 3. Рівняння хімічних реакцій',
                  body: (
                    <ul className="list-disc list-inside space-y-1.5 font-mono text-xs text-slate-800">
                      <li>NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂↑</li>
                      <li>C₆H₈O₇ + 3NaHCO₃ → Na₃C₆H₅O₇ + 3H₂O + 3CO₂↑</li>
                      <li>Крохмаль із розчином йоду дає темно-синє забарвлення. Це якісна ознака, а не стехіометричне рівняння.</li>
                      {difficulty === 'advanced' && (
                        <li>CaCO₃ + 2CH₃COOH → (CH₃COO)₂Ca + H₂O + CO₂↑</li>
                      )}
                    </ul>
                  ),
                },
                {
                  stage: 4,
                  title: `Етап 4. Ключ перевірки (Експертиза № ${caseNumber})`,
                  body: (
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-800">
                      {assignedPowders.map((k, idx) => (
                        <li key={idx}>
                          <strong>Банка №{idx + 1}:</strong> {KITCHEN_POWDERS_MODEL[k].reportLabel}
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
                              setConfirmKey(true);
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
                          {item.stage >= 3 && !submitted ? 'Після подання акта' : `Спочатку етап ${item.stage - 1}`}
                        </span>
                      )}
                    </div>

                    {isUnlocked && <div className="p-4">{item.body}</div>}

                    {!isUnlocked && item.stage === 4 && canUnlock && confirmKey && (
                      <div className="p-4 bg-amber-50 border-t border-amber-200 space-y-3 text-xs text-amber-950">
                        <p>
                          <strong>Увага!</strong> Це розкриє правильний вміст усіх баночок поточної експертизи.
                          Відкрити ключ?
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmKey(false);
                              setUnlockedHints(4);
                            }}
                            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg"
                          >
                            Так, відкрити ключ
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmKey(false)}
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
