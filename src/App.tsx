import React, { Suspense, lazy, useEffect, useState } from 'react';
import { FilterProvider, useFilters } from './context/FilterContext';
import { Layout } from './components/Layout';
import OverviewView from './views/OverviewView';
import { assetUrl } from './utils/assetUrl';

const JudgesView = lazy(() => import('./views/JudgesView'));
const HighCourtsView = lazy(() => import('./views/HighCourtsView'));
const DoctrinesView = lazy(() => import('./views/DoctrinesView'));
const TimelineView = lazy(() => import('./views/TimelineView'));
const CasesView = lazy(() => import('./views/CasesView'));
const ScholarshipAuditView = lazy(() => import('./views/ScholarshipAuditView'));

const ViewFallback: React.FC = () => (
  <div
    className="editorial-card p-8 text-center text-sm"
    style={{ color: 'var(--ink-secondary)' }}
  >
    Loading empirical module…
  </div>
);

interface JudgesProfileMinimal {
  judges_2019_2026?: Array<{ judge_id: string }>;
}

const DashboardRouter: React.FC = () => {
  const { filters } = useFilters();
  const [judgeOptions, setJudgeOptions] = useState<string[] | undefined>(undefined);

  useEffect(() => {
    let active = true;
    fetch(assetUrl('data/judges_profile.json'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: JudgesProfileMinimal | null) => {
        if (!active || !data?.judges_2019_2026) return;
        const ids = data.judges_2019_2026
          .map((j) => j.judge_id)
          .filter(Boolean)
          .sort((a, b) => a.localeCompare(b));
        setJudgeOptions(ids);
      })
      .catch(() => {
        // Fallback default judge list in FilterBar
      });
    return () => {
      active = false;
    };
  }, []);

  const renderView = () => {
    switch (filters.view) {
      case 'overview':
        return <OverviewView />;
      case 'judges':
        return <JudgesView />;
      case 'high-courts':
        return <HighCourtsView />;
      case 'doctrines':
        return <DoctrinesView />;
      case 'timeline':
        return <TimelineView />;
      case 'cases':
        return <CasesView />;
      case 'scholarship':
        return <ScholarshipAuditView />;
      default:
        return <OverviewView />;
    }
  };

  return (
    <Layout judgeOptions={judgeOptions}>
      <Suspense fallback={<ViewFallback />}>{renderView()}</Suspense>
    </Layout>
  );
};

export const App: React.FC = () => {
  return (
    <FilterProvider>
      <DashboardRouter />
    </FilterProvider>
  );
};

export default App;
