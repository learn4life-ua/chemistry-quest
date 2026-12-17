import React, { useState } from 'react';
import { CheckCircle2, Droplets, HelpCircle, RotateCcw } from 'lucide-react';
import { labAudio } from '../../utils/labAudio';
import { StationGuideBar } from '../StationGuideBar';

interface Station2Props {
  isCompleted: boolean;
  onComplete: () => void;
  onMistake: () => void;
  onUseHint: () => void;
  onLogObservation: (title: string, detail: string, equation?: string) => void;
  onNextStation: () => void;
}

type FlaskId = 'A' | 'B' | 'C' | 'D';
type SubstanceKey = 'HCl' | 'NaOH' | 'Na2SO4' | 'NaCl';
type ReagentKey = 'universal' | 'phenolphthalein' | 'methylOrange' | 'BaCl2' | 'AgNO3';

interface FlaskTestVisual {
  reagent: ReagentKey;
  liquidHex: string;
  precipitate: 'none' | 'crystalline' | 'curdy';
  phStripHex?: string;
  phText?: string;
  observation: string;
}

const TRUE_CONTENTS: Record<FlaskId, SubstanceKey> = {
  A: 'HCl',
  B: 'NaOH',
  C: 'Na2SO4',
  D: 'NaCl',
};

const REAGENTS: Array<{ key: ReagentKey; label: string; shortNote: string }> = [
  { key: 'universal', label: 'Універсальний папір', shortNote: 'Визначення pH середовища' },
  { key: 'phenolphthalein', label: 'Фенолфталеїн', shortNote: 'Індикатор на лужне середовище' },
  { key: 'methylOrange', label: 'Метиловий оранжевий', shortNote: 'Індикатор кислот і лугів' },
  { key: 'BaCl2', label: 'Розчин BaCl₂', shortNote: 'Якісний реактив на SO₄²⁻' },
  { key: 'AgNO3', label: 'Розчин AgNO₃', shortNote: 'Якісний реактив на Cl⁻' },
];

const SUBSTANCE_OPTIONS: Array<{ value: SubstanceKey; label: string }> = [
  { value: 'HCl', label: 'HCl (хлоридна кислота)' },
  { value: 'NaOH', label: 'NaOH (натрій гідроксид)' },
  { value: 'Na2SO4', label: 'Na₂SO₄ (натрій сульфат)' },
  { value: 'NaCl', label: 'NaCl (натрій хлорид)' },
];

function evaluateReaction(substance: SubstanceKey, reagent: ReagentKey): FlaskTestVisual {
  if (reagent === 'universal') {
    if (substance === 'HCl') {
      return {
        reagent,
        liquidHex: '#E0F2FE',
        precipitate: 'none',
        phStripHex: '#DC2626',
        phText: 'pH ≈ 1',
        observation: 'Індикаторний папір став яскраво-червоним (pH ≈ 1) — сильне кисле середовище.',
      };
    }
    if (substance === 'NaOH') {
      return {
        reagent,
        liquidHex: '#E0F2FE',
        precipitate: 'none',
        phStripHex: '#1D4ED8',
        phText: 'pH ≈ 13',
        observation: 'Індикаторний папір став темно-синім (pH ≈ 13) — сильне лужне середовище.',
      };
    }
    return {
      reagent,
      liquidHex: '#E0F2FE',
      precipitate: 'none',
      phStripHex: '#65A30D',
      phText: 'pH ≈ 7',
      observation: 'Індикаторний папір залишився жовто-зеленим (pH ≈ 7) — нейтральне середовище.',
    };
  }

  if (reagent === 'phenolphthalein') {
    if (substance === 'NaOH') {
      return {
        reagent,
        liquidHex: '#EC4899',
        precipitate: 'none',
        observation: 'Розчин забарвився у насичений малиновий колір (наявні йони OH⁻).',
      };
    }
    return {
      reagent,
      liquidHex: '#E0F2FE',
      precipitate: 'none',
      observation: 'Змін немає: фенолфталеїн залишається безбарвним.',
    };
  }

  if (reagent === 'methylOrange') {
    if (substance === 'HCl') {
      return {
        reagent,
        liquidHex: '#F43F5E',
        precipitate: 'none',
        observation: 'Розчин став червоно-рожевим — ознака кислого середовища (надлишок H⁺).',
      };
    }
    if (substance === 'NaOH') {
      return {
        reagent,
        liquidHex: '#FACC15',
        precipitate: 'none',
        observation: 'Розчин набув лимонно-жовтого забарвлення — лужне середовище.',
      };
    }
    return {
      reagent,
      liquidHex: '#FB923C',
      precipitate: 'none',
      observation: 'Розчин набув оранжевого кольору — нейтральне середовище.',
    };
  }

  if (reagent === 'BaCl2') {
    if (substance === 'Na2SO4') {
      return {
        reagent,
        liquidHex: '#E2E8F0',
        precipitate: 'crystalline',
        observation: 'Випав густий білий кристалічний осад BaSO₄↓ (якісна реакція на SO₄²⁻).',
      };
    }
    return {
      reagent,
      liquidHex: '#E0F2FE',
      precipitate: 'none',
      observation: 'Осад не утворюється: прозорий розчин без видимих змін.',
    };
  }

  // AgNO3
  if (substance === 'HCl' || substance === 'NaCl') {
    return {
      reagent,
      liquidHex: '#E2E8F0',
      precipitate: 'curdy',
      observation: 'Випав білий сирнистий осад AgCl↓ (якісна реакція на хлорид-йони Cl⁻).',
    };
  }
  if (substance === 'NaOH') {
    return {
      reagent,
      liquidHex: '#B45309',
      precipitate: 'curdy',
      observation: 'Утворився темно-бурий осад Ag₂O↓ (через розклад нестійкого AgOH у лузі).',
    };
  }
  return {
    reagent,
    liquidHex: '#E0F2FE',
    precipitate: 'none',
    observation: 'У розбавленому розчині видимого осаду немає.',
  };
}

export const Station2Qualitative: React.FC<Station2Props> = ({
  isCompleted,
  onComplete,
  onMistake,
  onUseHint,
  onLogObservation,
  onNextStation,
}) => {
  const [selectedReagent, setSelectedReagent] = useState<ReagentKey>('universal');
  const [flaskVisuals, setFlaskVisuals] = useState<Partial<Record<FlaskId, FlaskTestVisual>>>({});
  const [testedCount, setTestedCount] = useState<number>(isCompleted ? 4 : 0);
  const [recentLog, setRecentLog] = useState<string>(
    'Спочатку виберіть індикатор або реактив у рядку кнопок вище, а потім натисніть на пробірку A, B, C або D.',
  );
  const [guesses, setGuesses] = useState<Record<FlaskId, SubstanceKey | ''>>(
    isCompleted
      ? { A: 'HCl', B: 'NaOH', C: 'Na2SO4', D: 'NaCl' }
      : { A: '', B: '', C: '', D: '' },
  );
  const [ionicAnswer, setIonicAnswer] = useState<string>(isCompleted ? 'ba-so4' : '');
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [showHint, setShowHint] = useState(false);

  const filledGuessesCount = (['A', 'B', 'C', 'D'] as FlaskId[]).filter((id) => guesses[id] !== '').length;
  const allGuessed = filledGuessesCount === 4;

  const currentAction =
    testedCount < 4
      ? 'Ліворуч оберіть реактив із верхньої полиці (почніть з «Універсального паперу») та по черзі натисніть на пробірки A, B, C і D. Після цього перевірте нейтральні солі розчинами BaCl₂ та AgNO₃.'
      : !allGuessed
        ? `Праворуч у «Протоколі розпізнавання» виберіть зі списку формулу речовини для кожної пробірки (заповнено ${filledGuessesCount} із 4).`
        : !ionicAnswer
          ? 'Праворуч нижче оберіть правильне скорочене йонне рівняння якісної реакції на сульфат-йони (SO₄²⁻).'
          : !isCompleted
            ? 'Усе заповнено — натисніть праворуч кнопку «Перевірити протокол».'
            : 'Станцію 2 пройдено! Натисніть «Перейти до станції 3», щоб виконати полум’яний аналіз.';

  const handleTestFlask = (flaskId: FlaskId) => {
    labAudio.playDrop();
    const substance = TRUE_CONTENTS[flaskId];
    const result = evaluateReaction(substance, selectedReagent);
    setFlaskVisuals((prev) => ({ ...prev, [flaskId]: result }));
    setTestedCount((c) => c + 1);
    const reagentLabel = REAGENTS.find((r) => r.key === selectedReagent)?.label ?? selectedReagent;
    const message = `Пробірка ${flaskId} + ${reagentLabel}: ${result.observation}`;
    setRecentLog(message);
    onLogObservation(`Якісна проба: пробірка ${flaskId}`, `${reagentLabel} → ${result.observation}`);
  };

  const handleResetTubes = () => {
    labAudio.playClink();
    setFlaskVisuals({});
    setRecentLog('Усі 4 пробірки промито й заповнено свіжими пробами невідомих розчинів.');
  };

  const handleVerify = () => {
    if (!allGuessed) {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: 'Визначте вміст усіх чотирьох пробірок (A, B, C, D) у списках праворуч перед перевіркою.',
      });
      return;
    }

    const wrongFlasks = (['A', 'B', 'C', 'D'] as FlaskId[]).filter((id) => guesses[id] !== TRUE_CONTENTS[id]);
    if (wrongFlasks.length > 0) {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: `Невідповідність у пробірках: ${wrongFlasks.join(', ')}. Перевірте їх повторно за допомогою фенолфталеїну, BaCl₂ та AgNO₃.`,
      });
      return;
    }

    if (ionicAnswer !== 'ba-so4') {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: 'Перевірте вибір скороченого йонного рівняння для якісної реакції на сульфат-йони (SO₄²⁻).',
      });
      return;
    }

    labAudio.playSuccess();
    onLogObservation(
      'Ідентифікація 4 пробірок завершена',
      'A — HCl, B — NaOH, C — Na₂SO₄, D — NaCl. Отримано 2-гу цифру коду: 3 (сума коефіцієнтів у скороченому йонному рівнянні).',
      'Ba²⁺ + SO₄²⁻ → BaSO₄↓',
    );
    setFeedback({
      type: 'success',
      text: 'Усі розчини визначено точно! Сума коефіцієнтів у рівнянні Ba²⁺ + SO₄²⁻ → BaSO₄↓ дорівнює 3 — це друга цифра коду.',
    });
    onComplete();
  };

  return (
    <div className="space-y-5">
      <StationGuideBar
        steps={[
          { id: 'test', label: 'Проведіть проби в пробірках A–D', done: testedCount >= 4 },
          { id: 'assign', label: `Підпишіть пробірки (${filledGuessesCount}/4)`, done: allGuessed },
          { id: 'ionic', label: 'Оберіть йонне рівняння', done: ionicAnswer !== '' },
          { id: 'verify', label: 'Перевірте протокол', done: isCompleted },
        ]}
        currentAction={currentAction}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Workbench (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-xs text-slate-500">Крок 1 · Спочатку оберіть реактив, потім натисніть на пробірку</p>
                <h3 className="text-base font-semibold text-slate-900">
                  Обраний реактив: {REAGENTS.find((r) => r.key === selectedReagent)?.label}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleResetTubes}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Промити пробірки
              </button>
            </div>

            {/* Reagent Selector Shelf */}
            <div className="flex flex-wrap gap-2 pb-5 border-b border-slate-100">
              {REAGENTS.map((r) => {
                const active = selectedReagent === r.key;
                return (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => {
                      labAudio.playClink();
                      setSelectedReagent(r.key);
                    }}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-sky-700 border-sky-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>

            {/* 4 Borosilicate Test Tubes Rack */}
            <div className="mt-5 bg-[#F7F9FB] border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-600 mb-3">
                Натисніть на будь-яку пробірку нижче, щоб додати туди{' '}
                <strong className="text-slate-900">{REAGENTS.find((r) => r.key === selectedReagent)?.label}</strong>:
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {(['A', 'B', 'C', 'D'] as FlaskId[]).map((flaskId) => {
                  const visual = flaskVisuals[flaskId];
                  const liquidColor = visual?.liquidHex ?? '#E0F2FE';
                  return (
                    <button
                      key={flaskId}
                      type="button"
                      onClick={() => handleTestFlask(flaskId)}
                      className="group bg-white border border-slate-200 hover:border-sky-600 hover:shadow-sm rounded-xl p-3 flex flex-col items-center transition-all focus-visible:outline-2 focus-visible:outline-sky-600 cursor-pointer"
                    >
                      <span className="text-xs font-semibold text-slate-700 group-hover:text-sky-700">
                        Пробірка {flaskId}
                      </span>
                      <svg
                        viewBox="0 0 90 155"
                        className="w-20 h-36 my-1"
                        aria-label={`Пробірка ${flaskId}`}
                      >
                        {visual?.phStripHex && (
                          <g>
                            <rect x="40" y="6" width="10" height="70" rx="1.5" fill="#FEF3C7" stroke="#CBD5E1" strokeWidth="1" />
                            <rect x="40" y="54" width="10" height="22" rx="1" fill={visual.phStripHex} />
                          </g>
                        )}

                        <path
                          d="M27 64 L27 122 A18 18 0 0 0 63 122 L63 64 Z"
                          fill={liquidColor}
                          opacity={visual ? '0.88' : '0.55'}
                          className="transition-colors duration-300"
                        />
                        <ellipse cx="45" cy="64" rx="18" ry="3.2" fill={liquidColor} opacity="0.95" />

                        {visual?.precipitate === 'crystalline' && (
                          <g className="animate-precipitate">
                            <path d="M29 124 A16 16 0 0 0 61 124 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
                            <circle cx="38" cy="128" r="2.2" fill="#F8FAFC" />
                            <circle cx="46" cy="131" r="2.5" fill="#FFFFFF" />
                            <circle cx="53" cy="127" r="2" fill="#F8FAFC" />
                          </g>
                        )}
                        {visual?.precipitate === 'curdy' && (
                          <g className="animate-precipitate">
                            <path
                              d="M29 118 Q36 112 44 117 Q52 112 61 119 L61 124 A16 16 0 0 1 29 124 Z"
                              fill={visual.liquidHex === '#B45309' ? '#78350F' : '#FFFFFF'}
                              stroke="#CBD5E1"
                              strokeWidth="1"
                            />
                          </g>
                        )}

                        <path
                          d="M25 22 L25 122 A20 20 0 0 0 65 122 L65 22"
                          fill="none"
                          stroke="#475569"
                          strokeWidth="2.4"
                        />
                        <path d="M21 22 L69 22" stroke="#475569" strokeWidth="2.8" strokeLinecap="round" />
                        <line x1="31" y1="30" x2="31" y2="115" stroke="#FFFFFF" strokeWidth="2" opacity="0.7" strokeLinecap="round" />
                      </svg>

                      <div className="min-h-[2rem] flex flex-col items-center justify-center text-center">
                        {visual?.phText ? (
                          <span className="font-mono text-xs font-semibold text-slate-900">{visual.phText}</span>
                        ) : visual ? (
                          <span className="text-[11px] font-medium text-slate-700 leading-tight">
                            {REAGENTS.find((r) => r.key === visual.reagent)?.label}
                          </span>
                        ) : (
                          <span className="text-[11px] text-sky-700 font-medium flex items-center gap-1">
                            <Droplets className="w-3 h-3" />
                            Додати пробу
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Live Observation Readout */}
              <div className="mt-4 pt-3.5 border-t border-slate-200 text-sm text-slate-700">
                <span className="font-semibold text-slate-900">Спостереження: </span>
                {recentLog}
              </div>
            </div>
          </section>
        </div>

        {/* Right Identification & Ionic Equation Deck (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <p className="text-xs text-slate-500">Крок 2 · Запишіть результати дослідів</p>
              <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                Визначте формулу речовини в кожній пробірці
              </h3>
            </div>

            <div className="space-y-3">
              {(['A', 'B', 'C', 'D'] as FlaskId[]).map((flaskId) => (
                <div key={flaskId} className="flex items-center justify-between gap-3">
                  <label htmlFor={`flask-select-${flaskId}`} className="text-sm font-semibold text-slate-800 whitespace-nowrap">
                    Пробірка {flaskId}
                  </label>
                  <select
                    id={`flask-select-${flaskId}`}
                    value={guesses[flaskId]}
                    onChange={(e) =>
                      setGuesses((prev) => ({
                        ...prev,
                        [flaskId]: e.target.value as SubstanceKey | '',
                      }))
                    }
                    className="flex-1 max-w-[235px] px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:border-sky-600 focus:outline-none"
                  >
                    <option value="">Оберіть розчин...</option>
                    {SUBSTANCE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-500 mb-0.5">Крок 3 · Скорочене йонне рівняння</p>
              <p className="text-sm font-semibold text-slate-900 mb-2">
                Оберіть правильне рівняння якісної реакції на сульфат-йони (SO₄²⁻):
              </p>
              <div className="space-y-2">
                {[
                  { id: 'ba-so4', formula: 'Ba²⁺ + SO₄²⁻ → BaSO₄↓' },
                  { id: 'na-cl', formula: 'Na⁺ + Cl⁻ → NaCl↓' },
                  { id: 'h-oh', formula: 'H⁺ + SO₄²⁻ → H₂SO₄↓' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      labAudio.playClink();
                      setIonicAnswer(opt.id);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg border font-mono text-sm transition-colors ${
                      ionicAnswer === opt.id
                        ? 'bg-sky-50 border-sky-600 text-sky-950 font-medium'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white'
                    }`}
                  >
                    <span className="quest-equation">{opt.formula}</span>
                  </button>
                ))}
              </div>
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
                <strong className="font-semibold text-slate-900">Методична підказка:</strong> 1) Спочатку перевірте
                усі пробірки універсальним папером або фенолфталеїном, щоб знайти кислоту (<span className="font-mono">pH 1</span>)
                та луг (<span className="font-mono">pH 13</span>, малиновий). 2) Із двох нейтральних солей{' '}
                <span className="font-mono">Na₂SO₄</span> дасть білий осад із <span className="font-mono">BaCl₂</span>, а{' '}
                <span className="font-mono">NaCl</span> — білий сирнистий осад із <span className="font-mono">AgNO₃</span>.
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {!isCompleted ? (
                <button
                  type="button"
                  onClick={handleVerify}
                  className="flex-1 px-4 py-2.5 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  Перевірити протокол
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNextStation}
                  className="flex-1 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  Перейти до станції 3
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
                  Станцію 2 зараховано
                </span>
                <span className="font-mono font-semibold text-slate-900">Цифра 2 коду: 3</span>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
