import React, { useState } from 'react';
import { UserCircle2, Mail, Lock, ArrowLeft } from 'lucide-react';
import { useTax } from '../context/TaxContext';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SignUpPage: React.FC = () => {
  const { setCurrentStep, signup } = useTax();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validateForm = () => {
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      return 'Please complete all fields.';
    }
    if (!emailRegex.test(email)) {
      return 'Enter a valid email address.';
    }
    if (password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    if (password !== confirmPassword) {
      return 'Passwords do not match.';
    }
    return '';
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      setSuccess(false);
      return;
    }

    setError('');
    setLoading(true);
    const ok = await signup(name, email, password);
    setLoading(false);

    if (ok) {
      setSuccess(true);
      setTimeout(() => {
        setCurrentStep(-3);
      }, 1500);
    } else {
      setError('Signup failed. Email might already exist.');
    }
  };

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
              <UserCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-6 text-3xl font-outfit font-extrabold text-slate-900">Create your account</h1>
            <p className="mt-3 text-sm text-slate-500 max-w-xl mx-auto">
              Sign up to save your tax profile, compare regimes, and return anytime to update your calculations.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 max-w-md mx-auto">
            <label className="block text-sm font-medium text-slate-700">
              Name
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400"
                placeholder="Your full name"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Email
              <div className="mt-2 relative">
                <Mail className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-11 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400"
                  placeholder="you@example.com"
                />
              </div>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Password
              <div className="mt-2 relative">
                <Lock className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-11 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400"
                  placeholder="At least 8 characters"
                />
              </div>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Confirm Password
              <div className="mt-2 relative">
                <Lock className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-11 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400"
                  placeholder="Re-enter password"
                />
              </div>
            </label>

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                Account created successfully! Redirecting to login...
              </div>
            )}

            <button
              type="submit"
              disabled={loading || success}
              className="w-full rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Creating account...' : success ? 'Redirecting...' : 'Sign Up'}
            </button>

            <div className="text-center text-sm text-slate-600">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setCurrentStep(-3)}
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
