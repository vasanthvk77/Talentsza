import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

const LoadingContext = createContext();

// Show the animation at least this long so it doesn't flicker on instant loads
const MIN_LOADING_MS = 400;

export const LoadingProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);

  const startedAt = useRef(0);
  const hideTimer = useRef(null);

  const startLoading = useCallback(() => {
    clearTimeout(hideTimer.current);
    startedAt.current = performance.now();
    setIsLoading(true);
  }, []);

  const stopLoading = useCallback(() => {
    const remaining = MIN_LOADING_MS - (performance.now() - startedAt.current);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setIsLoading(false), Math.max(0, remaining));
  }, []);

  return (
    <LoadingContext.Provider value={{ isLoading, startLoading, stopLoading }}>
      {children}
    </LoadingContext.Provider>
  );
};

export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
};
