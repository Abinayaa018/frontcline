import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  const { user } = useAuth();
  const [selectedLanguage, setSelectedLanguage] = useState(user?.language || null);
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(false);

  const selectLanguage = (language) => {
    setSelectedLanguage(language);
    localStorage.setItem('selectedLanguage', JSON.stringify(language));
  };

  const value = {
    selectedLanguage,
    languages,
    loading,
    selectLanguage,
    setLanguages,
    setLoading,
  };

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
};
