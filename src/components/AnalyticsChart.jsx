import React from 'react';

export const AnalyticsChart = ({ title, subtitle, data }) => {
  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-800">{title}</h2>
          <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {data.map((item) => (
          <div key={item.label} className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600">
            <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {data.map((item) => (
          <div key={item.label} className="space-y-2">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                {item.label}
              </span>
              <span className="font-semibold text-slate-900">{item.value}</span>
            </div>
            <div className="h-3 rounded-full bg-slate-100 overflow-hidden shadow-inner">
              <div
                className={`h-3 rounded-full ${item.color}`}
                style={{ width: `${(item.value / maxValue) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
