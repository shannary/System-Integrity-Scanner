import React, { useState, useCallback } from 'react';
import { getDiagnosticSteps } from './constants';
import { analyzeSystemData } from './services/geminiService';
import Header from './components/Header';
import Step from './components/Step';
import AnalysisResult from './components/AnalysisResult';
import Spinner from './components/Spinner';
import Footer from './components/Footer';
import type { AnalysisReport, DiagnosticStep } from './types';
import { useTranslation } from './hooks/useTranslation';


const App: React.FC = () => {
  const { t, language } = useTranslation();
  const DIAGNOSTIC_STEPS = getDiagnosticSteps(t);

  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<string[]>(new Array(DIAGNOSTIC_STEPS.length).fill(''));
  const [isLoading, setIsLoading] = useState(false);
  const [analysisReport, setAnalysisReport] = useState<AnalysisReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDataChange = (stepIndex: number, value: string) => {
    const newData = [...data];
    newData[stepIndex] = value;
    setData(newData);
  };

  const handleNextStep = () => {
    if (currentStep <= DIAGNOSTIC_STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };
  
  const handleAnalyze = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setAnalysisReport(null);
    try {
      const report = await analyzeSystemData(data, language);
      setAnalysisReport(report);
      setCurrentStep(DIAGNOSTIC_STEPS.length + 1);
    } catch (err) {
      setError(t('errorMessage'));
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [data, language, t, DIAGNOSTIC_STEPS.length]);

  const handleReset = () => {
    setCurrentStep(0);
    setData(new Array(DIAGNOSTIC_STEPS.length).fill(''));
    setAnalysisReport(null);
    setError(null);
    setIsLoading(false);
  };
  
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="text-center p-8">
          <Spinner />
          <h2 className="text-xl font-semibold mt-4 text-cyan-300">{t('loadingTitle')}</h2>
          <p className="text-slate-400 mt-2">{t('loadingDescription')}</p>
        </div>
      );
    }

    if (error) {
       return (
        <div className="text-center p-8 bg-red-900/20 border border-red-500 rounded-lg">
          <h2 className="text-xl font-semibold text-red-400">{t('errorTitle')}</h2>
          <p className="text-slate-300 mt-2">{error}</p>
          <button
            onClick={handleReset}
            className="mt-6 bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-300"
          >
            {t('restartButton')}
          </button>
        </div>
      );
    }

    if (analysisReport) {
      return <AnalysisResult report={analysisReport} onReset={handleReset} />;
    }

    if (currentStep === 0) {
      return (
        <div className="text-center p-8 bg-slate-800/50 rounded-lg">
          <h2 className="text-2xl font-bold text-cyan-300 mb-4">{t('welcomeTitle')}</h2>
          <p className="text-slate-300 mb-4">
            {t('welcomeDescription')}
          </p>
          <p className="text-sm text-yellow-400 bg-yellow-900/20 border border-yellow-600 rounded-md p-3 mb-6">
            <strong>{t('welcomeDisclaimer').split(':')[0]}:</strong> {t('welcomeDisclaimer').split(':')[1]}
          </p>
          <button
            onClick={handleNextStep}
            className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-8 rounded-lg text-lg transition-transform duration-200 hover:scale-105"
          >
            {t('startScanButton')}
          </button>
        </div>
      );
    }
    
    const stepIndex = currentStep - 1;
    if (stepIndex < DIAGNOSTIC_STEPS.length) {
      const step: DiagnosticStep = DIAGNOSTIC_STEPS[stepIndex];
      return (
        <Step
          stepNumber={currentStep}
          totalSteps={DIAGNOSTIC_STEPS.length}
          title={step.title}
          instructions={step.instructions}
          command={step.command}
          value={data[stepIndex]}
          onChange={(value) => handleDataChange(stepIndex, value)}
          onNext={handleNextStep}
        />
      );
    }

    return (
      <div className="text-center p-8 bg-slate-800/50 rounded-lg">
        <h2 className="text-2xl font-bold text-cyan-300 mb-4">{t('readyTitle')}</h2>
        <p className="text-slate-300 mb-6">{t('readyDescription')}</p>
        <button
          onClick={handleAnalyze}
          className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-8 rounded-lg text-lg transition-transform duration-200 hover:scale-105"
        >
          {t('analyzeButton')}
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 font-sans p-4 md:p-8 flex flex-col items-center">
      <Header />
      <main className="w-full max-w-4xl mx-auto mt-8">
        {renderContent()}
      </main>
      <Footer />
    </div>
  );
};

export default App;