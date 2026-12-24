import React, { useState } from 'react';
import { CheckCircle2, Eye, Flame, HelpCircle, Sparkles } from 'lucide-react';
import { labAudio } from '../../utils/labAudio';
import { StationGuideBar } from '../StationGuideBar';

interface Station3Props {
  isCompleted: boolean;
  onComplete: () => void;
  onMistake: () => void;
  onUseHint: () => void;
  onLogObservation: (title: string, detail: string, equation?: string) => void;
  onNextStation: () => void;
}

type SampleId = '1' | '2' | '3' | '4';
type CationKey = 'Na+' | 'K+' | 'Ca2+' | 'Cu2+';

interface SampleSpec {
  id: SampleId;
  cation: CationKey;
  flameOuter: string;
  flameInner: string;
  cobaltOuter: string;
  cobaltInner: string;
  colorText: string;
  cobaltText: string;
  wavelength: string;
}

const SAMPLES: Record<SampleId, SampleSpec> = {
  '1': {
    id: '1',
    cation: 'Cu2+',
    flameOuter: '#10B981',
    flameInner: '#34D399',
    cobaltOuter: '#0EA5E9',
    cobaltInner: '#38BDF8',
    colorText: 'Смарагдово-зелений (синьо-зелений ореол)',
    cobaltText: 'Зелено-блакитне свічення зберігається',
    wavelength: '510–535 нм',
  },
  '2': {
    id: '2',
    cation: 'Na+',
    flameOuter: '#F59E0B',
    flameInner: '#FDE047',
    cobaltOuter: '#1E3A8A',
    cobaltInner: '#3B82F6',
    colorText: 'Інтенсивно-жовтий (D-лінія Натрію)',
    cobaltText: 'Жовтий колір повністю поглинається кобальтовим склом',
    wavelength: '589 нм',
  },
  '3': {
    id: '3',
    cation: 'K+',
    flameOuter: '#C084FC',
    flameInner: '#E9D5FF',
    cobaltOuter: '#A855F7',
    cobaltInner: '#F0ABFC',
    colorText: 'Блідо-фіолетовий (слабке світіння)',
    cobaltText: 'Чітке фіолетово-рожеве забарвлення крізь кобальтове скло',
    wavelength: '404 / 766 нм',
  },
  '4': {
    id: '4',
    cation: 'Ca2+',
    flameOuter: '#EA580C',
    flameInner: '#FB923C',
    cobaltOuter: '#9A3412',
    cobaltInner: '#F97316',
    colorText: 'Цегляно-червоний (оранжево-червоний)',
    cobaltText: 'Зеленкувато-оранжевий відтінок (червона складова частково поглинається)',
    wavelength: '622 нм',
  },
};

export const Station3FlameTest: React.FC<Station3Props> = ({
  isCompleted,
  onComplete,
  onMistake,
  onUseHint,
  onLogObservation,
  onNextStation,
}) => {
  const [burnerLit, setBurnerLit] = useState(true);
  const [airCollarOpen, setAirCollarOpen] = useState(isCompleted);
  const [loopCleaned, setLoopCleaned] = useState(true);
  const [activeSample, setActiveSample] = useState<SampleId | null>(null);
  const [testedSamples, setTestedSamples] = useState<SampleId[]>(isCompleted ? ['1', '2', '3', '4'] : []);
  const [cobaltGlass, setCobaltGlass] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    'Спочатку натисніть кнопку «Відкрити повітря» над пальником Бунзена, щоб перевести полум’я з жовтого в гаряче блакитне.',
  );

  const [guesses, setGuesses] = useState<Record<SampleId, CationKey | ''>>(
    isCompleted
      ? { '1': 'Cu2+', '2': 'Na+', '3': 'K+', '4': 'Ca2+' }
      : { '1': '', '2': '', '3': '', '4': '' },
  );
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [showHint, setShowHint] = useState(false);

  const filledCations = (['1', '2', '3', '4'] as SampleId[]).filter((id) => guesses[id] !== '').length;
  const allSamplesTested = testedSamples.length === 4;

  const currentAction = !airCollarOpen
    ? 'Ліворуч угорі натисніть кнопку «Відкрити повітря», щоб полум’я пальника стало безбарвно-блакитним (окиснювальним).'
    : !loopCleaned && !allSamplesTested
      ? 'Натисніть кнопку «Промити петлю в HCl» ліворуч від полум’я, перш ніж брати наступний зразок солі.'
      : !allSamplesTested
        ? `Натисніть на зразки №1–№4 під пальником (перевірено ${testedSamples.length} із 4). Після кожного зразка промивайте петлю в HCl.`
        : filledCations < 4
          ? `Праворуч у таблиці результатів виберіть катіон для кожного зразка (обрано ${filledCations} із 4). За потреби відкрийте «Довідник».`
          : !isCompleted
            ? 'Усі катіони обрано — натисніть праворуч кнопку «Перевірити катіони».'
            : 'Станцію 3 пройдено! Натисніть «Перейти до станції 4» для роботи з газами.';

  const handleToggleAirCollar = () => {
    labAudio.playFizz();
    setAirCollarOpen((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'Подачу повітря відкрито: полум’я стало гарячим, безбарвно-блакитним (~1500 °C). Тепер натисніть на зразок №1 нижче.'
          : 'Заслінку закрито: полум’я жовте, кіптяве (~700 °C). Воно непридатне для пірохімічного аналізу.',
      );
      return next;
    });
  };

  const handleCleanLoop = () => {
    labAudio.playDrop();
    setLoopCleaned(true);
    setActiveSample(null);
    setStatusMessage('Ніхромову петлю промито у розбавленій HCl та прожарено. Можна вносити наступний зразок солі.');
  };

  const handleTestSample = (sampleId: SampleId) => {
    if (!burnerLit) {
      labAudio.playError();
      setStatusMessage('Запаліть пальник Бунзена кнопкою «Запалити газ» перед внесенням проби.');
      return;
    }
    if (!airCollarOpen) {
      labAudio.playError();
      onMistake();
      setStatusMessage(
        'Порушення методики: у жовтому кіптявому полум’ї неможливо розрізнити спектр катіона! Спочатку натисніть «Відкрити повітря».',
      );
      return;
    }
    if (!loopCleaned && activeSample !== sampleId) {
      labAudio.playError();
      onMistake();
      setStatusMessage(
        'Петля забруднена попередньою сіллю! Натисніть «Промити петлю в HCl» перед новою пробою (обов’язкове правило чистоти аналізу).',
      );
      return;
    }

    labAudio.playFizz();
    setActiveSample(sampleId);
    setLoopCleaned(false);
    setTestedSamples((prev) => (prev.includes(sampleId) ? prev : [...prev, sampleId]));
    const spec = SAMPLES[sampleId];
    const desc = cobaltGlass ? spec.cobaltText : spec.colorText;
    setStatusMessage(`Зразок №${sampleId}: ${desc} (λ = ${spec.wavelength}).`);
    onLogObservation(
      `Полум’яна проба: Зразок №${sampleId}`,
      `${spec.colorText} (λ = ${spec.wavelength}).`,
    );
  };

  const handleVerify = () => {
    const missing = (['1', '2', '3', '4'] as SampleId[]).filter((id) => !guesses[id]);
    if (missing.length > 0) {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: 'Оберіть катіон для всіх 4 зразків у списках праворуч перед перевіркою.',
      });
      return;
    }

    const wrong = (['1', '2', '3', '4'] as SampleId[]).filter((id) => guesses[id] !== SAMPLES[id].cation);
    if (wrong.length > 0) {
      labAudio.playError();
      onMistake();
      setFeedback({
        type: 'error',
        text: `Перевірте зразки № ${wrong.join(', ')}. Скористайтеся кнопкою «Кобальтове скло», щоб відрізнити K⁺ від Na⁺, або відкрийте «Довідник».`,
      });
      return;
    }

    labAudio.playSuccess();
    onLogObservation(
      'Пірохімічний аналіз завершено',
      'Зразок №1 — Cu²⁺, №2 — Na⁺, №3 — K⁺, №4 — Ca²⁺. Отримано 3-тю цифру коду: 2 (заряд катіона Cu²⁺).',
      'Mⁿ⁺ + енергія нагрівання → [Mⁿ⁺]* → Mⁿ⁺ + hν (емісія світла)',
    );
    setFeedback({
      type: 'success',
      text: 'Усі катіони визначено безпомилково! Заряд катіона Купруму Cu²⁺ становить +2 (в одиницях елементарного заряду) — це третя цифра коду.',
    });
    onComplete();
  };

  const currentSpec = activeSample ? SAMPLES[activeSample] : null;
  const flameOuterColor = !burnerLit
    ? 'transparent'
    : !airCollarOpen
      ? '#F59E0B'
      : currentSpec
        ? cobaltGlass
          ? currentSpec.cobaltOuter
          : currentSpec.flameOuter
        : '#2563EB';
  const flameInnerColor = !burnerLit
    ? 'transparent'
    : !airCollarOpen
      ? '#FEF08A'
      : currentSpec
        ? cobaltGlass
          ? currentSpec.cobaltInner
          : currentSpec.flameInner
        : '#60A5FA';

  return (
    <div className="space-y-5">
      <StationGuideBar
        steps={[
          { id: 'air', label: 'Відкрийте повітря пальника', done: airCollarOpen },
          { id: 'test', label: `Дослідіть зразки №1–№4 (${testedSamples.length}/4)`, done: allSamplesTested },
          { id: 'assign', label: `Визначте катіони (${filledCations}/4)`, done: filledCations === 4 },
          { id: 'verify', label: 'Перевірте результат', done: isCompleted },
        ]}
        currentAction={currentAction}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Bunsen Burner Stage (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-xs text-slate-500">Крок 1 · Налаштування пальника Бунзена</p>
                <h3 className="text-base font-semibold text-slate-900">
                  Режим полум’я: {airCollarOpen ? 'Окиснювальне блакитне (~1500 °C)' : 'Жовте кіптяве (~700 °C)'}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleAirCollar}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                    airCollarOpen
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                      : 'bg-sky-700 border-sky-700 text-white hover:bg-sky-800'
                  }`}
                >
                  {airCollarOpen ? 'Повітря відкрито' : 'Відкрити повітря'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    labAudio.playClink();
                    setCobaltGlass((v) => !v);
                  }}
                  aria-pressed={cobaltGlass}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                    cobaltGlass
                      ? 'bg-indigo-700 border-indigo-700 text-white'
                      : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Кобальтове скло
                </button>
              </div>
            </div>

            {/* Dark Spectroscopy Chamber */}
            <div
              className={`relative rounded-xl border p-5 transition-colors duration-300 ${
                cobaltGlass ? 'bg-[#0B1739] border-indigo-900' : 'bg-[#0F172A] border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
                <span className="font-mono">
                  {currentSpec ? `λ ≈ ${currentSpec.wavelength}` : airCollarOpen ? 'Окиснювальна зона' : 'Відновна зона'}
                </span>
                <span>{cobaltGlass ? 'Фільтр: синє кобальтове скло увімкнено' : 'Пряме спостереження'}</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-around gap-4 py-2">
                {/* HCl Cleaning Bath */}
                <button
                  type="button"
                  onClick={handleCleanLoop}
                  className={`px-3.5 py-2.5 rounded-lg border text-xs font-medium transition-all flex flex-col items-center gap-1 ${
                    loopCleaned
                      ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200'
                      : 'bg-amber-600 border-amber-400 text-white hover:bg-amber-500'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Промити петлю в HCl</span>
                  <span className="text-[11px] opacity-90">
                    {loopCleaned ? 'Петля чиста' : 'Потрібне очищення'}
                  </span>
                </button>

                {/* Bunsen Burner SVG */}
                <svg viewBox="0 0 220 215" className="w-52 h-52" aria-label="Пальник Бунзена з полум’ям">
                  {burnerLit && (
                    <ellipse
                      cx="110"
                      cy="82"
                      rx="46"
                      ry="54"
                      fill={flameOuterColor}
                      opacity="0.22"
                      className="animate-flame-flicker"
                    />
                  )}
                  {burnerLit && (
                    <path
                      d="M110 22 C134 55 135 98 110 120 C85 98 86 55 110 22 Z"
                      fill={flameOuterColor}
                      opacity="0.92"
                      className="animate-flame-flicker"
                    />
                  )}
                  {burnerLit && (
                    <path
                      d="M110 60 C121 82 121 106 110 119 C99 106 99 82 110 60 Z"
                      fill={flameInnerColor}
                      opacity="0.95"
                    />
                  )}

                  {activeSample && (
                    <g>
                      <line x1="205" y1="68" x2="120" y2="82" stroke="#94A3B8" strokeWidth="2.5" />
                      <circle cx="114" cy="83" r="5" fill="none" stroke="#F8FAFC" strokeWidth="2" />
                    </g>
                  )}

                  <rect x="98" y="120" width="24" height="62" rx="2" fill="#94A3B8" stroke="#64748B" strokeWidth="1.5" />
                  <rect x="95" y="160" width="30" height="14" rx="2" fill="#475569" />
                  <circle cx="110" cy="167" r="4.5" fill={airCollarOpen ? '#0F172A' : '#64748B'} />
                  <path d="M72 198 L148 198 L138 182 L82 182 Z" fill="#64748B" />
                  <rect x="122" y="172" width="44" height="7" rx="2" fill="#B45309" />
                </svg>

                {/* Burner power toggle */}
                <button
                  type="button"
                  onClick={() => {
                    labAudio.playClink();
                    setBurnerLit((v) => !v);
                    if (burnerLit) setActiveSample(null);
                  }}
                  className="px-3.5 py-2.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium flex flex-col items-center gap-1"
                >
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>{burnerLit ? 'Загасити газ' : 'Запалити газ'}</span>
                </button>
              </div>
            </div>

            {/* 4 Unknown Salt Vials */}
            <div className="mt-5">
              <p className="text-xs font-medium text-slate-600 mb-2.5">
                Крок 2 · Натисніть на зразок кристалічної солі, щоб внести його в полум’я (перед новим зразком промивайте петлю в HCl):
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(['1', '2', '3', '4'] as SampleId[]).map((sampleId) => {
                  const isActive = activeSample === sampleId;
                  const wasTested = testedSamples.includes(sampleId);
                  return (
                    <button
                      key={sampleId}
                      type="button"
                      onClick={() => handleTestSample(sampleId)}
                      className={`p-3 rounded-lg border text-center transition-all ${
                        isActive
                          ? 'bg-sky-50 border-sky-600 text-sky-950'
                          : wasTested
                            ? 'bg-emerald-50/50 border-emerald-300 text-slate-900 hover:border-sky-500'
                            : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-white hover:border-sky-500'
                      }`}
                    >
                      <div className="text-sm font-semibold flex items-center justify-center gap-1">
                        <span>Зразок №{sampleId}</span>
                        {wasTested && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">Хлорид металу</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-slate-100 text-sm text-slate-700">
              <span className="font-semibold text-slate-900">Хід досліду: </span>
              {statusMessage}
            </div>
          </section>
        </div>

        {/* Right Identification Deck (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <p className="text-xs text-slate-500">Крок 3 · Запишіть результати пірохімічного аналізу</p>
              <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                Визначте катіон металу в кожному зразку
              </h3>
            </div>

            <div className="space-y-3">
              {(['1', '2', '3', '4'] as SampleId[]).map((sampleId) => (
                <div key={sampleId} className="flex items-center justify-between gap-3">
                  <label htmlFor={`sample-select-${sampleId}`} className="text-sm font-semibold text-slate-800 whitespace-nowrap">
                    Зразок №{sampleId}
                  </label>
                  <select
                    id={`sample-select-${sampleId}`}
                    value={guesses[sampleId]}
                    onChange={(e) =>
                      setGuesses((prev) => ({
                        ...prev,
                        [sampleId]: e.target.value as CationKey | '',
                      }))
                    }
                    className="flex-1 max-w-[235px] px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:border-sky-600 focus:outline-none"
                  >
                    <option value="">Оберіть катіон...</option>
                    <option value="Na+">Na⁺ (йон Натрію)</option>
                    <option value="K+">K⁺ (йон Калію)</option>
                    <option value="Ca2+">Ca²⁺ (йон Кальцію)</option>
                    <option value="Cu2+">Cu²⁺ (йон Купруму(II))</option>
                  </select>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              Фізична суть явища: під час нагрівання електрони переходять на вищі енергетичні рівні (збуджений стан),
              а повертаючись в основний стан, випромінюють кванти світла з характерною довжиною хвилі{' '}
              <span className="font-mono">λ</span>.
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
                <strong className="font-semibold text-slate-900">Методична підказка:</strong> Обов’язково відкрийте
                повітряну заслінку пальника та промивайте петлю в <span className="font-mono">HCl</span> перед кожним
                новим зразком. Порівняйте забарвлення з таблицею спектрів у вкладці «Довідник».
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {!isCompleted ? (
                <button
                  type="button"
                  onClick={handleVerify}
                  className="flex-1 px-4 py-2.5 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  Перевірити катіони
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNextStation}
                  className="flex-1 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  Перейти до станції 4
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
                  Станцію 3 зараховано
                </span>
                <span className="font-mono font-semibold text-slate-900">Цифра 3 коду: 2</span>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
