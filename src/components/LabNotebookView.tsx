import React from 'react';
import { BookOpen, CheckCircle2, Lock } from 'lucide-react';
import { STATIONS } from '../data/chemistryData';
import { QuestProgress, StationId } from '../types/quest';

interface LabNotebookProps {
  progress: QuestProgress;
  onJumpToStation: (id: StationId) => void;
}

export const LabNotebookView: React.FC<LabNotebookProps> = ({ progress, onJumpToStation }) => {
  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">Автоматична фіксація перебігу експериментів</p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-900 mt-1">
            Лабораторний журнал досліджень
          </h2>
        </div>
        <div className="text-xs text-slate-600 font-mono tabular-nums">
          Виконано станцій: {progress.completedStations.length}/5 · Записів: {progress.observations.length}
        </div>
      </div>

      {/* Collected Code & Verified Equations Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-4">
          Зведена таблиця станцій та хімічного коду дверей
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                <th className="py-2.5 px-3 font-semibold">Станція</th>
                <th className="py-2.5 px-3 font-semibold">Статус</th>
                <th className="py-2.5 px-3 font-semibold">Ключове рівняння / принцип</th>
                <th className="py-2.5 px-3 font-semibold text-right">Цифра коду</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {STATIONS.map((station) => {
                const done = progress.completedStations.includes(station.id);
                return (
                  <tr key={station.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => onJumpToStation(station.id)}
                        className="text-left font-medium text-sky-800 hover:underline"
                      >
                        {station.title}
                      </button>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {done ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Зараховано
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <Lock className="w-3.5 h-3.5" />
                          Очікує виконання
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-slate-700">
                      {done ? station.verifiedEquation : 'Буде зафіксовано після підтвердження досліду'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-base font-semibold tabular-nums text-slate-900">
                      {done ? station.codeDigit : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Chronological Observations Log */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-semibold text-slate-900">Хронологія спостережень</h3>
          <span className="text-xs text-slate-500">Останні записи зверху</span>
        </div>

        {progress.observations.length === 0 ? (
          <div className="py-10 text-center text-slate-500 space-y-2">
            <BookOpen className="w-6 h-6 mx-auto text-slate-400" />
            <p className="text-sm font-medium text-slate-700">Журнал поки що порожній</p>
            <p className="text-xs text-slate-500">
              Проведіть перший дослід у вкладці «Лабораторія», і ваші спостереження автоматично збережуться тут.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {progress.observations.map((obs) => (
              <article key={obs.id} className="py-3.5 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-5">
                <div className="sm:w-32 shrink-0 text-xs font-mono text-slate-500 tabular-nums">
                  {obs.timestamp} · Ст. {obs.stationId}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <h4 className="text-sm font-semibold text-slate-900">{obs.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{obs.detail}</p>
                  {obs.equation && (
                    <p className="quest-equation font-mono text-xs text-sky-900 bg-sky-50/70 border border-sky-100 px-2 py-0.5 rounded">
                      {obs.equation}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
