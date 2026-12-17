import React, { useState } from 'react';
import { CheckCircle2, Flame, HelpCircle, Minus, Plus, TestTube } from 'lucide-react';
import { labAudio } from '../../utils/labAudio';
import { StationGuideBar } from '../StationGuideBar';

interface Station4Props {
  isCompleted: boolean;
  onComplete: () => void;
  onMistake: () => void;
  onUseHint: () => void;
  onLogObservation: (title: string, detail: string, equation?: string) => void;
  onNextStation: () => void;
}

type ReactionKey = 'co2' | 'h2' | 'o2';
type GasTestKey = 'limewater' | 'burningSplint' | 'glowingSplint';

interface GasExperiment {
  key: ReactionKey;
  title: string;
  reactants: string;
  gasFormula: string;
  correctTest: GasTestKey;
  equation: string;
  positiveResult: string;
  liquidColor: string;
  solidLabel: string;
}

const EXPERIMENTS: GasExperiment[] = [
  {
    key: 'co2',
    title: 'Реактор 1: Мармур + хлоридна кислота',
    reactants: 'CaCO₃ + 2HCl',
    gasFormula: 'CO₂↑',
    correctTest: 'limewater',
    equation: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑',
    positiveResult: 'Вапняна вода Ca(OH)₂ помутніла внаслідок утворення нерозчинного CaCO₃↓ — підтверджено газ CO₂.',
    liquidColor: '#E0F2FE',
    solidLabel: 'CaCO₃',
  },
  {
    key: 'h2',
    title: 'Реактор 2: Цинк + хлоридна кислота',
    reactants: 'Zn + 2HCl',
    gasFormula: 'H₂↑',
    correctTest: 'burningSplint',
    equation: 'Zn + 2HCl → ZnCl₂ + H₂↑',
    positiveResult: 'Запалена скіпка спричинила характерний приглушений звук («гавкіт») — підтверджено чистий водень H₂.',
    liquidColor: '#DBEAFE',
    solidLabel: 'Zn',
  },
  {
    key: 'o2',
    title: 'Реактор 3: Гідроген пероксид + каталізатор MnO₂',
    reactants: 'H₂O₂ (MnO₂)',
    gasFormula: 'O₂↑',
    correctTest: 'glowingSplint',
    equation: '2H₂O₂ —(MnO₂)→ 2H₂O + O₂↑',
    positiveResult: 'Тліюча скіпка яскраво спалахнула полум’ям — підтверджено виділення кисню O₂.',
    liquidColor: '#F0F9FF',
    solidLabel: 'MnO₂',
  },
];

const TEST_TOOLS: Array<{ key: GasTestKey; label: string; short: string }> = [
  { key: 'limewater', label: 'Вапняна вода Ca(OH)₂', short: 'Пропускання газу крізь розчин' },
  { key: 'burningSplint', label: 'Запалена скіпка', short: 'Перевірка на горючість газу' },
  { key: 'glowingSplint', label: 'Тліюча скіпка', short: 'Перевірка підтримання горіння' },
];

export const Station4Gases: React.FC<Station4Props> = ({
  isCompleted,
  onComplete,
  onMistake,
  onUseHint,
  onLogObservation,
  onNextStation,
}) => {
  const [selectedExp, setSelectedExp] = useState<ReactionKey>('co2');
  const [verifiedGases, setVerifiedGases] = useState<Record<ReactionKey, boolean>>({
    co2: isCompleted,
    h2: isCompleted,
    o2: isCompleted,
  });
  const [activeEffect, setActiveEffect] = useState<'none' | 'milky' | 'pop' | 'flare' | 'extinguish'>('none');
  const [observationText, setObservationText] = useState(
    'Спочатку виберіть один із 3 реакторів вище, а потім натисніть на потрібну кнопку перевірки газу під установкою.',
  );

  // Equation balancing for H2O2 -> H2O + O2 (correct: 2, 2, 1)
  const [coeffA, setCoeffA] = useState<number>(isCompleted ? 2 : 1);
  const [coeffB, setCoeffB] = useState<number>(isCompleted ? 2 : 1);
  const [coeffC, setCoeffC] = useState<number>(1);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [showHint, setShowHint] = useState(false);

  const currentExp = EXPERIMENTS.find((e) => e.key === selectedExp) ?? EXPERIMENTS[0];
  const verifiedCount = Object.values(verifiedGases).filter(Boolean).length;
  const allGasesTested = verifiedCount === 3;
  const isBalanced = coeffA === 2 && coeffB === 2 && coeffC === 1;

  const currentAction = !allGasesTested
    ? `Ліворуч перемикайте реактори 1, 2 і 3 та натискайте під схемою на відповідний якісний тест для кожного газу (підтверджено ${verifiedCount} із 3).`
    : !isBalanced
      ? 'Праворуч кнопками «+» та «−» підберіть найменші цілі коефіцієнти в рівнянні розкладу H₂O₂, щоб кількість атомів H і O збіглася.'
      : !isCompleted
        ? 'Усі гази підтверджено й рівняння урівняно — натисніть праворуч кнопку «Перевірити станцію 4».'
        : 'Станцію 4 пройдено! Натисніть «Перейти до станції 5» для приготування розчину.';

  const handleRunTest = (testKey: GasTestKey) => {
    if (testKey === currentExp.correctTest) {
      if (currentExp.key === 'co2') {
        labAudio.playFizz();
        setActiveEffect('milky');
      } else if (currentExp.key === 'h2') {
        labAudio.playPop();
        setActiveEffect('pop');
      } else {
        labAudio.playFizz();
        setActiveEffect('flare');
      }

      setVerifiedGases((prev) => ({ ...prev, [currentExp.key]: true }));
      setObservationText(currentExp.positiveResult);
      onLogObservation(`Якісна проба газу (${currentExp.gasFormula})`, currentExp.positiveResult, currentExp.equation);
      return;
    }

    labAudio.playError();
    onMistake();
    if (currentExp.key === 'co2' && (testKey === 'burningSplint' || testKey === 'glowingSplint')) {
      setActiveEffect('extinguish');
      setObservationText(
        'Скіпка згасла, адже CO₂ не підтримує горіння. Однак для надійної якісної ідентифікації саме CO₂ (на відміну від N₂) використайте вапняну воду Ca(OH)₂.',
      );
    } else if (currentExp.key === 'h2' && testKey === 'limewater') {
      setActiveEffect('none');
      setObservationText('Змін у вапняній воді немає: H₂ не реагує з Ca(OH)₂. Спробуйте тест із запаленою скіпкою.');
    } else if (currentExp.key === 'h2' && testKey === 'glowingSplint') {
      setActiveEffect('none');
      setObservationText('Скіпка, що тліє, не підпалює водень — для цього потрібне відкрите полум’я (запалена скіпка).');
    } else if (currentExp.key === 'o2' && testKey === 'limewater') {
      setActiveEffect('none');
      setObservationText('Вапняна вода залишилася прозорою: O₂ не утворює осаду з Ca(OH)₂. Застосуйте тліючу скіпку.');
    } else {
      setActiveEffect('none');
      setObservationText(
        'Для класичної якісної реакції на кисень O₂ методично використовують саме тліючу (а не запалену) скіпку.',
      );
    }
  };

  const handleVerifyStation = () => {
    if (!allGasesTested) {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: 'Проведіть успішну якісну пробу для всіх трьох газів (CO₂, H₂ та O₂) у реакторах ліворуч.',
      });
      return;
    }

    const leftH = coeffA * 2;
    const leftO = coeffA * 2;
    const rightH = coeffB * 2;
    const rightO = coeffB * 1 + coeffC * 2;

    if (leftH !== rightH || leftO !== rightO || !isBalanced) {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: `Коефіцієнти підібрано неправильно (потрібні найменші цілі числа)! Зараз ліворуч: H = ${leftH}, O = ${leftO}; праворуч: H = ${rightH}, O = ${rightO}.`,
      });
      return;
    }

    labAudio.playSuccess();
    onLogObservation(
      'Газовий аналіз та стехіометрія виконані',
      'Усі три гази (CO₂, H₂, O₂) підтверджено, рівняння 2H₂O₂ → 2H₂O + O₂↑ урівняно. Отримано 4-ту цифру коду: 5.',
      '2H₂O₂ —(MnO₂)→ 2H₂O + O₂↑',
    );
    setFeedback({
      type: 'success',
      text: 'Відмінно! Усі гази ідентифіковано, а сума коефіцієнтів у рівнянні 2H₂O₂ → 2H₂O + O₂↑ (2 + 2 + 1 = 5) дає четверту цифру коду.',
    });
    onComplete();
  };

  const adjustCoeff = (setter: React.Dispatch<React.SetStateAction<number>>, delta: number) => {
    labAudio.playClink();
    setter((prev) => Math.max(1, Math.min(6, prev + delta)));
  };

  return (
    <div className="space-y-5">
      <StationGuideBar
        steps={[
          { id: 'co2', label: 'Підтвердьте CO₂ (Реактор 1)', done: verifiedGases.co2 },
          { id: 'h2', label: 'Підтвердьте H₂ (Реактор 2)', done: verifiedGases.h2 },
          { id: 'o2', label: 'Підтвердьте O₂ (Реактор 3)', done: verifiedGases.o2 },
          { id: 'balance', label: 'Урівняйте рівняння H₂O₂', done: isBalanced && isCompleted },
        ]}
        currentAction={currentAction}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Gas Apparatus (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="mb-4">
              <p className="text-xs text-slate-500">Крок 1 · Оберіть газовий реактор, а потім проведіть тест під схемою</p>
              <h3 className="text-base font-semibold text-slate-900 mt-0.5">{currentExp.title}</h3>
            </div>

            {/* Reactor Tabs */}
            <div className="grid grid-cols-3 gap-2 pb-4 border-b border-slate-100">
              {EXPERIMENTS.map((exp) => {
                const active = selectedExp === exp.key;
                const done = verifiedGases[exp.key];
                return (
                  <button
                    key={exp.key}
                    type="button"
                    onClick={() => {
                      labAudio.playClink();
                      setSelectedExp(exp.key);
                      setActiveEffect('none');
                    }}
                    className={`px-3 py-2.5 rounded-lg border text-left transition-colors ${
                      active
                        ? 'bg-sky-700 border-sky-700 text-white'
                        : done
                          ? 'bg-emerald-50/70 border-emerald-300 text-slate-900 hover:bg-emerald-50'
                          : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-xs font-semibold">{exp.reactants}</span>
                      {done && <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-sky-200' : 'text-emerald-600'}`} />}
                    </div>
                    <div className={`text-[11px] mt-0.5 ${active ? 'text-sky-100' : 'text-slate-500'}`}>
                      {done ? `Виявлено: ${exp.gasFormula}` : 'Очікує проби'}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Interactive Gas Apparatus SVG */}
            <div className="mt-4 bg-[#F7F9FB] border border-slate-200 rounded-xl p-4 flex flex-col items-center">
              <svg viewBox="0 0 380 185" className="w-full max-w-md h-44" aria-label="Схема реактора виділення газу">
                <path
                  d="M74 42 L74 72 L44 148 Q40 158 52 158 L116 158 Q128 158 124 148 L94 72 L94 42"
                  fill="#FFFFFF"
                  stroke="#475569"
                  strokeWidth="2.3"
                />
                <path
                  d="M54 124 L45 148 Q42 156 52 156 L116 156 Q126 156 123 148 L114 124 Z"
                  fill={currentExp.liquidColor}
                />
                <circle cx="68" cy="148" r="4.5" fill={currentExp.key === 'o2' ? '#1E293B' : '#94A3B8'} />
                <circle cx="82" cy="150" r="5" fill={currentExp.key === 'o2' ? '#334155' : '#64748B'} />
                <circle cx="98" cy="149" r="4" fill={currentExp.key === 'o2' ? '#1E293B' : '#94A3B8'} />

                <circle cx="76" cy="136" r="2.8" fill="#0284C7" opacity="0.6" className="animate-bubble-rise" />
                <circle cx="88" cy="132" r="2.4" fill="#0284C7" opacity="0.6" className="animate-bubble-rise" />
                <circle cx="82" cy="122" r="2.2" fill="#0284C7" opacity="0.5" className="animate-bubble-rise" />

                <rect x="72" y="34" width="24" height="14" rx="2" fill="#334155" />

                <path
                  d="M84 34 L84 18 L248 18 L248 92"
                  fill="none"
                  stroke="#475569"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <path
                  d="M225 56 L225 142 A23 23 0 0 0 271 142 L271 56"
                  fill="#FFFFFF"
                  stroke="#475569"
                  strokeWidth="2.3"
                />
                {activeEffect === 'milky' ? (
                  <path
                    d="M227 102 L227 142 A21 21 0 0 0 269 142 L269 102 Z"
                    fill="#E2E8F0"
                    stroke="#CBD5E1"
                    strokeWidth="1"
                  />
                ) : (
                  <path
                    d="M227 110 L227 142 A21 21 0 0 0 269 142 L269 110 Z"
                    fill="#F1F5F9"
                    opacity="0.6"
                  />
                )}

                {activeEffect === 'pop' && (
                  <g>
                    <circle cx="248" cy="52" r="20" fill="#F97316" opacity="0.3" />
                    <circle cx="248" cy="52" r="11" fill="#FACC15" opacity="0.85" />
                    <text x="276" y="48" fontSize="11" fontWeight="700" fill="#B45309">
                      СПАЛАХ!
                    </text>
                  </g>
                )}
                {activeEffect === 'flare' && (
                  <g className="animate-flame-flicker">
                    <path d="M248 24 C260 44 260 66 248 78 C236 66 236 44 248 24 Z" fill="#F59E0B" />
                    <path d="M248 42 C254 54 254 66 248 75 C242 66 242 54 248 42 Z" fill="#FEF08A" />
                  </g>
                )}
                {activeEffect === 'milky' && (
                  <text x="280" y="128" fontSize="11" fontWeight="600" fill="#0F172A">
                    Помутніння CaCO₃↓
                  </text>
                )}

                <text x="84" y="176" textAnchor="middle" fontSize="11" fill="#475569" fontFamily="IBM Plex Mono">
                  {currentExp.reactants}
                </text>
                <text x="248" y="176" textAnchor="middle" fontSize="11" fill="#475569" fontFamily="IBM Plex Mono">
                  Збір газу ({verifiedGases[currentExp.key] ? currentExp.gasFormula : '?'})
                </text>
              </svg>

              {/* Test Tool Buttons */}
              <div className="w-full mt-3">
                <p className="text-xs text-slate-600 mb-2">
                  Крок 2 · Натисніть на правильний спосіб перевірки газу з обраного реактора:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {TEST_TOOLS.map((tool) => (
                    <button
                      key={tool.key}
                      type="button"
                      onClick={() => handleRunTest(tool.key)}
                      className="px-3 py-2.5 bg-white hover:bg-sky-50 border border-slate-300 hover:border-sky-600 rounded-lg text-left transition-colors"
                    >
                      <div className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                        {tool.key === 'limewater' ? (
                          <TestTube className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                        ) : (
                          <Flame className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        )}
                        <span>{tool.label}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{tool.short}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-full mt-4 pt-3.5 border-t border-slate-200 text-sm text-slate-700">
                <span className="font-semibold text-slate-900">Спостереження: </span>
                {observationText}
              </div>
            </div>
          </section>
        </div>

        {/* Right Balancing & Verification Deck (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <p className="text-xs text-slate-500">Крок 3 · Закон збереження маси речовин</p>
              <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                Урівняйте рівняння розкладу гідроген пероксиду
              </h3>
            </div>

            <div className="bg-[#F7F9FB] border border-slate-200 rounded-xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-base font-semibold text-slate-900">
                <div className="inline-flex items-center border border-slate-300 bg-white rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => adjustCoeff(setCoeffA, -1)}
                    aria-label="Зменшити коефіцієнт перед H2O2"
                    className="p-1.5 hover:bg-slate-100 text-slate-700"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center tabular-nums text-sky-800">{coeffA}</span>
                  <button
                    type="button"
                    onClick={() => adjustCoeff(setCoeffA, 1)}
                    aria-label="Збільшити коефіцієнт перед H2O2"
                    className="p-1.5 hover:bg-slate-100 text-slate-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span>H₂O₂</span>
                <span className="text-slate-500 text-sm">→</span>

                <div className="inline-flex items-center border border-slate-300 bg-white rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => adjustCoeff(setCoeffB, -1)}
                    aria-label="Зменшити коефіцієнт перед H2O"
                    className="p-1.5 hover:bg-slate-100 text-slate-700"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center tabular-nums text-sky-800">{coeffB}</span>
                  <button
                    type="button"
                    onClick={() => adjustCoeff(setCoeffB, 1)}
                    aria-label="Збільшити коефіцієнт перед H2O"
                    className="p-1.5 hover:bg-slate-100 text-slate-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span>H₂O +</span>

                <div className="inline-flex items-center border border-slate-300 bg-white rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => adjustCoeff(setCoeffC, -1)}
                    aria-label="Зменшити коефіцієнт перед O2"
                    className="p-1.5 hover:bg-slate-100 text-slate-700"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center tabular-nums text-sky-800">{coeffC}</span>
                  <button
                    type="button"
                    onClick={() => adjustCoeff(setCoeffC, 1)}
                    aria-label="Збільшити коефіцієнт перед O2"
                    className="p-1.5 hover:bg-slate-100 text-slate-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span>O₂↑</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 text-xs font-mono tabular-nums">
                <div className="bg-white border border-slate-200 rounded-lg p-2.5 text-center">
                  <div className="text-slate-500">Атоми H (ліворуч / праворуч)</div>
                  <div className="text-sm font-semibold mt-0.5 text-slate-900">
                    {coeffA * 2} / {coeffB * 2}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-2.5 text-center">
                  <div className="text-slate-500">Атоми O (ліворуч / праворуч)</div>
                  <div className="text-sm font-semibold mt-0.5 text-slate-900">
                    {coeffA * 2} / {coeffB + coeffC * 2}
                  </div>
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-600">
              Прогрес якісних проб: {verifiedCount} із 3 газів підтверджено.
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            {feedback && (
              <div
                role="status"
                className={`p-3.5 rounded-lg border text-sm leading-relaxed ${
                  feedback.type === 'error'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}
              >
                {feedback.text}
              </div>
            )}

            {showHint && (
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                <strong className="font-semibold text-slate-900">Методична підказка:</strong> CO₂ спричиняє помутніння
                вапняної води (<span className="font-mono">CaCO₃↓</span>); H₂ дає характерний глухий звук від запаленої
                скіпки; O₂ запалює тліючу скіпку. Для урівнювання <span className="font-mono">H₂O₂</span> поставте двійку
                перед пероксидом і водою.
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {!isCompleted ? (
                <button
                  type="button"
                  onClick={handleVerifyStation}
                  className="flex-1 px-4 py-2.5 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  Перевірити станцію 4
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNextStation}
                  className="flex-1 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  Перейти до станції 5
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (!showHint) onUseHint();
                  setShowHint((v) => !v);
                }}
                className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <HelpCircle className="w-4 h-4" />
                Підказка
              </button>
            </div>

            {isCompleted && (
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  Станцію 4 зараховано
                </span>
                <span className="font-mono font-semibold text-slate-900">Цифра 4 коду: 5</span>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
