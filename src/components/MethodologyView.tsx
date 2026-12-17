import React from 'react';
import { METHODOLOGY_RUBRIC, STATIONS } from '../data/chemistryData';

export const MethodologyView: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200">
        <p className="text-xs text-slate-500">
          Методичний супровід для викладачів та студентів · Chemistry Learning Hub (Learn4Life-UA)
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-900 mt-1">
          Методичний паспорт лабораторного веб-квесту
        </h2>
      </div>

      {/* Pedagogical Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Цільова аудиторія</p>
          <h3 className="text-base font-semibold text-slate-900 mt-1">9–11 класи та І курс коледжу</h3>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Розроблено відповідно до чинних навчальних програм МОН України з хімії (НУШ) та курсу загальної й
            неорганічної хімії для фахової передвищої освіти.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Рекомендований формат</p>
          <h3 className="text-base font-semibold text-slate-900 mt-1">25–35 хв · Урок або практикум</h3>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Ефективний як віртуальний допуск перед реальним лабораторним практикумом, дистанційне узагальнювальне заняття
            або інтерактивна підготовка до НМТ.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Дидактичний принцип</p>
          <h3 className="text-base font-semibold text-slate-900 mt-1">Діяльнісний підхід без вгадування</h3>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Кожна цифра коду виходу логічно виводиться з хімічної константи, валентності або суми стехіометричних
            коефіцієнтів, а не є випадковим набором чисел.
          </p>
        </section>
      </div>

      {/* Station-by-Station Learning Outcomes */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-4">
          Структура станцій та очікувані результати навчання
        </h3>
        <div className="divide-y divide-slate-100">
          {STATIONS.map((s) => (
            <div key={s.id} className="py-4 first:pt-0 last:pb-0 grid grid-cols-1 lg:grid-cols-12 gap-3">
              <div className="lg:col-span-4">
                <div className="text-sm font-semibold text-slate-900">{s.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {s.curriculumTag} · ~{s.durationMin} хв
                </div>
              </div>
              <div className="lg:col-span-5 text-sm text-slate-700 leading-relaxed">
                {s.learningOutcome}
              </div>
              <div className="lg:col-span-3 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                <span className="font-semibold text-slate-900 block mb-0.5">Виведення цифри ({s.codeDigit}):</span>
                {s.codeDerivation}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Assessment Rubric */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-3">
          Критерії формувального та підсумкового оцінювання
        </h3>
        <p className="text-sm text-slate-600 mb-4 leading-relaxed">
          Після розблокування дверей студент отримує автоматично сформований <strong>Протокол лабораторного квесту</strong>{' '}
          із балом за 12-бальною та 100-бальною шкалами, який можна скопіювати або роздрукувати у PDF для здачі в
          Google Classroom чи Moodle.
        </p>

        <div className="space-y-3">
          {METHODOLOGY_RUBRIC.map((row) => (
            <div key={row.level} className="p-4 rounded-lg bg-[#F7F9FB] border border-slate-200">
              <div className="text-sm font-semibold text-slate-900">{row.level}</div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{row.criteria}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
