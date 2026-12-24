import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  FileText,
  Layers,
  Globe,
  Cpu,
  Scale,
  BookMarked,
  Compass,
  ShieldCheck,
} from 'lucide-react';
import { useFilters } from '../context/FilterContext';
import { assetUrl } from '../utils/assetUrl';
import {
  AiSlopData,
  CorpusInventoryData,
  CrossCheckVerdictsData,
  EmpiricalFootnotesData,
  LlmJudgeV2Data,
  TopicsDoctrinalData,
  WesternGazeData,
} from '../components/scholarship/types';
import { CorpusInventoryPanel } from '../components/scholarship/CorpusInventoryPanel';
import { WesternGazePanel } from '../components/scholarship/WesternGazePanel';
import { AiSlopPanel } from '../components/scholarship/AiSlopPanel';
import { LlmJudgePanel } from '../components/scholarship/LlmJudgePanel';
import { EmpiricalFootnotesPanel } from '../components/scholarship/EmpiricalFootnotesPanel';
import { TopicsDoctrinalPanel } from '../components/scholarship/TopicsDoctrinalPanel';
import { VerdictsPanel } from '../components/scholarship/VerdictsPanel';

type SubTabId =
  | 'inventory'
  | 'western_gaze'
  | 'ai_slop'
  | 'llm_judge'
  | 'empirical'
  | 'topics'
  | 'verdicts';

interface SubTabDef {
  id: SubTabId;
  label: string;
  shortLabel: string;
  file: string;
  icon: React.ReactNode;
}

const SUB_TABS: SubTabDef[] = [
  {
    id: 'inventory',
    label: '1. Corpus Inventory',
    shortLabel: 'Corpus',
    file: 'data/ext_scholarship_audit/corpus_inventory.json',
    icon: <Layers className="w-3.5 h-3.5" />,
  },
  {
    id: 'western_gaze',
    label: '2. Western Gaze',
    shortLabel: 'Western Gaze',
    file: 'data/ext_scholarship_audit/western_gaze.json',
    icon: <Globe className="w-3.5 h-3.5" />,
  },
  {
    id: 'ai_slop',
    label: '3. Post-ChatGPT DiD',
    shortLabel: 'AI Slop DiD',
    file: 'data/ext_scholarship_audit/ai_slop_timeseries.json',
    icon: <Cpu className="w-3.5 h-3.5" />,
  },
  {
    id: 'llm_judge',
    label: '4. 2-Model LLM Judge',
    shortLabel: 'LLM Judge',
    file: 'data/ext_scholarship_audit/llm_judge_v2.json',
    icon: <Scale className="w-3.5 h-3.5" />,
  },
  {
    id: 'empirical',
    label: '5. Empirical & Footnotes',
    shortLabel: 'Footnotes',
    file: 'data/ext_scholarship_audit/empirical_mirror_footnotes.json',
    icon: <BookMarked className="w-3.5 h-3.5" />,
  },
  {
    id: 'topics',
    label: '6. Topics & Doctrinal',
    shortLabel: 'Topics',
    file: 'data/ext_scholarship_audit/topics_doctrinal.json',
    icon: <Compass className="w-3.5 h-3.5" />,
  },
  {
    id: 'verdicts',
    label: '7. Audit Verdicts',
    shortLabel: 'Verdicts',
    file: 'data/ext_scholarship_audit/cross_check_verdicts.json',
    icon: <ShieldCheck className="w-3.5 h-3.5" />,
  },
];

interface DataCache {
  inventory?: CorpusInventoryData;
  western_gaze?: WesternGazeData;
  ai_slop?: AiSlopData;
  llm_judge?: LlmJudgeV2Data;
  empirical?: EmpiricalFootnotesData;
  topics?: TopicsDoctrinalData;
  verdicts?: CrossCheckVerdictsData;
}

export const ScholarshipAuditView: React.FC = () => {
  const { openPdfDrawer, setMatchSummary } = useFilters();
  const [activeTab, setActiveTab] = useState<SubTabId>('inventory');
  const [cache, setCache] = useState<DataCache>({});
  const [loadingTab, setLoadingTab] = useState<SubTabId | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setMatchSummary({ studies: 1, cases: 159092 });
    return () => setMatchSummary(null);
  }, [setMatchSummary]);

  // Lazy-load the JSON payload for the currently active sub-tab
  useEffect(() => {
    if (cache[activeTab]) return;
    const def = SUB_TABS.find((t) => t.id === activeTab);
    if (!def) return;

    let cancelled = false;
    setLoadingTab(activeTab);
    setErrorMsg(null);

    fetch(assetUrl(def.file))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading ${def.file}`);
        return res.json();
      })
      .then((payload) => {
        if (cancelled) return;
        setCache((prev) => ({ ...prev, [activeTab]: payload }));
        setLoadingTab(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setErrorMsg(err instanceof Error ? err.message : 'Failed to load data');
        setLoadingTab(null);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, cache]);

  return (
    <div className="space-y-6">
      {/* Module Header with PDF & CSV Download Actions */}
      <header className="editorial-card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider font-semibold">
              <span className="px-2 py-0.5 rounded bg-[var(--accent-oxford-soft)] text-[var(--accent-oxford)]">
                External Module · ext_scholarship_audit
              </span>
              <span className="text-[var(--ink-muted)]">
                159,092 Documents · 162 Repositories · 14 Tiers · 91,152 Footnotes
              </span>
            </div>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)]">
              Indian Legal Scholarship Audit
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              Computational audit of Indian legal journals, student blogs, think tanks, and explainer portals benchmarked against US flagship law reviews and US/UK comparative blogs. All 7 pre-aggregated JSON payloads (467.8 KB total) are lazy-loaded per tab with zero runtime database calls.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                openPdfDrawer({
                  title: 'Indian Legal Scholarship Audit (Full Manuscript)',
                  subtitle: 'Computational audit of 159,092 documents across 162 repositories & 14 tiers',
                  pdfUrl: assetUrl('downloads/ext_scholarship_audit_main.pdf'),
                  csvUrl: assetUrl('downloads/ext_scholarship_audit_corpus_inventory_tiers.csv'),
                  studyId: 'ext_scholarship_audit',
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-[var(--accent-oxford)] text-white hover:opacity-90 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Read PDF</span>
            </button>

            <a
              href={assetUrl('downloads/ext_scholarship_audit_main.pdf')}
              download
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-oxford)]"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>PDF</span>
            </a>

            <a
              href={assetUrl('downloads/ext_scholarship_audit_corpus_inventory_tiers.csv')}
              download
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tiers CSV</span>
            </a>

            <a
              href={assetUrl('downloads/ext_scholarship_audit_western_gaze_summary.csv')}
              download
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Western Gaze CSV</span>
            </a>

            <a
              href={assetUrl('downloads/ext_scholarship_audit_llm_judge_v2_summary.csv')}
              download
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>LLM Judge CSV</span>
            </a>
          </div>
        </div>

        {/* Internal 7-Tab Sub-Navigation */}
        <nav aria-label="Scholarship Audit sections" className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-hairline)]">
          {SUB_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-oxford)] text-white border-[var(--accent-oxford)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Active Sub-Tab Body */}
      {errorMsg && (
        <div
          role="alert"
          className="editorial-card p-4 border-[var(--accent-crimson)] bg-[var(--accent-crimson-soft)] text-sm text-[var(--accent-crimson)]"
        >
          Failed to load module data: {errorMsg}
        </div>
      )}

      {loadingTab === activeTab && !cache[activeTab] && (
        <div className="editorial-card p-8 text-center text-sm text-[var(--ink-muted)]">
          Loading {SUB_TABS.find((t) => t.id === activeTab)?.label} dataset…
        </div>
      )}

      {activeTab === 'inventory' && cache.inventory && (
        <CorpusInventoryPanel data={cache.inventory} />
      )}
      {activeTab === 'western_gaze' && cache.western_gaze && (
        <WesternGazePanel data={cache.western_gaze} />
      )}
      {activeTab === 'ai_slop' && cache.ai_slop && (
        <AiSlopPanel data={cache.ai_slop} />
      )}
      {activeTab === 'llm_judge' && cache.llm_judge && (
        <LlmJudgePanel data={cache.llm_judge} />
      )}
      {activeTab === 'empirical' && cache.empirical && (
        <EmpiricalFootnotesPanel data={cache.empirical} />
      )}
      {activeTab === 'topics' && cache.topics && (
        <TopicsDoctrinalPanel data={cache.topics} />
      )}
      {activeTab === 'verdicts' && cache.verdicts && (
        <VerdictsPanel data={cache.verdicts} />
      )}
    </div>
  );
};

export default ScholarshipAuditView;
