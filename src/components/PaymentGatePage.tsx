import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, CreditCard, CheckCircle2, ExternalLink } from 'lucide-react';
import { useTax } from '../context/TaxContext';

const PAYMENT_LINK = 'https://superprofile.bio/vp/tax-calculator-app';

export const PaymentGatePage: React.FC = () => {
  const { setCurrentStep, auth, verifyPaymentBackend } = useTax();
  const [referenceInput, setReferenceInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleVerify = async () => {
    const normalized = referenceInput.trim();
    if (!/^\d{10}$/.test(normalized.replace(/\D/g, ''))) {
      setError('Enter any valid 10-digit payment reference for this test phase.');
      return;
    }
    setError('');
    setLoading(true);
    const ok = await verifyPaymentBackend(normalized);
    setLoading(false);
    if (ok) {
      setVerified(true);
      setTimeout(() => setCurrentStep(1), 1500);
    } else {
      setError('Verification failed. Please try again or use the payment link.');
    }
  };

  if (!auth.isLoggedIn) {
    return (
      <div className="p-8">
        <div className="max-w-xl mx-auto rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <h3 className="text-lg font-semibold text-slate-800">Login required</h3>
          <p className="text-sm text-slate-600 mt-2">Please login to proceed with payment verification.</p>
          <button onClick={() => setCurrentStep(-3)} className="mt-4 rounded-2xl bg-blue-600 px-4 py-2 text-white">Go to Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <button
          type="button"
          onClick={() => setCurrentStep(0)}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="mt-8 rounded-[2rem] border border-slate-200 bg-white shadow-premium p-10">
          <div className="mb-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-50 text-blue-700 shadow-inner">
              <CreditCard className="h-8 w-8" />
            </div>
            <h1 className="mt-6 text-3xl font-outfit font-extrabold text-slate-900">Unlock Tax Calculator</h1>
            <p className="mt-3 text-sm text-slate-500 max-w-xl mx-auto">
              Payment is required to access the full calculator. Choose a secure payment option or verify your test payment reference to continue.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <div className="flex items-center gap-3">
                <ExternalLink className="w-5 h-5 text-blue-600" />
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Pay Now</h2>
                  <p className="text-sm text-slate-500">Use the secure payment link to unlock the tax calculator.</p>
                </div>
              </div>
              <a
                href={PAYMENT_LINK}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Go to Payment
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Already paid?</h2>
                  <p className="text-sm text-slate-500">Enter any 10-digit reference for this testing phase and unlock the calculator immediately.</p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <label className="block text-sm font-medium text-slate-700">
                  Payment reference
                  <input
                    type="text"
                    inputMode="numeric"
                    value={referenceInput}
                    onChange={(e) => setReferenceInput(e.target.value)}
                    placeholder="10-digit number"
                    disabled={loading || verified}
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400 disabled:opacity-50"
                  />
                </label>
                {error ? (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                ) : null}
                {verified ? (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    Reference verified! Proceeding to calculator...
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={loading || verified}
                  className="w-full rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : verified ? 'Redirecting...' : 'Verify Payment Reference'}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-10 rounded-3xl bg-slate-100 p-5 text-sm text-slate-500">
            <p>
              This payment gate is part of the testing phase. The real calculator unlocks after a verified payment or valid test reference. The payment link opens in a new tab.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
