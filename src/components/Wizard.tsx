import React, { useEffect, useRef } from 'react';
import { useTax } from '../context/TaxContext';
import { LivePreviewPanel } from './LivePreviewPanel';
import { LogOut } from 'lucide-react';

export const Wizard: React.FC = () => {
  const { state, updateState, currentStep, setCurrentStep, resetState, hasPaidAccess, logout } = useTax();

  if (!hasPaidAccess) {
    return (
      <div className="p-8">
        <div className="max-w-xl mx-auto rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <h3 className="text-lg font-semibold text-slate-800">Access required</h3>
          <p className="text-sm text-slate-600 mt-2">You need to unlock the calculator to start the wizard. Please complete the payment step.</p>
          <button onClick={() => setCurrentStep(-2)} className="mt-4 rounded-2xl bg-blue-600 px-4 py-2 text-white">Go to Payment</button>
        </div>
      </div>
    );
  }

  const goNext = () => setCurrentStep(Math.min(8, currentStep + 1));
  const goBack = () => setCurrentStep(Math.max(0, currentStep - 1));
  const grossRef = useRef<HTMLInputElement | null>(null);
  const ref80C = useRef<HTMLInputElement | null>(null);
  const refHealth = useRef<HTMLInputElement | null>(null);
  const refSavings = useRef<HTMLInputElement | null>(null);
  const refHomeLoan = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (currentStep === 1 && grossRef.current) {
      grossRef.current.value = state.grossAnnualIncome ? String(state.grossAnnualIncome) : '';
    }
    if (currentStep === 2) {
      if (ref80C.current) ref80C.current.value = state.total80C ? String(state.total80C) : '';
      if (refHealth.current) refHealth.current.value = (state.healthSelf + state.healthParents) ? String(state.healthSelf + state.healthParents) : '';
      if (refSavings.current) refSavings.current.value = state.savingsInterest ? String(state.savingsInterest) : '';
      if (refHomeLoan.current) refHomeLoan.current.value = state.homeLoanInterest ? String(state.homeLoanInterest) : '';
    }
  }, [currentStep, state.grossAnnualIncome]);

  const commitGross = () => {
    const raw = grossRef.current?.value ?? '';
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parsed = cleaned ? Number(cleaned) : 0;
    updateState({ grossAnnualIncome: Number.isFinite(parsed) ? parsed : 0 });
  };

  const commit80C = () => {
    const raw = ref80C.current?.value ?? '';
    const val = Number(raw.replace(/[^0-9.]/g, '')) || 0;
    updateState({ total80C: val });
  };

  const commitHealth = () => {
    const raw = refHealth.current?.value ?? '';
    const val = Number(raw.replace(/[^0-9.]/g, '')) || 0;
    const self = Math.min(val, 50000);
    const parents = Math.max(0, val - self);
    updateState({ healthSelf: self, healthParents: parents });
  };

  const commitSavings = () => {
    const raw = refSavings.current?.value ?? '';
    const val = Number(raw.replace(/[^0-9.]/g, '')) || 0;
    updateState({ savingsInterest: val });
  };

  const commitHomeLoan = () => {
    const raw = refHomeLoan.current?.value ?? '';
    const val = Number(raw.replace(/[^0-9.]/g, '')) || 0;
    updateState({ homeLoanInterest: val });
  };

  const Step1 = () => (
    <div className="max-w-4xl mx-auto p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Step 1 — Gross Salary & Regime</h2>
          <p className="text-sm text-slate-500">Provide your gross annual income and choose a preferred regime to compare.</p>
        </div>
        <button
          onClick={() => { logout(); setCurrentStep(0); }}
          className="inline-flex items-center gap-2 rounded-2xl bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 text-sm font-semibold transition"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-slate-700">
          Gross annual income
          <input
            ref={grossRef}
            type="text"
            inputMode="numeric"
            defaultValue={state.grossAnnualIncome ? String(state.grossAnnualIncome) : ''}
            onBlur={() => commitGross()}
            placeholder="e.g. 1200000"
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 bg-slate-50"
          />
        </label>

        <label className="text-sm text-slate-700">
          Preferred regime
          <select
            value={state.preferredRegime}
            onChange={(e) => updateState({ preferredRegime: e.target.value as any })}
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 bg-slate-50"
          >
            <option value="either">Compare both (recommended)</option>
            <option value="new">Prefer New Regime</option>
            <option value="old">Prefer Old Regime</option>
          </select>
        </label>
      </div>

      <div className="mt-6 flex justify-between">
        <button onClick={resetState} className="rounded-2xl bg-slate-100 px-4 py-2">Reset</button>
        <button onClick={() => { commitGross(); goNext(); }} className="rounded-2xl bg-blue-600 px-4 py-2 text-white">Next</button>
      </div>
    </div>
  );

  const Step2 = () => (
    <div className="max-w-4xl mx-auto p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
      <h2 className="text-2xl font-bold">Step 2 — Deductions & Investments</h2>
      <p className="text-sm text-slate-500">Enter section-wise investments and deductions that apply to you.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-slate-700">
          80C investments (annual)
          <input ref={ref80C} type="text" inputMode="numeric" defaultValue={state.total80C ? String(state.total80C) : ''} onBlur={commit80C} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 bg-slate-50" />
        </label>

        <label className="text-sm text-slate-700">
          Health insurance (80D) — self + parents (annual)
          <input ref={refHealth} type="text" inputMode="numeric" defaultValue={(state.healthSelf + state.healthParents) ? String(state.healthSelf + state.healthParents) : ''} onBlur={commitHealth} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 bg-slate-50" />
        </label>

        <label className="text-sm text-slate-700">
          Savings interest (80TTA/80TTB)
          <input ref={refSavings} type="text" inputMode="numeric" defaultValue={state.savingsInterest ? String(state.savingsInterest) : ''} onBlur={commitSavings} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 bg-slate-50" />
        </label>

        <label className="text-sm text-slate-700">
          Home loan interest (Section 24, annual)
          <input ref={refHomeLoan} type="text" inputMode="numeric" defaultValue={state.homeLoanInterest ? String(state.homeLoanInterest) : ''} onBlur={commitHomeLoan} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 bg-slate-50" />
        </label>
      </div>

      <div className="mt-6 flex justify-between">
        <button onClick={() => { commit80C(); commitHealth(); commitSavings(); commitHomeLoan(); goBack(); }} className="rounded-2xl bg-slate-100 px-4 py-2">Back</button>
        <button onClick={() => { commit80C(); commitHealth(); commitSavings(); commitHomeLoan(); goNext(); }} className="rounded-2xl bg-blue-600 px-4 py-2 text-white">Next</button>
      </div>
    </div>
  );

  const Step3 = () => (
    <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-6 items-start">
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
        <h2 className="text-2xl font-bold">Step 3 — Review & Calculate</h2>
        <p className="text-sm text-slate-500">Review the inputs and calculated estimates below. You can go back to change values.</p>

        <div className="mt-6 space-y-3 text-sm text-slate-700">
          <div>Gross annual income: <strong>₹{state.grossAnnualIncome.toLocaleString('en-IN')}</strong></div>
          <div>Preferred regime: <strong>{state.preferredRegime}</strong></div>
          <div>80C investments: <strong>₹{state.total80C}</strong></div>
          <div>80D (self+parents): <strong>₹{state.healthSelf + state.healthParents}</strong></div>
          <div>Savings interest: <strong>₹{state.savingsInterest}</strong></div>
          <div>Home loan interest: <strong>₹{state.homeLoanInterest}</strong></div>
        </div>

        <div className="mt-6 flex justify-between">
          <button onClick={goBack} className="rounded-2xl bg-slate-100 px-4 py-2">Back</button>
          <button onClick={() => setCurrentStep(9)} className="rounded-2xl bg-emerald-600 px-4 py-2 text-white">Show Results</button>
        </div>
      </div>

      <div className="p-6">
        <LivePreviewPanel />
      </div>
    </div>
  );

  if (currentStep === 1) return <Step1 />;
  if (currentStep === 2) return <Step2 />;
  if (currentStep === 3) return <Step3 />;

  // Default: if somehow inside wizard but step not set, start at 1
  if (currentStep < 1) setCurrentStep(1);
  return null;
};

export default Wizard;
