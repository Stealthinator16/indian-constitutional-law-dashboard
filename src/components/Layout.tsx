import React from 'react';
import {
  BookOpen,
  ExternalLink,
  FileSearch,
  GitBranch,
  History,
  Landmark,
  LayoutGrid,
  Moon,
  Network,
  Scale,
  Sun,
  Users,
} from 'lucide-react';
import { useFilters } from '../context/FilterContext';
import { VIEW_TABS, ViewId } from '../types/dashboard';
import { assetUrl } from '../utils/assetUrl';
import { FilterBar } from './FilterBar';
import { PdfDrawer } from './PdfDrawer';

const VIEW_ICONS: Record<ViewId, React.ReactNode> = {
  overview: <LayoutGrid className="w-4 h-4" />,
  judges: <Users className="w-4 h-4" />,
  'high-courts': <Landmark className="w-4 h-4" />,
  doctrines: <GitBranch className="w-4 h-4" />,
  timeline: <History className="w-4 h-4" />,
  cases: <FileSearch className="w-4 h-4" />,
  scholarship: <BookOpen className="w-4 h-4" />,
};

export interface LayoutProps {
  children: React.ReactNode;
  judgeOptions?: string[];
}

export const Layout: React.FC<LayoutProps> = ({ children, judgeOptions }) => {
  const { filters, navigateToView, theme, toggleTheme } = useFilters();
  const activeTab = VIEW_TABS.find((t) => t.id === filters.view) ?? VIEW_TABS[0];

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Top Editorial Masthead */}
      <header
        className="border-b"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-4 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: 'var(--accent-oxford)',
                  borderColor: 'var(--accent-oxford)',
                  color: '#FFFFFF',
                }}
                aria-hidden="true"
              >
                <Scale className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div
                  className="text-[11px] font-semibold uppercase tracking-[0.12em]"
                  style={{ color: 'var(--accent-oxford)' }}
                >
                  Empirical Constitutional Law Research Portfolio · 1950–2026
                </div>
                <h1
                  className="font-serif-display text-xl sm:text-2xl font-semibold leading-tight m-0 truncate"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  Indian Constitutional Law — Unified Evidence Dashboard
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span
                className="hidden md:inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded border tabular-nums"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <span>14 Studies</span>
                <span aria-hidden="true">·</span>
                <span>38,429 SC Judgments</span>
                <span aria-hidden="true">·</span>
                <span>Zero-Backend Static Archive</span>
              </span>

              <a
                href={assetUrl('webgraph/webgraph.html')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border no-underline transition-colors"
                style={{
                  backgroundColor: 'var(--accent-teal-soft)',
                  borderColor: 'var(--accent-teal)',
                  color: 'var(--accent-teal)',
                }}
              >
                <Network className="w-3.5 h-3.5" />
                <span>ICLP Blog Graph (2013–2026)</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>

              {/* Two-state color-scheme toggle (Modern Web Guidance) */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                title={theme === 'dark' ? 'Switch to light paper theme' : 'Switch to dark slate theme'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border cursor-pointer transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5" style={{ color: 'var(--accent-amber)' }} />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5" style={{ color: 'var(--accent-oxford)' }} />
                    <span>Dark</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Primary 7-View Navigation Bar */}
          <nav
            aria-label="Primary dashboard views"
            className="mt-3.5 -mb-3 flex items-center gap-1 overflow-x-auto"
          >
            {VIEW_TABS.map((tab) => {
              const isActive = filters.view === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigateToView(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer bg-transparent border-t-0 border-l-0 border-r-0"
                  style={{
                    borderBottomColor: isActive ? 'var(--accent-oxford)' : 'transparent',
                    color: isActive ? 'var(--accent-oxford)' : 'var(--ink-secondary)',
                  }}
                >
                  <span className="opacity-85">{VIEW_ICONS[tab.id]}</span>
                  <span>{tab.label}</span>
                  {tab.isExternal && (
                    <span
                      className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: 'var(--accent-teal-soft)',
                        color: 'var(--accent-teal)',
                      }}
                    >
                      Ext
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Sticky Global Filter Bar (URL-synced) */}
      <FilterBar judgeOptions={judgeOptions} />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
        <div className="sr-only" aria-live="polite">
          Viewing {activeTab.label}: {activeTab.description}
        </div>
        {children}
      </main>

      {/* Editorial Footer */}
      <footer
        className="border-t mt-10"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div
          className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs"
          style={{ color: 'var(--ink-muted)' }}
        >
          <div>
            Empirical Indian Constitutional Law Research Portfolio (Papers 1–13 + Scholarship Audit).
            All figures pre-compiled from verified replication archives.
          </div>
          <div className="font-mono-code text-[11px]">
            Static Build · Public Data Layer (`public/data/*.json`)
          </div>
        </div>
      </footer>

      {/* Global Native <dialog> Manuscript & Replication Drawer */}
      <PdfDrawer />
    </div>
  );
};

export default Layout;
