import React from 'react';
import { ClipboardIcon } from './icons/ClipboardIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { WarningIcon } from './icons/WarningIcon';
import { useTranslation } from '../hooks/useTranslation';

interface StepProps {
  stepNumber: number;
  totalSteps: number;
  title: string;
  instructions: string;
  command: string;
  value: string;
  onChange: (value: string) => void;
  onNext: () => void;
}

const Step: React.FC<StepProps> = ({ stepNumber, totalSteps, title, instructions, command, value, onChange, onNext }) => {
  const { t } = useTranslation();
  
  const copyCommand = () => {
    navigator.clipboard.writeText(command);
    alert(t('copyCommandAlert'));
  };
  
  const isLastStep = stepNumber === totalSteps;
  const nextButtonText = isLastStep ? t('finishAndContinueButton') : t('nextStepButton');

  return (
    <div className="bg-slate-800/50 rounded-lg p-6 shadow-lg border border-slate-700 animate-fade-in">
      <div className="mb-4">
        <p className="text-sm font-semibold text-cyan-400">{t('stepIndicator', {current: stepNumber, total: totalSteps})}</p>
        <h2 className="text-2xl font-bold text-white mt-1">{title}</h2>
      </div>
      <p className="text-slate-300 mb-4 whitespace-pre-line">{instructions}</p>
      
      <div className="bg-slate-900 rounded-md p-4 mb-4 flex items-center justify-between border border-slate-600">
        <code className="text-green-300 font-mono text-sm md:text-base break-all">{command}</code>
        <button onClick={copyCommand} className="ml-4 text-slate-400 hover:text-white transition-colors p-2 rounded-md bg-slate-700 hover:bg-slate-600">
          <ClipboardIcon className="w-5 h-5" />
          <span className="sr-only">{t('copyCommandButton')}</span>
        </button>
      </div>

      <div className="mb-4">
        <label htmlFor={`step-input-${stepNumber}`} className="block text-sm font-medium text-slate-300 mb-2">{t('pasteOutputLabel')}</label>
        <textarea
          id={`step-input-${stepNumber}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t('pasteOutputPlaceholder')}
          className="w-full h-48 p-3 bg-slate-900 border border-slate-600 rounded-md text-slate-200 font-mono text-xs focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
        />
      </div>

      {!isLastStep && (
        <div className="my-4 p-3 bg-yellow-900/20 border border-yellow-600 rounded-md text-yellow-300 flex items-center space-x-3">
          <WarningIcon className="w-6 h-6 flex-shrink-0" />
          <p className="text-sm">
            <strong className="font-bold">{t('importantLabel')}:</strong> {t('clearScreenPrompt')}
          </p>
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={onNext}
          className="inline-flex items-center bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-300"
        >
          {nextButtonText} <ChevronRightIcon className="w-5 h-5 ml-2" />
        </button>
      </div>
    </div>
  );
};

export default Step;