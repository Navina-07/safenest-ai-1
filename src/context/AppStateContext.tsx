'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, Language } from '@/utils/translation';
import { 
  FinancialProfile, 
  RiskAnalysisResult, 
  parseLoanDocument, 
  calculateRiskScore,
  generateRecommendations,
  Recommendation
} from '@/utils/analyzerEngine';

interface AppStateContextType {
  profile: FinancialProfile;
  activeLanguage: Language;
  setLanguage: (lang: Language) => void;
  updateProfile: (newProfile: Partial<FinancialProfile>) => void;
  activeAnalysis: RiskAnalysisResult | null;
  recommendations: Recommendation[];
  analyzeLoanText: (text: string, title?: string) => Promise<RiskAnalysisResult>;
  clearAnalysis: () => void;
  t: (path: string) => string;
  loading: boolean;
}

const defaultProfile: FinancialProfile = {
  monthlyIncome: 75000,
  expenses: 25000,
  existingEmis: 15000,
  savings: 200000,
  dependents: 2,
};

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<FinancialProfile>(defaultProfile);
  const [activeLanguage, setLanguageState] = useState<Language>('en');
  const [activeAnalysis, setActiveAnalysis] = useState<RiskAnalysisResult | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // Load language and profile from localStorage on client render
  useEffect(() => {
    const savedLang = localStorage.getItem('finguard_lang') as Language;
    if (savedLang) setLanguageState(savedLang);

    const savedProfile = localStorage.getItem('finguard_profile');
    if (savedProfile) {
      try {
        setProfile(JSON.parse(savedProfile));
      } catch (e) {
        console.error('Error loading saved profile', e);
      }
    }

    const savedAnalysis = localStorage.getItem('finguard_analysis');
    if (savedAnalysis) {
      try {
        const parsedAnalysis = JSON.parse(savedAnalysis);
        setActiveAnalysis(parsedAnalysis);
      } catch (e) {
        console.error('Error loading saved analysis', e);
      }
    }
  }, []);

  // Update recommendations whenever analysis or profile changes
  useEffect(() => {
    if (activeAnalysis) {
      const recs = generateRecommendations(activeAnalysis, profile);
      setRecommendations(recs);
    } else {
      setRecommendations([]);
    }
  }, [activeAnalysis, profile]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('finguard_lang', lang);
  };

  const updateProfile = (newProfile: Partial<FinancialProfile>) => {
    setProfile((prev) => {
      const updated = { ...prev, ...newProfile };
      localStorage.setItem('finguard_profile', JSON.stringify(updated));
      
      // If we have an active analysis, recalculate the risk score (DTI will change)
      if (activeAnalysis) {
        const recalculated = calculateRiskScore(activeAnalysis.extractedData, updated);
        setActiveAnalysis(recalculated);
        localStorage.setItem('finguard_analysis', JSON.stringify(recalculated));
      }
      
      return updated;
    });
  };

  const analyzeLoanText = async (text: string, title: string = 'Loan Document') => {
    setLoading(true);
    // Simulate parsing/network delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    try {
      const extracted = parseLoanDocument(text);
      const analysis = calculateRiskScore(extracted, profile);
      
      setActiveAnalysis(analysis);
      localStorage.setItem('finguard_analysis', JSON.stringify(analysis));
      setLoading(false);
      return analysis;
    } catch (error) {
      setLoading(false);
      console.error('Error during document analysis', error);
      throw error;
    }
  };

  const clearAnalysis = () => {
    setActiveAnalysis(null);
    localStorage.removeItem('finguard_analysis');
  };

  // Safe nested translation lookup
  const t = (path: string): string => {
    const keys = path.split('.');
    let current: any = translations[activeLanguage] || translations['en'];
    
    for (const key of keys) {
      if (current && current[key] !== undefined) {
        current = current[key];
      } else {
        // Fallback to English translation
        let fallback: any = translations['en'];
        for (const fKey of keys) {
          if (fallback && fallback[fKey] !== undefined) {
            fallback = fallback[fKey];
          } else {
            return path; // Return the path if not found in English either
          }
        }
        return fallback;
      }
    }
    return typeof current === 'string' ? current : path;
  };

  return (
    <AppStateContext.Provider
      value={{
        profile,
        activeLanguage,
        setLanguage,
        updateProfile,
        activeAnalysis,
        recommendations,
        analyzeLoanText,
        clearAnalysis,
        t,
        loading,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}
export type { Language };
