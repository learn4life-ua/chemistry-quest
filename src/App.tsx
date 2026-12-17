import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ExitLockView } from './components/ExitLockView';
import { LabNotebookView } from './components/LabNotebookView';
import { MethodologyView } from './components/MethodologyView';
import { ReferenceView } from './components/ReferenceView';
import { Station1Safety } from './components/stations/Station1Safety';
import { Station2Qualitative } from './components/stations/Station2Qualitative';
import { Station3FlameTest } from './components/stations/Station3FlameTest';
import { Station4Gases } from './components/stations/Station4Gases';
import { Station5Neutralization } from './components/stations/Station5Neutralization';
import { LAB_IMAGES, STATIONS } from './data/chemistryData';
import { AppView, ObservationLog, QuestProgress, StationId } from './types/quest';
import { labAudio } from './utils/labAudio';

const STORAGE_KEY = 'chem_hub_lab_quest_v1';

const INITIAL_PROGRESS: QuestProgress = {
  startedAt: null,
  completedAt: null,
  activeStation: 1,
  completedStations: [],
  unlockedDigits: {},
  mistakesCount: 0,
  hintsUsed: 0,
  observations: [],
  studentName: '',
  studentGroup: '',
  doorUnlocked: false,
  soundEnabled: true,
};

function loadProgress(): QuestProgress {
  if (typeof window === 'undefined') return INITIAL_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<QuestProgress>;
    return {
      ...INITIAL_PROGRESS,
      ...parsed,
      completedStations: Array.isArray(parsed.completedStations) ? parsed.completedStations : [],
      observations: Array.isArray(parsed.observations) ? parsed.observations : [],
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export default function App() {
  const [progress, setProgress] = useState<QuestProgress>(loadProgress);
  const [view, setView] = useState<AppView>(() =>
    progress.startedAt ? 'lab' : 'welcome',
  );
  const [safetyNotice, setSafetyNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  useEffect(() => {
    labAudio.enabled = progress.soundEnabled;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [progress]);

  const safetyPassed = progress.completedStations.includes(1);
  const currentStationMeta =
    STATIONS.find((s) => s.id === progress.activeStation) ?? STATIONS[0];

  const handleStartQuest = () => {
    labAudio.playClink();
    setProgress((prev) => ({
      ...prev,
      startedAt: prev.startedAt ?? Date.now(),
    }));
    setView('lab');
  };

  const handleSelectStation = (id: StationId) => {
    if (id !== 1 && !safetyPassed) {
      labAudio.playError();
      setSafetyNotice(
        'За правилами техніки безпеки доступ до реактивів (станції 2–5) відкривається лише після проходження станції 1 «Допуск до роботи».',
      );
      return;
    }
    labAudio.playClink();
    setSafetyNotice(null);
    setProgress((prev) => ({
      ...prev,
      startedAt: prev.startedAt ?? Date.now(),
      activeStation: id,
    }));
    setView('lab');
  };

  const handleCompleteStation = (id: StationId) => {
    const meta = STATIONS.find((s) => s.id === id);
    if (!meta) return;
    setSafetyNotice(null);
    setProgress((prev) => {
      const alreadyDone = prev.completedStations.includes(id);
      const nextCompleted = alreadyDone
        ? prev.completedStations
        : [...prev.completedStations, id].sort((a, b) => a - b);
      return {
        ...prev,
        completedStations: nextCompleted,
        unlockedDigits: {
          ...prev.unlockedDigits,
          [id]: meta.codeDigit,
        },
      };
    });
  };

  const handleLogObservation = (
    stationId: StationId,
    title: string,
    detail: string,
    equation?: string,
  ) => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString('uk-UA', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const entry: ObservationLog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      stationId,
      timestamp,
      title,
      detail,
      equation,
    };
    setProgress((prev) => ({
      ...prev,
      observations: [entry, ...prev.observations].slice(0, 60),
    }));
  };

  const handleMistake = () => {
    setProgress((prev) => ({ ...prev, mistakesCount: prev.mistakesCount + 1 }));
  };

  const handleUseHint = () => {
    setProgress((prev) => ({ ...prev, hintsUsed: prev.hintsUsed + 1 }));
  };

  const handleUnlockDoor = () => {
    setProgress((prev) => ({
      ...prev,
      doorUnlocked: true,
      completedAt: prev.completedAt ?? Date.now(),
    }));
  };

  const handleRestartQuest = () => {
    labAudio.playClink();
    setConfirmReset(false);
    setSafetyNotice(null);
    setProgress({
      ...INITIAL_PROGRESS,
      soundEnabled: progress.soundEnabled,
      startedAt: Date.now(),
    });
    setView('lab');
  };

  return (
    <div className="quest-shell min-h-screen flex flex-col text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="quest-header sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 no-print">
        <div className="quest-header-inner max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand wordmark */}
          <button
            type="button"
            onClick={() => setView('welcome')}
            className="quest-brand text-base sm:text-lg font-bold tracking-tight text-slate-900 hover:text-sky-800 transition-colors whitespace-nowrap min-w-0 shrink lg:shrink-0"
          >
            <span className="quest-brand-mark" aria-hidden="true">⚛</span>
            <span className="quest-brand-copy"><strong>Chemistry Learning Hub</strong><small>Віртуальна лабораторія · Коледж</small></span>
          </button>

          {/* Zone 2: 4 clean single-line text nav links */}
          <nav
            aria-label="Основна навігація"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {[
              { id: 'lab' as AppView, label: 'Лабораторія' },
              { id: 'notebook' as AppView, label: 'Журнал' },
              { id: 'reference' as AppView, label: 'Довідник' },
              { id: 'methodology' as AppView, label: 'Методика' },
            ].map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'lab' && !progress.startedAt) {
                      handleStartQuest();
                    } else {
                      setView(item.id);
                    }
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-sky-700 text-slate-950 font-semibold'
                      : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action button */}
          <div className="flex shrink-0 items-center gap-3">
            <a href="#" className="hidden xl:inline-flex min-h-11 items-center text-xs leading-tight font-semibold text-white hover:underline">Усі квести</a>
            {view === 'welcome' ? (
              <button
                type="button"
                onClick={handleStartQuest}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {progress.startedAt ? 'Продовжити квест' : 'Почати квест'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setView('exit')}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  progress.doorUnlocked
                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                {progress.doorUnlocked ? 'Протокол' : 'Замок дверей'}
              </button>
            )}
          </div>
        </div>

        {/* Mobile compact nav row (strictly below 15% mobile height cap) */}
        <nav
          aria-label="Мобільна навігація"
          className="lg:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-between gap-3 text-xs font-medium text-slate-600 overflow-x-auto"
        >
          {[
            { id: 'lab' as AppView, label: 'Лабораторія' },
            { id: 'notebook' as AppView, label: 'Журнал' },
            { id: 'reference' as AppView, label: 'Довідник' },
            { id: 'methodology' as AppView, label: 'Методика' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
                view === item.id
                  ? 'border-sky-700 text-slate-950 font-semibold'
                  : 'border-transparent text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* WELCOME VIEW */}
        {view === 'welcome' && (
          <div className="space-y-10">
            {/* 2-Column Balanced Hero Split */}
            <section className="quest-hero grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="quest-hero-copy lg:col-span-6 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
                <div className="space-y-4">
                  <div className="quest-eyebrow text-xs font-medium text-slate-500 flex flex-wrap items-center gap-2">
                    <span>Лабораторія № 4</span>
                    <span aria-hidden="true">·</span>
                    <span>5 експериментальних станцій</span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-slate-950 leading-tight">
                    Лабораторний квест: Код реактиву
                  </h1>

                  <p className="text-base text-slate-600 leading-relaxed">
                    Після вечірнього практикуму в аналітичній лабораторії спрацювало аварійне блокування дверей через
                    немаркований розлив кислоти. Пройдіть п’ять послідовних хімічних дослідів, зафіксуйте спостереження
                    в журналі та виведіть 5-значний код розблокування з реальних хімічних констант.
                  </p>

                  <ol className="pt-2 space-y-1.5 text-sm text-slate-700 list-decimal list-inside">
                    <li>Пройдіть допуск на станції 01 (техніка безпеки), щоб відкрити доступ до реактивів.</li>
                    <li>На кожній станції виконуйте досліди за верхньою панеллю «Що робити зараз».</li>
                    <li>Зберіть усі 5 цифр коду та введіть їх у вкладці «Замок дверей» для отримання протоколу.</li>
                  </ol>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={handleStartQuest}
                    className="px-5 py-3 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <span>{progress.startedAt ? 'Продовжити квест' : 'Розпочати дослідження'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('methodology')}
                    className="text-sm font-medium text-slate-700 hover:text-sky-800 underline underline-offset-4 whitespace-nowrap"
                  >
                    Як проходити квест і критерії оцінювання
                  </button>
                </div>
              </div>

              <div className="quest-hero-image lg:col-span-6 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[280px]">
                {!heroImgError ? (
                  <img
                    src={LAB_IMAGES.heroLab}
                    alt="Сучасний стіл аналітичної хімічної лабораторії з колбами, реактивами та пальником Бунзена"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-8 text-slate-500 text-sm">
                    Аналітична хімічна лабораторія № 4 · Chemistry Learning Hub
                  </div>
                )}
              </div>
            </section>

            {/* Full-Width 4-Metric Academic Overview Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-slate-200 rounded-xl p-5">
              <div>
                <div className="text-xs text-slate-500">Практикум для студентів коледжу</div>
                <div className="text-base font-semibold text-slate-900 mt-1">Природничі науки (Хімія)</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Тривалість практикуму</div>
                <div className="text-base font-semibold text-slate-900 mt-1 font-mono tabular-nums">25–35 хв</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Довідкові таблиці</div>
                <div className="text-base font-semibold text-slate-900 mt-1">Розчинність, pH, спектри</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Оцінювання результату</div>
                <div className="text-base font-semibold text-slate-900 mt-1">Протокол (12 / 100 балів)</div>
              </div>
            </section>

            {/* 5-Station Pedagogical Route */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-serif text-2xl font-semibold text-slate-900">
                  Маршрут експериментальних станцій
                </h2>
                <span className="text-xs text-slate-500">
                  Кожна станція формує одну цифру коду дверей
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {STATIONS.map((station) => {
                  const done = progress.completedStations.includes(station.id);
                  const locked = station.id !== 1 && !safetyPassed;
                  return (
                    <button
                      key={station.id}
                      type="button"
                      onClick={() => handleSelectStation(station.id)}
                      data-number={`0${station.id}`}
                      className="quest-station-card text-left bg-white border border-slate-200 hover:border-sky-600 rounded-xl p-4 flex flex-col justify-between transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="font-mono font-semibold">Станція 0{station.id}</span>
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : locked ? (
                            <Lock className="w-3.5 h-3.5 text-slate-400" />
                          ) : null}
                        </div>
                        <h3 className="text-sm font-semibold text-slate-900 mt-2 leading-snug">
                          {station.shortTitle}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {station.topic}
                        </p>
                      </div>
                      <div className="pt-3 mt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
                        <span>~{station.durationMin} хв</span>
                        <span className="font-mono font-semibold text-slate-800">
                          {done ? `Код: ${station.codeDigit}` : locked ? 'Після ТБ' : 'Доступно'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ACTIVE LAB WORKBENCH VIEW */}
        {view === 'lab' && (
          <div className="space-y-6">
            {/* Workspace Toolbar: Station Stepper + Code Digits + Audio/Reset */}
            <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                {/* Station Tabs */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {STATIONS.map((station) => {
                    const active = progress.activeStation === station.id;
                    const done = progress.completedStations.includes(station.id);
                    const locked = station.id !== 1 && !safetyPassed;
                    return (
                      <button
                        key={station.id}
                        type="button"
                        onClick={() => handleSelectStation(station.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                          active
                            ? 'bg-sky-700 text-white'
                            : done
                              ? 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                              : locked
                                ? 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <span className="font-mono">0{station.id}</span>
                        <span>{station.shortTitle}</span>
                        {done && <CheckCircle2 className={`w-3.5 h-3.5 ${active ? 'text-sky-200' : 'text-emerald-600'}`} />}
                        {locked && !done && <Lock className="w-3 h-3" />}
                      </button>
                    );
                  })}
                </div>

                {/* Live Collected Code & Quiet Controls */}
                <div className="flex items-center gap-4 ml-auto">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span>Код:</span>
                    <div className="flex items-center gap-1 font-mono font-semibold tabular-nums">
                      {STATIONS.map((s) => (
                        <span
                          key={s.id}
                          className={`w-6 h-6 rounded border flex items-center justify-center ${
                            progress.unlockedDigits[s.id]
                              ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                              : 'bg-slate-50 border-slate-200 text-slate-400'
                          }`}
                        >
                          {progress.unlockedDigits[s.id] ?? '·'}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
                    }
                    aria-label={progress.soundEnabled ? 'Вимкнути звук' : 'Увімкнути звук'}
                    title={progress.soundEnabled ? 'Вимкнути звук' : 'Увімкнути звук'}
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  >
                    {progress.soundEnabled ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                  </button>

                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      aria-label="Скинути прогрес квесту"
                      title="Скинути прогрес квесту"
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={handleRestartQuest}
                        className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-md font-medium whitespace-nowrap"
                      >
                        Скинути?
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md whitespace-nowrap"
                      >
                        Ні
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {safetyNotice && (
                <div role="status" className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950">
                  {safetyNotice}
                </div>
              )}
            </section>

            {/* Active Station Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                  <span>Станція {currentStationMeta.id} із 5</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentStationMeta.curriculumTag}</span>
                  <span aria-hidden="true">·</span>
                  <span>Орієнтовно {currentStationMeta.durationMin} хв</span>
                </div>
                <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-950 mt-1">
                  {currentStationMeta.title}
                </h1>
                <p className="text-sm text-slate-600 mt-1.5 max-w-3xl leading-relaxed">
                  {currentStationMeta.briefing}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setView('reference')}
                className="text-xs font-semibold text-sky-800 hover:underline self-start md:self-end whitespace-nowrap"
              >
                Відкрити «Довідник хіміка»
              </button>
            </div>

            {/* Active Station Interactive Stage */}
            {progress.activeStation === 1 && (
              <Station1Safety
                isCompleted={progress.completedStations.includes(1)}
                onComplete={() => handleCompleteStation(1)}
                onMistake={handleMistake}
                onUseHint={handleUseHint}
                onLogObservation={(t, d, eq) => handleLogObservation(1, t, d, eq)}
                onNextStation={() => handleSelectStation(2)}
              />
            )}

            {progress.activeStation === 2 && (
              <Station2Qualitative
                isCompleted={progress.completedStations.includes(2)}
                onComplete={() => handleCompleteStation(2)}
                onMistake={handleMistake}
                onUseHint={handleUseHint}
                onLogObservation={(t, d, eq) => handleLogObservation(2, t, d, eq)}
                onNextStation={() => handleSelectStation(3)}
              />
            )}

            {progress.activeStation === 3 && (
              <Station3FlameTest
                isCompleted={progress.completedStations.includes(3)}
                onComplete={() => handleCompleteStation(3)}
                onMistake={handleMistake}
                onUseHint={handleUseHint}
                onLogObservation={(t, d, eq) => handleLogObservation(3, t, d, eq)}
                onNextStation={() => handleSelectStation(4)}
              />
            )}

            {progress.activeStation === 4 && (
              <Station4Gases
                isCompleted={progress.completedStations.includes(4)}
                onComplete={() => handleCompleteStation(4)}
                onMistake={handleMistake}
                onUseHint={handleUseHint}
                onLogObservation={(t, d, eq) => handleLogObservation(4, t, d, eq)}
                onNextStation={() => handleSelectStation(5)}
              />
            )}

            {progress.activeStation === 5 && (
              <Station5Neutralization
                isCompleted={progress.completedStations.includes(5)}
                onComplete={() => handleCompleteStation(5)}
                onMistake={handleMistake}
                onUseHint={handleUseHint}
                onLogObservation={(t, d, eq) => handleLogObservation(5, t, d, eq)}
                onOpenExitLock={() => setView('exit')}
              />
            )}
          </div>
        )}

        {/* LAB NOTEBOOK VIEW */}
        {view === 'notebook' && (
          <LabNotebookView
            progress={progress}
            onJumpToStation={(id) => handleSelectStation(id)}
          />
        )}

        {/* REFERENCE TABLES VIEW */}
        {view === 'reference' && <ReferenceView />}

        {/* METHODOLOGY VIEW */}
        {view === 'methodology' && <MethodologyView />}

        {/* EXIT LOCK & PROTOCOL REPORT VIEW */}
        {view === 'exit' && (
          <ExitLockView
            progress={progress}
            onUnlockDoor={handleUnlockDoor}
            onUpdateStudent={(studentName, studentGroup) =>
              setProgress((prev) => ({ ...prev, studentName, studentGroup }))
            }
            onJumpToStation={(id) => handleSelectStation(id)}
            onRestartQuest={handleRestartQuest}
          />
        )}
      </main>

      {/* Quiet Academic Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12 no-print">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            Chemistry Learning Hub · Інтерактивний лабораторний квест
          </span>
          <a href="#" className="quest-footer-link hover:underline">Усі квести</a>
          <a href="https://learn4life-ua.github.io/chemistry-learning-hub/" className="quest-footer-link hover:underline">До головного хабу</a>
          <a
            href="https://learn4life-ua.github.io/chemistry-learning-hub/virtual-lab/"
            target="_blank"
            rel="noopener noreferrer"
            className="quest-footer-link text-slate-600 hover:text-sky-800 hover:underline whitespace-nowrap"
          >
            ← До віртуальної лабораторії
          </a>
        </div>
      </footer>
    </div>
  );
}
