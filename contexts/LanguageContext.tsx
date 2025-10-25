import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';

type Translations = Record<string, string>;

interface LanguageContextType {
  language: string;
  setLanguage: (language: string) => void;
  t: (key: string, options?: Record<string, string | number>) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<string>('en');
  const [translations, setTranslations] = useState<Translations>({});

  useEffect(() => {
    const fetchTranslations = async () => {
      try {
        // Always fetch English as a fallback
        const enResponse = await fetch('/locales/en.json');
        if (!enResponse.ok) throw new Error('Failed to load English translations');
        const enData = await enResponse.json();

        if (language === 'en') {
          setTranslations(enData);
        } else {
          const langResponse = await fetch(`/locales/${language}.json`);
          if (!langResponse.ok) {
            // If the language file doesn't exist, fall back to English
            setTranslations(enData);
            console.warn(`Translation file for '${language}' not found. Falling back to English.`);
            return;
          }
          const langData = await langResponse.json();
          // Merge with English so that missing keys in other languages fall back to English
          setTranslations({ ...enData, ...langData });
        }
      } catch (error) {
        console.error('Failed to load translations:', error);
        // Attempt to set English translations as a last resort on error
        if (Object.keys(translations).length === 0) {
            fetch('/locales/en.json').then(res => res.json()).then(setTranslations).catch(err => console.error("Fallback fetch failed:", err));
        }
      }
    };

    fetchTranslations();
  }, [language]);

  const t = useCallback((key: string, options?: Record<string, string | number>): string => {
    let translation = translations[key] || key;
    if (options) {
      Object.keys(options).forEach(optionKey => {
        translation = translation.replace(`{${optionKey}}`, String(options[optionKey]));
      });
    }
    return translation;
  }, [translations]);

  // Render children only when essential translations are loaded
  if (Object.keys(translations).length === 0) {
    return null; // Or a loading spinner
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};