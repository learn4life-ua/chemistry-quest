import React from 'react';
import { CheckCircle2, Compass } from 'lucide-react';

export interface GuideStep {
  id: string;
  label: string;
  done: boolean;
}

interface StationGuideBarProps {
  steps: GuideStep[];
  currentAction: string;
}

export const StationGuideBar: React.FC<StationGuideBarProps> = ({
  steps,
  currentAction,
}) => {
  const firstPendingIndex = steps.findIndex((s) => !s.done);

  return (
    <section
      aria-label="Порядок дій на станції"
      className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {steps.map((step, index) => {
          const isCurrent = index === firstPendingIndex;
          return (
            <div
              key={step.id}
              className={`px-3 py-2.5 rounded-lg border flex items-center gap-2.5 text-xs transition-colors ${
                step.done
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                  : isCurrent
                    ? 'bg-sky-50 border-sky-500 text-sky-950 font-semibold'
                    : 'bg-slate-50/70 border-slate-200 text-slate-500'
              }`}
            >
              {step.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <span
                  className={`w-5 h-5 rounded-full text-[11px] font-mono font-semibold flex items-center justify-center shrink-0 ${
                    isCurrent
                      ? 'bg-sky-700 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {index + 1}
                </span>
              )}
              <span className="leading-snug">{step.label}</span>
            </div>
          );
        })}
      </div>

      <div className="pt-2.5 border-t border-slate-100 flex items-start gap-2 text-xs sm:text-sm text-slate-700">
        <Compass className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold text-slate-900">Що робити зараз: </span>
          {currentAction}
        </p>
      </div>
    </section>
  );
};
