import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  FilterState,
  PdfDrawerRequest,
  ThemeMode,
  VIEW_TABS,
  ViewId,
} from '../types/dashboard';

const VALID_VIEWS = new Set<ViewId>(VIEW_TABS.map((t) => t.id));

const DEFAULT_FILTERS: FilterState = {
  view: 'overview',
  court: '',
  era: '',
  judge: '',
  domain: '',
  study: '',
};

function readFiltersFromUrl(): FilterState {
  if (typeof window === 'undefined') return DEFAULT_FILTERS;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('view') || 'overview';
  const normalized = raw === 'high_courts' ? 'high-courts' : raw;
  const rawView = normalized as ViewId;
  return {
    view: VALID_VIEWS.has(rawView) ? rawView : 'overview',
    court: params.get('court') || '',
    era: params.get('era') || '',
    judge: params.get('judge') || '',
    domain: params.get('domain') || '',
    study: params.get('study') || '',
  };
}

function writeFiltersToUrl(filters: FilterState, replace = false): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams();
  if (filters.view && filters.view !== 'overview') params.set('view', filters.view);
  if (filters.court) params.set('court', filters.court);
  if (filters.era) params.set('era', filters.era);
  if (filters.judge) params.set('judge', filters.judge);
  if (filters.domain) params.set('domain', filters.domain);
  if (filters.study) params.set('study', filters.study);

  const query = params.toString();
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
  if (replace) {
    window.history.replaceState(null, '', nextUrl);
  } else {
    window.history.pushState(null, '', nextUrl);
  }
}

function getSystemTheme(): ThemeMode {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredColorScheme(): ThemeMode | null {
  try {
    const val = window.localStorage.getItem('color-scheme');
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applyMetaColorScheme(stored: ThemeMode | null): void {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = stored ?? 'light dark';
  }
}

export interface FilterContextValue {
  filters: FilterState;
  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  setFilters: (patch: Partial<FilterState>) => void;
  navigateToView: (view: ViewId, preset?: Partial<Omit<FilterState, 'view'>>) => void;
  resetFilters: () => void;
  activeFilterCount: number;
  /* Theme state synced with <meta name="color-scheme"> */
  theme: ThemeMode;
  isSystemTheme: boolean;
  toggleTheme: () => void;
  /* Global PDF / Replication drawer */
  pdfDrawer: PdfDrawerRequest | null;
  openPdfDrawer: (req: PdfDrawerRequest) => void;
  closePdfDrawer: () => void;
  /* Optional live match counts reported by views */
  matchSummary: { studies?: number; cases?: number } | null;
  setMatchSummary: (summary: { studies?: number; cases?: number } | null) => void;
}

const FilterContext = createContext<FilterContextValue | null>(null);

export const FilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [filters, setFiltersState] = useState<FilterState>(() => readFiltersFromUrl());
  const [storedScheme, setStoredScheme] = useState<ThemeMode | null>(() => getStoredColorScheme());
  const [systemTheme, setSystemTheme] = useState<ThemeMode>(() => getSystemTheme());
  const [pdfDrawer, setPdfDrawer] = useState<PdfDrawerRequest | null>(null);
  const [matchSummary, setMatchSummary] = useState<{ studies?: number; cases?: number } | null>(
    null,
  );

  // Resolved active theme for JS consumers (e.g. EChartBox)
  const theme: ThemeMode = storedScheme ?? systemTheme;

  // Keep <meta name="color-scheme"> synced
  useEffect(() => {
    applyMetaColorScheme(storedScheme);
  }, [storedScheme]);

  // Listen to OS color-scheme changes (never delete stored override per Modern Web Guidance)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Cross-tab localStorage sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'color-scheme') {
        const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
        setStoredScheme(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Browser back/forward URL sync
  useEffect(() => {
    const onPopState = () => {
      setFiltersState(readFiltersFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Two-state toggle following Modern Web Guidance:
  // target = opposite of currently rendered scheme; if target matches system, clear storage.
  const toggleTheme = useCallback(() => {
    const currentRendered = storedScheme ?? systemTheme;
    const target: ThemeMode = currentRendered === 'dark' ? 'light' : 'dark';
    if (target === systemTheme) {
      setStoredScheme(null);
      try {
        window.localStorage.removeItem('color-scheme');
      } catch {
        // ignore storage errors
      }
    } else {
      setStoredScheme(target);
      try {
        window.localStorage.setItem('color-scheme', target);
      } catch {
        // ignore storage errors
      }
    }
  }, [storedScheme, systemTheme]);

  const setFilter = useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setFiltersState((prev) => {
        const next = { ...prev, [key]: value };
        writeFiltersToUrl(next);
        return next;
      });
    },
    [],
  );

  const setFilters = useCallback((patch: Partial<FilterState>) => {
    setFiltersState((prev) => {
      const next = { ...prev, ...patch };
      writeFiltersToUrl(next);
      return next;
    });
  }, []);

  const navigateToView = useCallback(
    (view: ViewId, preset?: Partial<Omit<FilterState, 'view'>>) => {
      setFiltersState((prev) => {
        const next: FilterState = preset
          ? {
              view,
              court: preset.court ?? '',
              era: preset.era ?? '',
              judge: preset.judge ?? '',
              domain: preset.domain ?? '',
              study: preset.study ?? '',
            }
          : { ...prev, view };
        writeFiltersToUrl(next);
        return next;
      });
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [],
  );

  const resetFilters = useCallback(() => {
    setFiltersState((prev) => {
      const next: FilterState = { ...DEFAULT_FILTERS, view: prev.view };
      writeFiltersToUrl(next);
      return next;
    });
  }, []);

  const openPdfDrawer = useCallback((req: PdfDrawerRequest) => {
    setPdfDrawer(req);
  }, []);

  const closePdfDrawer = useCallback(() => {
    setPdfDrawer(null);
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.court) count++;
    if (filters.era) count++;
    if (filters.judge) count++;
    if (filters.domain) count++;
    if (filters.study) count++;
    return count;
  }, [filters.court, filters.era, filters.judge, filters.domain, filters.study]);

  const value = useMemo<FilterContextValue>(
    () => ({
      filters,
      setFilter,
      setFilters,
      navigateToView,
      resetFilters,
      activeFilterCount,
      theme,
      isSystemTheme: storedScheme === null,
      toggleTheme,
      pdfDrawer,
      openPdfDrawer,
      closePdfDrawer,
      matchSummary,
      setMatchSummary,
    }),
    [
      filters,
      setFilter,
      setFilters,
      navigateToView,
      resetFilters,
      activeFilterCount,
      theme,
      storedScheme,
      toggleTheme,
      pdfDrawer,
      openPdfDrawer,
      closePdfDrawer,
      matchSummary,
    ],
  );

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
};

export function useFilters(): FilterContextValue {
  const ctx = useContext(FilterContext);
  if (!ctx) {
    throw new Error('useFilters must be used inside a FilterProvider');
  }
  return ctx;
}
