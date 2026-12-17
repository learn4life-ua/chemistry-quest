import React, { useState } from 'react';
import {
  ACTIVITY_SERIES,
  FLAME_REFERENCE,
  INDICATORS_REFERENCE,
  SOLUBILITY_ANIONS,
  SOLUBILITY_ROWS,
} from '../data/chemistryData';

type RefTab = 'solubility' | 'indicators' | 'flames' | 'formulas';

export const ReferenceView: React.FC = () => {
  const [tab, setTab] = useState<RefTab>('solubility');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">Довідкові таблиці для експериментальної роботи</p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-900 mt-1">
            Довідник хіміка-аналітика
          </h2>
        </div>

        {/* Segmented Filter Control */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {[
            { id: 'solubility' as RefTab, label: 'Розчинність' },
            { id: 'indicators' as RefTab, label: 'Індикатори' },
            { id: 'flames' as RefTab, label: 'Полум’я' },
            { id: 'formulas' as RefTab, label: 'Формули й ряд активності' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'solubility' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">
              Таблиця розчинності кислот, основ і солей у воді (скорочена)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Р — розчинна сполука · М — малорозчинна · Н — нерозчинна (випадає в осад ↓) · «—» — розкладається або не існує у водному розчині
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                  <th className="py-2.5 px-3 font-semibold">Катіон / Аніон</th>
                  {SOLUBILITY_ANIONS.map((anion) => (
                    <th key={anion} className="py-2.5 px-3 font-mono font-semibold text-slate-800">
                      {anion}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {SOLUBILITY_ROWS.map((row) => (
                  <tr key={row.cation} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{row.cation}</td>
                    {SOLUBILITY_ANIONS.map((anion) => {
                      const cell = row.values[anion];
                      return (
                        <td key={anion} className="py-2.5 px-3">
                          <span
                            className={`font-semibold ${
                              cell.code === 'Н'
                                ? 'text-rose-700'
                                : cell.code === 'М'
                                  ? 'text-amber-700'
                                  : cell.code === 'Р'
                                    ? 'text-sky-800'
                                    : 'text-slate-400'
                            }`}
                          >
                            {cell.code}
                          </span>
                          {cell.note && (
                            <span className="block font-sans text-[11px] text-slate-500 mt-0.5">{cell.note}</span>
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
      )}

      {tab === 'indicators' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">
              Забарвлення кислотно-основних індикаторів у різних середовищах
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Використовується для визначення характеру водного розчину (pH &lt; 7 — кисле, pH = 7 — нейтральне, pH &gt; 7 — лужне)
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                  <th className="py-2.5 px-3 font-semibold">Індикатор</th>
                  <th className="py-2.5 px-3 font-semibold">Кисле середовище (H⁺)</th>
                  <th className="py-2.5 px-3 font-semibold">Нейтральне середовище</th>
                  <th className="py-2.5 px-3 font-semibold">Лужне середовище (OH⁻)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {INDICATORS_REFERENCE.map((ind) => (
                  <tr key={ind.name} className="hover:bg-slate-50/70">
                    <td className="py-3 px-3 font-semibold text-slate-900">{ind.name}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-sm border border-slate-300 shrink-0"
                          style={{ backgroundColor: ind.acidHex }}
                          aria-hidden="true"
                        />
                        <span className="text-slate-700">{ind.acidColor}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-sm border border-slate-300 shrink-0"
                          style={{ backgroundColor: ind.neutralHex }}
                          aria-hidden="true"
                        />
                        <span className="text-slate-700">{ind.neutralColor}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-sm border border-slate-300 shrink-0"
                          style={{ backgroundColor: ind.alkaliHex }}
                          aria-hidden="true"
                        />
                        <span className="text-slate-700">{ind.alkaliColor}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'flames' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">
              Таблиця забарвлення полум’я катіонами металів (пірохімічний аналіз)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Спостереження проводять у безбарвному окиснювальному полум’ї пальника Бунзена
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                  <th className="py-2.5 px-3 font-semibold">Катіон</th>
                  <th className="py-2.5 px-3 font-semibold">Колір полум’я</th>
                  <th className="py-2.5 px-3 font-semibold">Довжина хвилі (λ)</th>
                  <th className="py-2.5 px-3 font-semibold">Методична примітка</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FLAME_REFERENCE.map((item) => (
                  <tr key={item.cation} className="hover:bg-slate-50/70">
                    <td className="py-3 px-3 font-mono font-semibold text-slate-900">{item.cation}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-sm shrink-0"
                          style={{ backgroundColor: item.swatch }}
                          aria-hidden="true"
                        />
                        <span className="text-slate-800 font-medium">{item.colorName}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-700 tabular-nums">{item.wavelength}</td>
                    <td className="py-3 px-3 text-slate-600 text-xs">{item.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'formulas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Основні розрахункові формули</h3>
            <dl className="space-y-3 text-sm">
              <div className="pb-3 border-b border-slate-100">
                <dt className="text-xs text-slate-500">Масова частка розчиненої речовини</dt>
                <dd className="font-mono font-semibold text-slate-900 mt-1">
                  w(X) = m(X) / m(розчину) × 100%
                </dd>
              </div>
              <div className="pb-3 border-b border-slate-100">
                <dt className="text-xs text-slate-500">Маса розчину та густина води</dt>
                <dd className="font-mono font-semibold text-slate-900 mt-1">
                  m(розчину) = m(реч.) + m(H₂O); ρ(H₂O) = 1 г/см³
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Кількість речовини (моль)</dt>
                <dd className="font-mono font-semibold text-slate-900 mt-1">
                  n = m / M = V / Vₘ (Vₘ = 22,4 л/моль за н.у.)
                </dd>
              </div>
            </dl>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Витискувальний ряд металів (ряд активності)</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Метали, розташовані ліворуч від водню <span className="font-mono font-semibold">(H₂)</span>, витісняють
              водень із розчинів хлоридної та розбавленої сульфатної кислот (наприклад,{' '}
              <span className="font-mono">Zn + 2HCl → ZnCl₂ + H₂↑</span>).
            </p>
            <div className="flex flex-wrap gap-1.5 font-mono text-xs pt-2">
              {ACTIVITY_SERIES.map((el) => (
                <span
                  key={el}
                  className={`px-2 py-1 rounded border ${
                    el === '(H₂)'
                      ? 'bg-sky-50 border-sky-600 text-sky-900 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  {el}
                </span>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
