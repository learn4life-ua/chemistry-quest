import React, { useState } from 'react';
import { CheckCircle2, Copy, Delete, Lock, Printer, RotateCcw, Unlock } from 'lucide-react';
import { calculateAssessment, DOOR_CODE, LAB_IMAGES, STATIONS } from '../data/chemistryData';
import { QuestProgress, StationId } from '../types/quest';
import { labAudio } from '../utils/labAudio';

interface ExitLockProps {
  progress: QuestProgress;
  onUnlockDoor: () => void;
  onUpdateStudent: (name: string, group: string) => void;
  onJumpToStation: (id: StationId) => void;
  onRestartQuest: () => void;
}

export const ExitLockView: React.FC<ExitLockProps> = ({
  progress,
  onUnlockDoor,
  onUpdateStudent,
  onJumpToStation,
  onRestartQuest,
}) => {
  const [enteredCode, setEnteredCode] = useState(progress.doorUnlocked ? DOOR_CODE : '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  const allCompleted = progress.completedStations.length === STATIONS.length;
  const { score100, score12 } = calculateAssessment(
    progress.completedStations.length,
    progress.mistakesCount,
    progress.hintsUsed,
  );

  const elapsedSeconds =
    progress.startedAt && (progress.completedAt ?? Date.now())
      ? Math.max(1, Math.round(((progress.completedAt ?? Date.now()) - progress.startedAt) / 1000))
      : 0;
  const elapsedMinutes = Math.floor(elapsedSeconds / 60);
  const elapsedRemSec = elapsedSeconds % 60;

  const handleDigitClick = (digit: string) => {
    if (progress.doorUnlocked || enteredCode.length >= 5) return;
    labAudio.playClink();
    setErrorMsg(null);
    setEnteredCode((prev) => prev + digit);
  };

  const handleBackspace = () => {
    if (progress.doorUnlocked) return;
    labAudio.playClink();
    setEnteredCode((prev) => prev.slice(0, -1));
  };

  const handleSubmitCode = () => {
    if (!allCompleted) {
      labAudio.playError();
      setErrorMsg(
        `Спочатку завершіть усі 5 лабораторних станцій (виконано ${progress.completedStations.length} із 5), щоб вивести повний код із результатів дослідів.`,
      );
      return;
    }
    if (enteredCode !== DOOR_CODE) {
      labAudio.playError();
      setErrorMsg('Неправильний код! Перевірте виведені цифри для кожної станції в таблиці ліворуч або у «Журналі».');
      return;
    }
    labAudio.playUnlock();
    setErrorMsg(null);
    onUnlockDoor();
  };

  const handleCopyReport = async () => {
    const reportText = [
      'ПРОТОКОЛ ЛАБОРАТОРНОГО КВЕСТУ — Chemistry Learning Hub',
      `Студент(ка): ${progress.studentName || 'Не вказано'} | Група / Клас: ${progress.studentGroup || 'Не вказано'}`,
      `Результат: ${score12}/12 балів (${score100}/100%) | Час: ${elapsedMinutes} хв ${elapsedRemSec} с`,
      `Помилок: ${progress.mistakesCount} | Підказок використано: ${progress.hintsUsed}`,
      `Код розблокування: ${DOOR_CODE}`,
      '',
      'Підтверджені рівняння та методичні висновки:',
      ...STATIONS.map((s) => `${s.id}. ${s.shortTitle}: ${s.verifiedEquation} (цифра ${s.codeDigit})`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  if (progress.doorUnlocked) {
    return (
      <div className="space-y-6">
        {/* Victory Academic Certificate / Lab Report */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                <Unlock className="w-4 h-4" />
                <span>Лабораторію № 407 розблоковано · Код {DOOR_CODE} підтверджено</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-900 mt-1.5">
                Протокол виконання лабораторного квесту
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Chemistry Learning Hub · Learn4Life-UA
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 no-print">
              <button
                type="button"
                onClick={handleCopyReport}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? 'Протокол скопійовано' : 'Копіювати текст'}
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

          {/* Student info for classroom submission */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 no-print">
            <div>
              <label htmlFor="student-name" className="block text-xs font-medium text-slate-600 mb-1">
                Прізвище та ім’я студента / учня (для протоколу)
              </label>
              <input
                id="student-name"
                type="text"
                value={progress.studentName}
                onChange={(e) => onUpdateStudent(e.target.value, progress.studentGroup)}
                placeholder="Наприклад, Коваленко Олена"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-sky-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="student-group" className="block text-xs font-medium text-slate-600 mb-1">
                Група / Клас
              </label>
              <input
                id="student-group"
                type="text"
                value={progress.studentGroup}
                onChange={(e) => onUpdateStudent(progress.studentName, e.target.value)}
                placeholder="Наприклад, 10-А або ХТ-11"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-sky-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Print-visible Student Name line */}
          {(progress.studentName || progress.studentGroup) && (
            <div className="text-sm text-slate-800">
              <span className="font-semibold">Виконав(ла): </span>
              {progress.studentName || '—'} · <span className="font-semibold">Група / Клас: </span>
              {progress.studentGroup || '—'}
            </div>
          )}

          {/* 4-column Academic Metrics Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-200 font-mono tabular-nums">
            <div>
              <div className="font-sans text-xs text-slate-500">Оцінка (12-бальна)</div>
              <div className="text-2xl font-bold text-emerald-700 mt-0.5">{score12} / 12</div>
            </div>
            <div>
              <div className="font-sans text-xs text-slate-500">Рейтинг (ЄКТС)</div>
              <div className="text-2xl font-bold text-slate-900 mt-0.5">{score100}%</div>
            </div>
            <div>
              <div className="font-sans text-xs text-slate-500">Витрачений час</div>
              <div className="text-2xl font-bold text-slate-900 mt-0.5">
                {elapsedMinutes} хв {elapsedRemSec.toString().padStart(2, '0')} с
              </div>
            </div>
            <div>
              <div className="font-sans text-xs text-slate-500">Помилки / Підказки</div>
              <div className="text-2xl font-bold text-slate-900 mt-0.5">
                {progress.mistakesCount} / {progress.hintsUsed}
              </div>
            </div>
          </div>

          {/* Verified Chemistry Summary Table */}
          <div>
            <h3 className="text-base font-semibold text-slate-900 mb-3">
              Підтверджені експериментальні рівняння та висновки
            </h3>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {STATIONS.map((s) => (
                <div key={s.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      {s.title}
                    </div>
                    <div className="font-mono text-xs text-slate-700 mt-1">{s.verifiedEquation}</div>
                  </div>
                  <div className="font-mono text-xs text-slate-500 whitespace-nowrap">
                    Цифра коду: <strong className="text-slate-900">{s.codeDigit}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end no-print">
            <button
              type="button"
              onClick={onRestartQuest}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-2 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Пройти квест повторно
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Door Context & Collected Digits (7 cols) */}
      <div className="lg:col-span-7 space-y-5">
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="relative h-56 bg-slate-100">
            {!imgError ? (
              <img
                src={LAB_IMAGES.doorLock}
                alt="Вхідні двері хімічної лабораторії з електронним кодовим замком"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm">
                Електронний замок виходу з лабораторії № 407
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent flex items-end p-5">
              <div className="text-white">
                <p className="text-xs text-slate-200">Фінальний етап · Введення хімічного коду</p>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold mt-0.5">
                  Електронний замок лабораторії № 407
                </h2>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Зібрані цифри коду зі станцій</h3>
            <div className="divide-y divide-slate-100">
              {STATIONS.map((s) => {
                const done = progress.completedStations.includes(s.id);
                return (
                  <div key={s.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onJumpToStation(s.id)}
                        className="text-sm font-medium text-slate-900 hover:text-sky-700 text-left"
                      >
                        {s.id}. {s.shortTitle}
                      </button>
                      <p className="text-xs text-slate-500 truncate">
                        {done ? s.codeDerivation : 'Завершіть досліди на станції, щоб отримати цифру'}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-base font-bold tabular-nums shrink-0 ${
                        done ? 'text-emerald-700' : 'text-slate-300'
                      }`}
                    >
                      {done ? s.codeDigit : '•'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Right Interactive Keypad (5 cols) */}
      <div className="lg:col-span-5">
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Кодова панель виходу</h3>
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Lock className="w-3.5 h-3.5" />
              Заблоковано
            </span>
          </div>

          {/* 5-Digit Display */}
          <div className="grid grid-cols-5 gap-2.5">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="h-14 rounded-lg bg-slate-900 text-emerald-400 font-mono text-2xl font-bold flex items-center justify-center tabular-nums"
              >
                {enteredCode[idx] ?? '—'}
              </div>
            ))}
          </div>

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleDigitClick(num)}
                className="h-12 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-sky-600 text-slate-900 font-mono text-lg font-semibold transition-colors"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                labAudio.playClink();
                setEnteredCode('');
                setErrorMsg(null);
              }}
              className="h-12 rounded-lg border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
            >
              Очистити
            </button>
            <button
              type="button"
              onClick={() => handleDigitClick('0')}
              className="h-12 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-sky-600 text-slate-900 font-mono text-lg font-semibold transition-colors"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Видалити останню цифру"
              className="h-12 rounded-lg border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center"
            >
              <Delete className="w-4 h-4" />
            </button>
          </div>

          {errorMsg && (
            <div role="status" className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-900 leading-relaxed">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            onClick={handleSubmitCode}
            className="w-full py-3 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            Розблокувати двері лабораторії
          </button>
        </section>
      </div>
    </div>
  );
};
