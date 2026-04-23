import React, { createContext, useContext, useState, useEffect } from 'react';
import type { FireflyConfig } from '../types/config';

interface ConfigContextType {
  config: FireflyConfig | null;
  setConfig: (config: FireflyConfig) => void;
  clearConfig: () => void;
  isLoading: boolean;
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

export const ConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfigState] = useState<FireflyConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Intentar cargar desde localStorage primero
    const savedLocal = localStorage.getItem('firefly_config');
    if (savedLocal) {
      setConfigState(JSON.parse(savedLocal));
    } else {
      // Si no hay en local, buscar en session
      const savedSession = sessionStorage.getItem('firefly_config');
      if (savedSession) {
        setConfigState(JSON.parse(savedSession));
      }
    }
    setIsLoading(false);
  }, []);

  const setConfig = (newConfig: FireflyConfig) => {
    const storage = newConfig.persist ? localStorage : sessionStorage;
    storage.setItem('firefly_config', JSON.stringify(newConfig));
    setConfigState(newConfig);
  };

  const clearConfig = () => {
    localStorage.removeItem('firefly_config');
    sessionStorage.removeItem('firefly_config');
    setConfigState(null);
  };

  return (
    <ConfigContext.Provider value={{ config, setConfig, clearConfig, isLoading }}>
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (context === undefined) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
};
