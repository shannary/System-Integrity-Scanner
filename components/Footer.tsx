import React from 'react';
import { useTranslation } from '../hooks/useTranslation';

const Footer: React.FC = () => {
    const { t, language, setLanguage } = useTranslation();

    const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setLanguage(e.target.value);
    };

    return (
        <footer className="text-center text-slate-500 mt-8 text-xs w-full max-w-4xl mx-auto flex justify-between items-center">
            <p>&copy; {new Date().getFullYear()} {t('footerCopyright')}</p>
            <div className="flex items-center space-x-2">
                <label htmlFor="language-select" className="text-xs text-slate-400">{t('languageLabel')}:</label>
                <select 
                    id="language-select"
                    value={language} 
                    onChange={handleLanguageChange}
                    className="bg-slate-800 border border-slate-600 text-white text-xs rounded-md p-1 focus:ring-cyan-500 focus:border-cyan-500"
                >
                    <option value="en">English</option>
                    <option value="id">Indonesia</option>
                    <option value="zh">中文</option>
                    <option value="ru">Русский</option>
                    <option value="ja">日本語</option>
                </select>
            </div>
        </footer>
    );
}

export default Footer;