import React, { createContext, useContext, useState, type ReactNode } from 'react';
import {
  type AgeCategory,
  type TaxResult,
  type TaxDeductionsInput,
  calculateNewRegimeTax,
  calculateOldRegimeTax
} from '../utils/taxEngine';



export interface TaxState {
  grossAnnualIncome: number; // Annual gross income used for calculations (optional)
  preferredRegime: 'old' | 'new' | 'either';
  ageCategory: AgeCategory;
  monthlyTakeHome: number;
  otherIncome: number;
  savingsInterest: number;
  fdInterest: number;
  basicSalary: number;
  hraReceived: number;
  pfDeduction: number;
  paysRent: boolean;
  monthlyRent: number;
  city: string;
  isMetro: boolean;
  has80C: boolean;
  total80C: number;
  hasHealthInsurance: boolean;
  healthSelf: number;
  healthParents: number;
  parentsSenior: boolean;
  hasHomeLoan: boolean;
  homeLoanInterest: number;
  hasNPS: boolean;
  npsAmount: number;
  hasEducationLoan: boolean;
  educationLoanInterest: number;
  hasProfessionalTax: boolean;
  professionalTaxAmount: number;
  charitableDonations: number;
}

export interface AuthState {
  token: string | null;
  user: { id: number; name: string; email: string; paid: boolean } | null;
  isLoggedIn: boolean;
  paymentStatus: { paid: boolean; reference: string | null };
}

export interface TaxContextType {
  state: TaxState;
  currentStep: number; // -10: Sandbox, 0: Landing, 1-8: Wizard, 9: Result
  updateState: (updates: Partial<TaxState>) => void;
  setCurrentStep: (step: number) => void;
  resetState: () => void;
  // Derived state
  newRegimeTax: TaxResult;
  oldRegimeTax: TaxResult;
  savings: number;
  recommendedRegime: 'old' | 'new';
  hasPaidAccess: boolean;
  paymentReference: string;
  verifyPaymentReference: (reference: string) => boolean;
  // Auth
  auth: AuthState;
  apiUrl: string;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  verifyPaymentBackend: (reference: string) => Promise<boolean>;
  fetchPaymentStatus: () => Promise<void>;
}

const initialTaxState: TaxState = {
  grossAnnualIncome: 0,
  preferredRegime: 'either',
  ageCategory: 'below60',
  monthlyTakeHome: 0,
  otherIncome: 0,
  savingsInterest: 0,
  fdInterest: 0,
  basicSalary: 0,
  hraReceived: 0,
  pfDeduction: 0,
  paysRent: false,
  monthlyRent: 0,
  city: '',
  isMetro: false,
  has80C: false,
  total80C: 0,
  hasHealthInsurance: false,
  healthSelf: 0,
  healthParents: 0,
  parentsSenior: false,
  hasHomeLoan: false,
  homeLoanInterest: 0,
  hasNPS: false,
  npsAmount: 0,
  hasEducationLoan: false,
  educationLoanInterest: 0,
  hasProfessionalTax: false,
  professionalTaxAmount: 0,
  charitableDonations: 0,
};

const TaxContext = createContext<TaxContextType | undefined>(undefined);

export const TaxProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<TaxState>(initialTaxState);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [hasPaidAccess, setHasPaidAccess] = useState<boolean>(false);
  const [paymentReference, setPaymentReference] = useState<string>('');
  const [auth, setAuth] = useState<AuthState>({
    token: typeof window !== 'undefined' ? localStorage.getItem('authToken') || null : null,
    user: typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('authUser') || 'null') : null,
    isLoggedIn: typeof window !== 'undefined' ? !!localStorage.getItem('authToken') : false,
    paymentStatus: { paid: false, reference: null },
  });

  const apiUrl = 'http://localhost:4000';

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch(`${apiUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('authUser', JSON.stringify(data.user));
      setAuth({
        token: data.token,
        user: data.user,
        isLoggedIn: true,
        paymentStatus: { paid: data.user.paid, reference: null },
      });
      return true;
    } catch (e) {
      console.error('Login error:', e);
      return false;
    }
  };

  const signup = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch(`${apiUrl}/api/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      return res.ok;
    } catch (e) {
      console.error('Signup error:', e);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    setAuth({ token: null, user: null, isLoggedIn: false, paymentStatus: { paid: false, reference: null } });
    setState(initialTaxState);
    setCurrentStep(0);
  };

  const verifyPaymentBackend = async (reference: string): Promise<boolean> => {
    if (!auth.token) return false;
    try {
      const res = await fetch(`${apiUrl}/api/payment/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.token}`,
        },
        body: JSON.stringify({ reference }),
      });
      if (!res.ok) return false;
      setAuth((prev) => ({ ...prev, paymentStatus: { paid: true, reference } }));
      setHasPaidAccess(true);
      setPaymentReference(reference);
      return true;
    } catch (e) {
      console.error('Payment verify error:', e);
      return false;
    }
  };

  const fetchPaymentStatus = async () => {
    if (!auth.token) return;
    try {
      const res = await fetch(`${apiUrl}/api/payment/status`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${auth.token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setAuth((prev) => ({ ...prev, paymentStatus: { paid: data.paid, reference: data.reference } }));
      setHasPaidAccess(data.paid);
    } catch (e) {
      console.error('Payment status error:', e);
    }
  };
  
  const updateState = (updates: Partial<TaxState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const verifyPaymentReference = (reference: string): boolean => {
    const cleaned = reference.replace(/\D/g, '');
    if (/^[0-9]{10}$/.test(cleaned)) {
      setHasPaidAccess(true);
      setPaymentReference(cleaned);
      return true;
    }
    return false;
  };

  const resetState = () => {
    setState(initialTaxState);
    setCurrentStep(0);
  };

  // Derived state: prefer explicit grossAnnualIncome when provided, otherwise compute from monthlyTakeHome + otherIncome
  const annualGross = state.grossAnnualIncome && state.grossAnnualIncome > 0
    ? state.grossAnnualIncome
    : (state.monthlyTakeHome * 12) + state.otherIncome;
  
  const deductionsInput: TaxDeductionsInput = {
    basicSalary: state.basicSalary,
    hraReceived: state.hraReceived,
    pfDeduction: state.pfDeduction,
    paysRent: state.paysRent,
    monthlyRent: state.monthlyRent,
    city: state.city,
    isMetro: state.isMetro,
    total80C: state.total80C,
    healthSelf: state.healthSelf,
    healthParents: state.healthParents,
    parentsSenior: state.parentsSenior,
    homeLoanInterest: state.homeLoanInterest,
    npsAmount: state.npsAmount,
    educationLoanInterest: state.educationLoanInterest,
    professionalTaxAmount: state.professionalTaxAmount,
    savingsInterest: state.savingsInterest,
    fdInterest: state.fdInterest,
    charitableDonations: state.charitableDonations,
  };

  const newRegimeTax = calculateNewRegimeTax(annualGross, state.ageCategory);
  const oldRegimeTax = calculateOldRegimeTax(annualGross, deductionsInput, state.ageCategory);

  const savings = Math.abs(newRegimeTax.totalTax - oldRegimeTax.totalTax);
  const recommendedRegime = newRegimeTax.totalTax <= oldRegimeTax.totalTax ? 'new' : 'old';

  return (
    <TaxContext.Provider
      value={{
        state,
        currentStep,
        updateState,
        setCurrentStep,
        resetState,
        newRegimeTax,
        oldRegimeTax,
        savings,
        recommendedRegime,
        hasPaidAccess,
        paymentReference,
        verifyPaymentReference,
        auth,
        apiUrl,
        login,
        signup,
        logout,
        verifyPaymentBackend,
        fetchPaymentStatus,
      }}
    >
      {children}
    </TaxContext.Provider>
  );
};

export const useTax = () => {
  const context = useContext(TaxContext);
  if (!context) {
    throw new Error('useTax must be used within a TaxProvider');
  }
  return context;
};
export type { AgeCategory, TaxResult };
export { initialTaxState };
