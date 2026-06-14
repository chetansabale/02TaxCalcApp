import React from 'react';
import { TaxProvider, useTax } from './context/TaxContext';
import { Layout } from './components/Layout';
import { LandingPage } from './components/LandingPage';
import { SignUpPage } from './components/SignUpPage';
import { LoginPage } from './components/LoginPage';
import { PaymentGatePage } from './components/PaymentGatePage';
import Wizard from './components/Wizard';

const AppContent: React.FC = () => {
  const { currentStep, setCurrentStep } = useTax();

  return (
    <Layout>
      {currentStep === -1 ? (
        <SignUpPage />
      ) : currentStep === -3 ? (
        <LoginPage />
      ) : currentStep === -2 ? (
        <PaymentGatePage />
      ) : currentStep === 0 ? (
        <LandingPage />
      ) : currentStep >= 1 && currentStep <= 8 ? (
        <Wizard />
      ) : (
        <div className="flex-grow flex items-center justify-center py-20 px-4">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 shadow-premium text-center space-y-6">
            <h2 className="text-2xl font-outfit font-bold text-slate-800">Results</h2>
            <div className="mt-4 w-full">
              <Wizard />
            </div>
            <button onClick={() => setCurrentStep(0)} className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-all-custom font-outfit">← Back to Landing Page</button>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default function App() {
  return (
    <TaxProvider>
      <AppContent />
    </TaxProvider>
  );
}
