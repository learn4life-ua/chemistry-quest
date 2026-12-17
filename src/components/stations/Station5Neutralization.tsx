import React, { useState } from 'react';
import { Beaker, CheckCircle2, HelpCircle, RotateCcw, Scale } from 'lucide-react';
import { labAudio } from '../../utils/labAudio';
import { StationGuideBar } from '../StationGuideBar';

interface Station5Props {
  isCompleted: boolean;
  onComplete: () => void;
  onMistake: () => void;
  onUseHint: () => void;
  onLogObservation: (title: string, detail: string, equation?: string) => void;
  onOpenExitLock: () => void;
}

export const Station5Neutralization: React.FC<Station5Props> = ({
  isCompleted,
  onComplete,
  onMistake,
  onUseHint,
  onLogObservation,
  onOpenExitLock,
}) => {
  const [tared, setTared] = useState(isCompleted);
  const [saltMass, setSaltMass] = useState<number>(isCompleted ? 20 : 0);
  const [waterVolume, setWaterVolume] = useState<number>(isCompleted ? 180 : 100);
  const [mixed, setMixed] = useState(isCompleted);
  const [neutralized, setNeutralized] = useState(isCompleted);

  const [calcSaltInput, setCalcSaltInput] = useState<string>(isCompleted ? '20' : '');
  const [calcWaterInput, setCalcWaterInput] = useState<string>(isCompleted ? '180' : '');

  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [showHint, setShowHint] = useState(false);

  const displayedScaleMass = tared ? saltMass : 45.0 + saltMass;
  const currentPh = neutralized ? 7.0 : mixed ? 2.8 : 1.4;

  const calcCorrect =
    Number(calcSaltInput.replace(',', '.')) === 20 &&
    Number(calcWaterInput.replace(',', '.')) === 180;
  const saltWeighed = tared && saltMass === 20;
  const waterMeasured = waterVolume === 180;

  const currentAction = !calcCorrect
    ? 'Спочатку праворуч у «Розрахунковій задачі» введіть обчислену масу солі Na₂CO₃ (у грамах) та об’єм води (у мілілітрах) для 200 г 10%-го розчину.'
    : !tared
      ? 'Ліворуч на аналітичних вагах натисніть синю кнопку «Тарувати (0,0 г)», щоб обнулити масу склянки.'
      : !saltWeighed
        ? `Кнопками «+1 г», «+5 г», «+10 г» додайте на ваги потрібну наважку солі (зараз ${saltMass} г).`
        : !waterMeasured
          ? `Пересуньте повзунок мірного циліндра до потрібного об’єму дистильованої води (зараз ${waterVolume} мл).`
          : !isCompleted
            ? 'Усе відміряно точно — натисніть праворуч кнопку «Приготувати та нейтралізувати».'
            : 'Усі 5 станцій завершено! Натисніть «Відкрити електронний замок», щоб ввести 5-значний код дверей.';

  const formatUaDecimal = (num: number) => num.toFixed(1).replace('.', ',');

  const handleTare = () => {
    labAudio.playClink();
    setTared(true);
    setFeedback(null);
  };

  const handleAddSalt = (grams: number) => {
    if (!tared) {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: 'Спочатку натисніть «Тарувати (0,0 г)», щоб обнулити масу лабораторної склянки на аналітичних вагах!',
      });
      return;
    }
    labAudio.playDrop();
    setSaltMass((prev) => Math.max(0, Math.min(40, prev + grams)));
    setMixed(false);
  };

  const handleResetScale = () => {
    labAudio.playClink();
    setSaltMass(0);
    setMixed(false);
    setNeutralized(false);
    setFeedback(null);
  };

  const handleMixAndNeutralize = () => {
    const enteredSalt = Number(calcSaltInput.replace(',', '.'));
    const enteredWater = Number(calcWaterInput.replace(',', '.'));

    if (enteredSalt !== 20 || enteredWater !== 180) {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: 'Перевірте попередні розрахунки за формулою w = m(реч.) / m(розчину). Для 200 г 10%-го розчину обчисліть масу солі та об’єм води.',
      });
      return;
    }

    if (!tared || saltMass !== 20) {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: `На вагах зараз ${saltMass} г Na₂CO₃, а потрібно рівно 20 г після тарування.`,
      });
      return;
    }

    if (waterVolume !== 180) {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: `У мірному циліндрі відміряно ${waterVolume} мл води, а потрібно рівно 180 мл (оскільки ρ(H₂O) = 1 г/мл).`,
      });
      return;
    }

    labAudio.playFizz();
    setMixed(true);
    setNeutralized(true);
    labAudio.playSuccess();
    onLogObservation(
      'Приготування 10% розчину Na₂CO₃ та нейтралізація розливу',
      'Зважено 20,0 г Na₂CO₃, розчинено у 180 мл H₂O (m(розчину) = 200 г, w = 10%). Аварійний розлив HCl нейтралізовано до pH 7,0. Отримано 5-ту цифру коду: 4.',
      'Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑',
    );
    setFeedback({
      type: 'success',
      text: 'Розлив HCl успішно нейтралізовано до pH 7,0! Сума коефіцієнтів у правій частині рівняння 2NaCl + H₂O + CO₂↑ дорівнює 4 — це п’ята цифра коду.',
    });
    onComplete();
  };

  return (
    <div className="space-y-5">
      <StationGuideBar
        steps={[
          { id: 'calc', label: 'Обчисліть масу солі та воду', done: calcCorrect },
          { id: 'weigh', label: 'Зважте Na₂CO₃ після тарування', done: saltWeighed },
          { id: 'water', label: 'Відміряйте об’єм H₂O', done: waterMeasured },
          { id: 'neutralize', label: 'Нейтралізуйте розлив', done: isCompleted },
        ]}
        currentAction={currentAction}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Analytical Balance & Volumetric Workbench (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-xs text-slate-500">Крок 2 і 3 · Аналітичні ваги та мірний циліндр</p>
                <h3 className="text-base font-semibold text-slate-900">
                  Зважування Na₂CO₃ та відмірювання дистильованої води
                </h3>
              </div>
              <button
                type="button"
                onClick={handleResetScale}
                className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg flex items-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Скинути наважку
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Digital Analytical Balance */}
              <div className="bg-[#F7F9FB] border border-slate-200 rounded-xl p-4 flex flex-col items-center">
                <div className="w-full flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span className="flex items-center gap-1 font-medium">
                    <Scale className="w-3.5 h-3.5" />
                    Ваги (точність 0,1 г)
                  </span>
                  <span className="font-mono">{tared ? 'ТАРА: OK' : 'БЕЗ ТАРИ'}</span>
                </div>

                <svg viewBox="0 0 180 110" className="w-44 h-28" aria-label="Аналітичні ваги з наважкою Na2CO3">
                  {saltMass > 0 && (
                    <path
                      d={`M${90 - Math.min(34, saltMass * 1.4)} 68 Q90 ${Math.max(24, 66 - saltMass * 1.6)} ${90 + Math.min(34, saltMass * 1.4)} 68 Z`}
                      fill="#FFFFFF"
                      stroke="#CBD5E1"
                      strokeWidth="1.2"
                    />
                  )}
                  <path d="M52 50 L58 70 L122 70 L128 50" fill="none" stroke="#475569" strokeWidth="2.2" />
                  <rect x="38" y="72" width="104" height="7" rx="2" fill="#94A3B8" />
                  <rect x="82" y="79" width="16" height="10" fill="#64748B" />
                  <rect x="24" y="89" width="132" height="16" rx="4" fill="#334155" />
                </svg>

                <div className="w-full bg-slate-900 text-emerald-400 font-mono text-xl font-semibold tabular-nums text-center py-2 rounded-lg tracking-wider">
                  {formatUaDecimal(displayedScaleMass)} г
                </div>

                <div className="w-full mt-3 space-y-2">
                  <button
                    type="button"
                    onClick={handleTare}
                    className={`w-full py-2 text-xs font-semibold rounded-lg border transition-colors ${
                      tared
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                        : 'bg-sky-700 border-sky-700 text-white hover:bg-sky-800'
                    }`}
                  >
                    {tared ? 'Тарування виконано (0,0 г)' : 'Тарувати (0,0 г)'}
                  </button>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAddSalt(1)}
                      className="py-1.5 text-xs font-mono font-semibold bg-white border border-slate-300 hover:border-sky-600 rounded-md text-slate-800"
                    >
                      +1 г
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddSalt(5)}
                      className="py-1.5 text-xs font-mono font-semibold bg-white border border-slate-300 hover:border-sky-600 rounded-md text-slate-800"
                    >
                      +5 г
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddSalt(10)}
                      className="py-1.5 text-xs font-mono font-semibold bg-white border border-slate-300 hover:border-sky-600 rounded-md text-slate-800"
                    >
                      +10 г
                    </button>
                  </div>
                </div>
              </div>

              {/* Volumetric Cylinder for Distilled Water */}
              <div className="bg-[#F7F9FB] border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span className="flex items-center gap-1 font-medium">
                    <Beaker className="w-3.5 h-3.5" />
                    Дистильована вода
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">{waterVolume} мл</span>
                </div>

                <div className="flex items-center justify-center py-2">
                  <svg viewBox="0 0 110 140" className="w-28 h-32" aria-label="Мірний циліндр із дистильованою водою">
                    <rect
                      x="36"
                      y={122 - (waterVolume / 250) * 96}
                      width="38"
                      height={(waterVolume / 250) * 96}
                      fill="#7DD3FC"
                      opacity="0.75"
                    />
                    <path d="M34 18 L34 122 L76 122 L76 18" fill="none" stroke="#475569" strokeWidth="2.2" />
                    <rect x="24" y="122" width="62" height="7" rx="2" fill="#64748B" />
                    {[50, 100, 150, 200].map((mark) => {
                      const y = 122 - (mark / 250) * 96;
                      return (
                        <g key={mark}>
                          <line x1="36" y1={y} x2="48" y2={y} stroke="#334155" strokeWidth="1.2" />
                          <text x="51" y={y + 3} fontSize="8" fill="#475569" fontFamily="IBM Plex Mono">
                            {mark}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="space-y-2 mt-2">
                  <label htmlFor="water-volume-slider" className="block text-xs text-slate-600">
                    Об’єм води H₂O: <span className="font-mono font-semibold text-slate-900">{waterVolume} мл</span>
                  </label>
                  <input
                    id="water-volume-slider"
                    type="range"
                    min={50}
                    max={250}
                    step={5}
                    value={waterVolume}
                    onChange={(e) => {
                      setWaterVolume(Number(e.target.value));
                      setMixed(false);
                    }}
                    className="w-full accent-sky-700 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>50 мл</span>
                    <span>150 мл</span>
                    <span>250 мл</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency Spill Neutralization Sensor */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">Датчик аварійного піддона (розлив HCl)</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {neutralized
                    ? 'Середовище нейтралізовано (безпечний стан)'
                    : 'Виявлено кислотний розлив — потрібна нейтралізація розчином Na₂CO₃'}
                </p>
              </div>
              <div
                className={`px-3.5 py-2 rounded-lg border font-mono text-sm font-semibold tabular-nums ${
                  neutralized
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                    : 'bg-rose-50 border-rose-300 text-rose-900'
                }`}
              >
                pH = {formatUaDecimal(currentPh)} · {neutralized ? 'НЕЙТРАЛЬНО' : 'КИСЛОТА'}
              </div>
            </div>
          </section>
        </div>

        {/* Right Quantitative Calculations & Action Deck (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <p className="text-xs text-slate-500">Крок 1 · Розрахункова задача (масова частка)</p>
              <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                Приготуйте 200 г розчину Na₂CO₃ з масовою часткою 10%
              </h3>
            </div>

            <div className="p-3.5 bg-[#F7F9FB] border border-slate-200 rounded-lg font-mono text-xs text-slate-700 space-y-1">
              <div>w(речовини) = m(речовини) / m(розчину) × 100%</div>
              <div>m(розчину) = m(солі) + m(H₂O), ρ(H₂O) = 1 г/мл</div>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="calc-salt" className="block text-sm font-medium text-slate-800 mb-1">
                  Потрібна маса солі Na₂CO₃ (г):
                </label>
                <input
                  id="calc-salt"
                  type="number"
                  inputMode="decimal"
                  placeholder="Введіть число в грамах..."
                  value={calcSaltInput}
                  onChange={(e) => setCalcSaltInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="calc-water" className="block text-sm font-medium text-slate-800 mb-1">
                  Потрібний об’єм дистильованої води H₂O (мл):
                </label>
                <input
                  id="calc-water"
                  type="number"
                  inputMode="decimal"
                  placeholder="Введіть об’єм у мілілітрах..."
                  value={calcWaterInput}
                  onChange={(e) => setCalcWaterInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-sky-600 focus:outline-none"
                />
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Рівняння нейтралізації: <span className="quest-equation font-mono font-medium">Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑</span>
            </p>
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
                <strong className="font-semibold text-slate-900">Методична підказка:</strong> 10% від 200 г розчину
                становлять <span className="font-mono">200 × 0,10 = 20 г</span> солі. Решта маси — це вода:{' '}
                <span className="font-mono">200 − 20 = 180 г</span>, що дорівнює <span className="font-mono">180 мл</span>.
                Не забудьте тарувати ваги перед зважуванням!
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {!isCompleted ? (
                <button
                  type="button"
                  onClick={handleMixAndNeutralize}
                  className="flex-1 px-4 py-2.5 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  Приготувати та нейтралізувати
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenExitLock}
                  className="flex-1 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  Відкрити електронний замок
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
                  Станцію 5 зараховано
                </span>
                <span className="font-mono font-semibold text-slate-900">Цифра 5 коду: 4</span>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
