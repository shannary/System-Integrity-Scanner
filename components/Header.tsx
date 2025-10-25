import React from 'react';
import { ShieldIcon } from './icons/ShieldIcon';
import { useTranslation } from '../hooks/useTranslation';

const Header: React.FC = () => {
  const { t } = useTranslation();
  return (
    <header className="text-center">
      <div className="flex items-center justify-center space-x-4">
        <ShieldIcon className="w-12 h-12 text-cyan-400"/>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-teal-200">
          {t('headerTitle')}
        </h1>
      </div>
      <p className="mt-2 text-lg text-slate-400">
        {t('headerSubtitle')}
      </p>
    </header>
  );
};

export default Header;