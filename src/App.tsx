import React from 'react';

export const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-8 flex flex-col items-center justify-center">
      <header className="max-w-2xl text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-teal-50 border border-teal-200 text-teal-800 text-xs font-mono font-medium tracking-wide">
          <span>[PROJECT: NL_Groww]</span>
          <span>•</span>
          <span>[SLICE 1: DOMAIN CORE]</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Groww SIP Pulse &amp; Cushion
        </h1>
        <p className="text-slate-600 text-sm leading-relaxed">
          AI-Native Product Management Discovery Engine, Golden-Set Evidence Suite, and Eval-Gated Retention MVP.
        </p>
      </header>
    </div>
  );
};

export default App;
