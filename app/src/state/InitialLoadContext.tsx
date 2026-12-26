import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

type InitialLoadContextValue = {
  initialReady: boolean;
  markInitialReady: () => void;
};

const InitialLoadContext = createContext<InitialLoadContextValue>({
  initialReady: false,
  markInitialReady: () => undefined,
});

export function InitialLoadProvider({ children }: { children: React.ReactNode }) {
  const [initialReady, setInitialReady] = useState(false);
  const markInitialReady = useCallback(() => {
    setInitialReady(true);
  }, []);

  useEffect(() => {
    const safetyTimer = setTimeout(() => {
      setInitialReady(true);
    }, 8000);
    return () => clearTimeout(safetyTimer);
  }, []);

  return (
    <InitialLoadContext.Provider value={{ initialReady, markInitialReady }}>
      {children}
    </InitialLoadContext.Provider>
  );
}

export function useInitialLoad() {
  return useContext(InitialLoadContext);
}
