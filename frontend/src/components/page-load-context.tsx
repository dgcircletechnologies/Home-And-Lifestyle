'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { BrandedLoader } from './branded-loader';

type PageLoadContextValue = {
  activeLoaders: number;
  isPageLoading: boolean;
  registerLoader: (id: string) => void;
  unregisterLoader: (id: string) => void;
};

const PageLoadContext = createContext<PageLoadContextValue>({
  activeLoaders: 0,
  isPageLoading: false,
  registerLoader: () => undefined,
  unregisterLoader: () => undefined,
});

export function PageLoadProvider({ children }: { children: ReactNode }) {
  const activeIdsRef = useRef<Set<string>>(new Set());
  const [activeLoaders, setActiveLoaders] = useState(0);

  const registerLoader = useCallback((id: string) => {
    if (activeIdsRef.current.has(id)) return;
    activeIdsRef.current.add(id);
    setActiveLoaders(activeIdsRef.current.size);
  }, []);

  const unregisterLoader = useCallback((id: string) => {
    if (!activeIdsRef.current.has(id)) return;
    activeIdsRef.current.delete(id);
    setActiveLoaders(activeIdsRef.current.size);
  }, []);

  return (
    <PageLoadContext.Provider
      value={{
        activeLoaders,
        isPageLoading: activeLoaders > 0,
        registerLoader,
        unregisterLoader,
      }}
    >
      {children}
    </PageLoadContext.Provider>
  );
}

export function usePageLoad() {
  return useContext(PageLoadContext);
}

/**
 * Registers a page-level loading state with the global full-screen loader
 * coordinator so InitialSplashLoader / NavigationLoader remain visible until
 * primary page content is ready.
 */
export function useReportPageLoading(isLoading: boolean) {
  const id = useId();
  const { registerLoader, unregisterLoader } = usePageLoad();

  useEffect(() => {
    if (isLoading) {
      registerLoader(id);
      return () => unregisterLoader(id);
    }
    unregisterLoader(id);
    return undefined;
  }, [id, isLoading, registerLoader, unregisterLoader]);
}

/**
 * Keep route Suspense loading inside the page so shared navigation remains usable.
 */
export function FullScreenSuspenseFallback() {
  useReportPageLoading(true);
  return <div className="flex min-h-[50dvh] items-center justify-center"><BrandedLoader /></div>;
}
