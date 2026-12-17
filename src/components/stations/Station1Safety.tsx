import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Flame,
  HelpCircle,
  ShieldCheck,
  Skull,
  Thermometer,
  Wind,
} from 'lucide-react';
import { LAB_IMAGES } from '../../data/chemistryData';
import { labAudio } from '../../utils/labAudio';
import { StationGuideBar } from '../StationGuideBar';

interface Station1Props {
  isCompleted: boolean;
  onComplete: () => void;
  onMistake: () => void;
  onUseHint: () => void;
  onLogObservation: (title: string, detail: string, equation?: string) => void;
  onNextStation: () => void;
}

type PpeKey = 'coat' | 'goggles' | 'gloves' | 'fumeHood';
type GhsKey = 'corrosive' | 'flammable' | 'toxic';

const PPE_ITEMS: Array<{ key: PpeKey; label: string; purpose: string }> = [
  { key: 'coat', label: 'Бавовняний халат', purpose: 'Захист одягу та шкіри від крапель реактивів' },
  { key: 'goggles', label: 'Захисні окуляри', purpose: 'Захист очей від бризок кислот, лугів та скла' },
  { key: 'gloves', label: 'Нітрилові рукавички', purpose: 'Бар’єр проти їдких і подразливих розчинів' },
  { key: 'fumeHood', label: 'Витяжна шафа', purpose: 'Видалення летких випарів HCl та газів' },
];

const GHS_QUESTIONS: Array<{
  reagent: string;
  formula: string;
  correct: GhsKey;
  description: string;
}> = [
  {
    reagent: 'Концентрована сульфатна кислота',
    formula: 'H₂SO₄ (конц.)',
    correct: 'corrosive',
    description: 'Спричиняє хімічні опіки шкіри та руйнує метали',
  },
  {
    reagent: 'Етанол (для спиртівки)',
    formula: 'C₂H₅OH',
    correct: 'flammable',
    description: 'Легкозаймиста рідина, випари утворюють горючі суміші',
  },
  {
    reagent: 'Барій хлорид (для якісного аналізу)',
    formula: 'BaCl₂',
    correct: 'toxic',
    description: 'Розчинні солі Барію токсичні при потраплянні в організм',
  },
];

export const Station1Safety: React.FC<Station1Props> = ({
  isCompleted,
  onComplete,
  onMistake,
  onUseHint,
  onLogObservation,
  onNextStation,
}) => {
  const [selectedPpe, setSelectedPpe] = useState<Record<PpeKey, boolean>>({
    coat: isCompleted,
    goggles: isCompleted,
    gloves: isCompleted,
    fumeHood: isCompleted,
  });
  const [dilutionState, setDilutionState] = useState<'idle' | 'wrong' | 'correct'>(
    isCompleted ? 'correct' : 'idle',
  );
  const [ghsAnswers, setGhsAnswers] = useState<Record<string, GhsKey | ''>>(
    isCompleted
      ? { 'H₂SO₄ (конц.)': 'corrosive', 'C₂H₅OH': 'flammable', 'BaCl₂': 'toxic' }
      : { 'H₂SO₄ (конц.)': '', 'C₂H₅OH': '', 'BaCl₂': '' },
  );
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success' | 'info'; text: string } | null>(
    null,
  );
  const [showHint, setShowHint] = useState(false);
  const [imgError, setImgError] = useState(false);

  const ppeCount = Object.values(selectedPpe).filter(Boolean).length;
  const allPpeReady = ppeCount === 4;
  const ghsMatchedCount = GHS_QUESTIONS.filter((q) => ghsAnswers[q.formula] === q.correct).length;
  const ghsAllMatched = ghsMatchedCount === GHS_QUESTIONS.length;

  const currentAction = !allPpeReady
    ? `Ліворуч у блоці «Крок 1» натисніть на всі 4 обов’язкові елементи захисту (обрано ${ppeCount} із 4).`
    : dilutionState !== 'correct'
      ? 'Ліворуч нижче в блоці «Крок 2» оберіть правильний порядок розведення концентрованої H₂SO₄.'
      : !ghsAllMatched
        ? `Праворуч у блоці «Крок 3» доберіть піктограми небезпеки СГС для всіх трьох реактивів (правильно: ${ghsMatchedCount} із 3).`
        : !isCompleted
          ? 'Усі 3 етапи готові — натисніть праворуч синю кнопку «Підтвердити допуск», щоб отримати першу цифру коду.'
          : 'Станцію 1 пройдено! Натисніть «Перейти до станції 2», щоб розпочати якісний аналіз пробірок.';

  const togglePpe = (key: PpeKey) => {
    labAudio.playClink();
    setSelectedPpe((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDilution = (choice: 'acid-to-water' | 'water-to-acid') => {
    if (choice === 'water-to-acid') {
      labAudio.playError();
      onMistake();
      setDilutionState('wrong');
      setFeedback({
        type: 'error',
        text: 'Небезпечна дія! Густина води (1,0 г/см³) менша за густину концентрованої H₂SO₄ (1,84 г/см³). Вода залишається на поверхні, миттєво закипає через екзотермічну гідратацію (ΔH < 0) і розбризкує кислоту.',
      });
      return;
    }

    labAudio.playDrop();
    setDilutionState('correct');
    setFeedback({
      type: 'success',
      text: 'Методично правильно: важка кислота повільно опускається в товщу води, теплота гідратації рівномірно розподіляється при перемішуванні.',
    });
    onLogObservation(
      'Правило розведення кислот',
      'Концентровану H₂SO₄ влито тонким струменем у холодну воду при постійному перемішуванні. Температура контрольована (38 °C).',
      'H₂SO₄(конц.) + nH₂O → H₂SO₄·nH₂O (ΔH < 0)',
    );
  };

  const handleGhsSelect = (formula: string, choice: GhsKey) => {
    labAudio.playClink();
    setGhsAnswers((prev) => ({ ...prev, [formula]: choice }));
  };

  const handleVerifyStation = () => {
    if (!allPpeReady) {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: 'Оберіть усі 4 обов’язкові елементи індивідуального захисту та витяжну шафу в блоці «Крок 1» ліворуч.',
      });
      return;
    }
    if (dilutionState !== 'correct') {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: 'Виконайте перевірку безпечного розведення концентрованої сульфатної кислоти в блоці «Крок 2» ліворуч.',
      });
      return;
    }
    if (!ghsAllMatched) {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: 'Перевірте відповідність піктограм небезпеки СГС для всіх трьох реактивів у блоці «Крок 3» праворуч.',
      });
      return;
    }

    labAudio.playSuccess();
    onLogObservation(
      'Допуск до лабораторії № 407 підтверджено',
      'Усі вимоги техніки безпеки, СГС-маркування та правило розведення кислот виконано. Отримано 1-шу цифру коду: 7 (pH чистої води при 25 °C).',
    );
    setFeedback({
      type: 'success',
      text: 'Допуск отримано. Шафу реактивів відкрито, перша цифра коду дверей — 7.',
    });
    onComplete();
  };

  const temperature = dilutionState === 'wrong' ? 104 : dilutionState === 'correct' ? 38 : 22;

  return (
    <div className="space-y-5">
      <StationGuideBar
        steps={[
          { id: 'ppe', label: `Оберіть усі 4 ЗІЗ (${ppeCount}/4)`, done: allPpeReady },
          { id: 'dilution', label: 'Безпечно розведіть H₂SO₄', done: dilutionState === 'correct' },
          { id: 'ghs', label: `Піктограми СГС (${ghsMatchedCount}/3)`, done: ghsAllMatched },
          { id: 'verify', label: 'Підтвердьте допуск', done: isCompleted },
        ]}
        currentAction={currentAction}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Stage (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Visual Bench & PPE Panel */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="relative h-52 bg-slate-100 overflow-hidden">
              {!imgError ? (
                <img
                  src={LAB_IMAGES.safetyBench}
                  alt="Підготовчий стіл хімічної лабораторії із захисним спорядженням"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-500 text-sm">
                  Станція підготовки засобів індивідуального захисту
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent flex items-end p-5">
                <div className="text-white">
                  <p className="text-xs text-slate-200 font-medium">Крок 1 · Натисніть на кожен пункт нижче</p>
                  <h3 className="text-lg font-semibold mt-0.5">Обов’язкові засоби захисту (ЗІЗ)</h3>
                </div>
              </div>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PPE_ITEMS.map((item) => {
                const active = selectedPpe[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => togglePpe(item.key)}
                    aria-pressed={active}
                    className={`text-left p-3.5 rounded-lg border transition-all flex items-start gap-3 ${
                      active
                        ? 'bg-emerald-50/70 border-emerald-600 text-slate-900'
                        : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-sky-400 hover:bg-white'
                    }`}
                  >
                    <div
                      className={`mt-0.5 shrink-0 w-5 h-5 rounded flex items-center justify-center border ${
                        active
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'bg-white border-slate-300 text-transparent'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold">{item.label}</div>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.purpose}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Interactive Dilution Simulation */}
          <section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-xs text-slate-500">Крок 2 · Екзотермічний процес</p>
                <h3 className="text-base font-semibold text-slate-900">
                  Приготування розбавленої сульфатної кислоти (H₂SO₄)
                </h3>
              </div>
              <div className="flex items-center gap-2 font-mono text-sm tabular-nums text-slate-700">
                <Thermometer
                  className={`w-4 h-4 ${
                    dilutionState === 'wrong'
                      ? 'text-rose-600'
                      : dilutionState === 'correct'
                        ? 'text-emerald-700'
                        : 'text-slate-500'
                  }`}
                />
                <span>T = {temperature} °C</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* SVG Beaker Visualization */}
              <div className="sm:col-span-5 bg-[#F7F9FB] border border-slate-200 rounded-lg p-4 flex flex-col items-center justify-center">
                <svg viewBox="0 0 180 155" className="w-40 h-36" aria-label="Схема розведення сульфатної кислоти">
                  <path
                    d="M42 28 L42 128 Q42 138 52 138 L128 138 Q138 138 138 128 L138 28"
                    fill="none"
                    stroke="#475569"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path d="M36 28 L44 28 M136 28 L144 28" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
                  <path
                    d="M44 74 L44 127 Q44 136 53 136 L127 136 Q136 136 136 127 L136 74 Z"
                    fill={
                      dilutionState === 'wrong'
                        ? '#FDA4AF'
                        : dilutionState === 'correct'
                          ? '#BAE6FD'
                          : '#E0F2FE'
                    }
                    opacity="0.85"
                  />
                  <ellipse
                    cx="90"
                    cy="74"
                    rx="46"
                    ry="4"
                    fill={dilutionState === 'wrong' ? '#FB7185' : '#7DD3FC'}
                    opacity="0.7"
                  />
                  <line x1="46" y1="95" x2="58" y2="95" stroke="#64748B" strokeWidth="1.2" />
                  <line x1="46" y1="112" x2="55" y2="112" stroke="#64748B" strokeWidth="1.2" />
                  <line x1="46" y1="60" x2="58" y2="60" stroke="#64748B" strokeWidth="1.2" />

                  {dilutionState === 'correct' && (
                    <>
                      <path d="M90 12 L90 74" stroke="#0369A1" strokeWidth="3" strokeDasharray="4 3" />
                      <line x1="118" y1="16" x2="82" y2="128" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
                    </>
                  )}
                  {dilutionState === 'wrong' && (
                    <>
                      <circle cx="72" cy="52" r="4" fill="#E11D48" className="animate-bubble-rise" />
                      <circle cx="96" cy="46" r="5" fill="#E11D48" className="animate-bubble-rise" />
                      <circle cx="112" cy="56" r="3.5" fill="#E11D48" className="animate-bubble-rise" />
                    </>
                  )}
                </svg>
                <p className="text-xs text-slate-600 text-center mt-1 font-medium">
                  {dilutionState === 'idle' && 'Оберіть безпечний порядок зливання праворуч'}
                  {dilutionState === 'wrong' && 'Увага: локальне закипання та викид бризок'}
                  {dilutionState === 'correct' && 'Контрольована гідратація з перемішуванням'}
                </p>
              </div>

              {/* Action buttons */}
              <div className="sm:col-span-7 space-y-3">
                <p className="text-sm text-slate-700 leading-relaxed">
                  Потрібно приготувати розбавлений розчин <span className="font-mono font-medium">H₂SO₄</span> із
                  концентрованої кислоти (<span className="font-mono">ρ = 1,84 г/см³</span>) та дистильованої води.
                  Який порядок дій є правильним?
                </p>
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleDilution('acid-to-water')}
                    className={`px-4 py-3 text-left text-sm font-medium rounded-lg border transition-colors ${
                      dilutionState === 'correct'
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                        : 'bg-white border-slate-300 text-slate-900 hover:border-sky-500 hover:bg-sky-50/40'
                    }`}
                  >
                    Вливати кислоту у воду тонким струменем, обережно перемішуючи
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDilution('water-to-acid')}
                    className={`px-4 py-3 text-left text-sm font-medium rounded-lg border transition-colors ${
                      dilutionState === 'wrong'
                        ? 'bg-rose-50 border-rose-500 text-rose-950'
                        : 'bg-white border-slate-300 text-slate-900 hover:border-sky-500 hover:bg-sky-50/40'
                    }`}
                  >
                    Вливати воду в концентровану кислоту швидким струменем
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Control & GHS Protocol Deck (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <section className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Крок 3 · Маркування СГС (GHS)</p>
            <h3 className="text-base font-semibold text-slate-900 mt-0.5 mb-3">
              Доберіть піктограму небезпеки для кожного реактиву
            </h3>

            <div className="space-y-4">
              {GHS_QUESTIONS.map((item) => {
                const selected = ghsAnswers[item.formula];
                const isCorrect = selected === item.correct;
                return (
                  <div key={item.formula} className="pb-4 border-b border-slate-100 last:border-b-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">{item.reagent}</span>
                      <span className="font-mono text-xs text-slate-600">{item.formula}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 mb-2.5">{item.description}</p>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { key: 'corrosive' as GhsKey, label: 'Їдка речовина', icon: AlertTriangle },
                        { key: 'flammable' as GhsKey, label: 'Займиста', icon: Flame },
                        { key: 'toxic' as GhsKey, label: 'Токсична', icon: Skull },
                      ].map(({ key, label, icon: Icon }) => {
                        const active = selected === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => handleGhsSelect(item.formula, key)}
                            className={`px-2.5 py-2 rounded-lg border text-xs font-medium flex flex-col items-center gap-1 transition-colors ${
                              active
                                ? 'bg-sky-50 border-sky-600 text-sky-900'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white hover:border-slate-300'
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="whitespace-nowrap">{label}</span>
                          </button>
                        );
                      })}
                    </div>
                    {selected && isCorrect && (
                      <p className="text-xs text-emerald-700 mt-2 flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        Відповідає класифікації СГС
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Feedback & Verification Card */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-sky-700" />
                ЗІЗ: {ppeCount}/4
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1.5">
                <Wind className="w-4 h-4 text-sky-700" />
                СГС: {ghsMatchedCount}/3
              </span>
            </div>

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
                <strong className="font-semibold text-slate-900">Методична підказка:</strong> Згадайте мнемонічне
                правило хіміків — «Спочатку вода, потім кислота — інакше трапиться біда». Усі 4 елементи захисту
                (халат, окуляри, рукавички, витяжна шафа) обов’язкові для роботи з кислотами.
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {!isCompleted ? (
                <button
                  type="button"
                  onClick={handleVerifyStation}
                  className="flex-1 px-4 py-2.5 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  Підтвердити допуск
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNextStation}
                  className="flex-1 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  Перейти до станції 2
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
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <Eye className="w-4 h-4" />
                  Станцію 1 зараховано
                </span>
                <span className="font-mono font-semibold text-slate-900">Цифра 1 коду: 7</span>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
