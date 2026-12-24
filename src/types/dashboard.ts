export type ViewId =
  | 'overview'
  | 'judges'
  | 'high-courts'
  | 'doctrines'
  | 'timeline'
  | 'cases'
  | 'scholarship';

export type ThemeMode = 'light' | 'dark';

export interface FilterState {
  view: ViewId;
  court: string;
  era: string;
  judge: string;
  domain: string;
  study: string;
}

export interface PdfDrawerRequest {
  title: string;
  subtitle?: string;
  pdfUrl: string;
  csvUrl?: string;
  reproCommand?: string;
  studyId?: string;
}

export interface ViewTabMeta {
  id: ViewId;
  label: string;
  shortLabel: string;
  sectionRef: string;
  description: string;
  isExternal?: boolean;
}

export const VIEW_TABS: ViewTabMeta[] = [
  {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Overview',
    sectionRef: '2.1',
    description: 'Portfolio scorecard across all 14 empirical studies, KPIs, and replication downloads',
  },
  {
    id: 'judges',
    label: 'Judges',
    shortLabel: 'Judges',
    sectionRef: '2.2',
    description: 'Cross-docket Supreme Court judicial profiling, CB lottery baselines, and deference',
  },
  {
    id: 'high-courts',
    label: 'High Courts',
    shortLabel: 'High Courts',
    sectionRef: '2.3',
    description: 'Federalism tile map and multi-study High Court vs. Supreme Court comparison matrix',
  },
  {
    id: 'doctrines',
    label: 'Doctrines',
    shortLabel: 'Doctrines',
    sectionRef: '2.4',
    description: 'Threshold-avoidance channels and the pre-/post-2017 Puttaswamy proportionality audit',
  },
  {
    id: 'timeline',
    label: 'Timeline',
    shortLabel: 'Timeline',
    sectionRef: '2.5',
    description: '76-year longitudinal constitutional timeline (1950–2026) with CJI eras and landmarks',
  },
  {
    id: 'cases',
    label: 'Cases',
    shortLabel: 'Cases',
    sectionRef: '2.6',
    description: 'Searchable case-level evidence browser with verbatim judicial quotes and CSV export',
  },
  {
    id: 'scholarship',
    label: 'Scholarship Audit',
    shortLabel: 'Scholarship',
    sectionRef: '4.1',
    description: 'External Module: Computational audit of 159,092 Indian & comparative legal scholarship docs',
    isExternal: true,
  },
];

export const COURT_LABELS: Record<string, string> = {
  sci: 'Supreme Court of India',
  sa_cc: 'Constitutional Court of South Africa',
  hc_allahabad: 'Allahabad High Court',
  hc_ap: 'Andhra Pradesh High Court',
  hc_bombay: 'Bombay High Court',
  hc_calcutta: 'Calcutta High Court',
  hc_chhattisgarh: 'Chhattisgarh High Court',
  hc_delhi: 'Delhi High Court',
  hc_gauhati: 'Gauhati High Court',
  hc_gujarat: 'Gujarat High Court',
  hc_hp: 'Himachal Pradesh High Court',
  hc_jk: 'J&K and Ladakh High Court',
  hc_karnataka: 'Karnataka High Court',
  hc_kerala: 'Kerala High Court',
  hc_madras: 'Madras High Court',
  hc_mp: 'Madhya Pradesh High Court',
  hc_orissa: 'Orissa High Court',
  hc_patna: 'Patna High Court',
  hc_ph: 'Punjab & Haryana High Court',
  hc_rajasthan: 'Rajasthan High Court',
  hc_sikkim: 'Sikkim High Court',
  hc_telangana: 'Telangana High Court',
  hc_tripura: 'Tripura High Court',
  hc_uttarakhand: 'Uttarakhand High Court',
};

export const ERA_LABELS: Record<string, string> = {
  '1950_1969': '1950–1969 (Founding Era)',
  '1970_1978': '1970–1978 (Basic Structure & Emergency)',
  '1979_1986': '1979–1986 (PIL Era 1)',
  '1987_1995': '1987–1995 (PIL Era 2)',
  '1996_2013': '1996–2013 (Consolidation)',
  '2014_2017_pre_puttaswamy': '2014–Aug 2017 (Pre-Puttaswamy)',
  '2017_2026_post_puttaswamy': 'Aug 2017–2026 (Post-Puttaswamy)',
};

export const DOMAIN_LABELS: Record<string, string> = {
  ser_welfare: 'Socio-Economic Rights & Welfare',
  speech_privacy: 'Free Speech & Privacy',
  religion_erp: 'Religion & Essential Practices (ERP)',
  uapa_natsec: 'UAPA & National Security',
  preventive_detention: 'Preventive Detention',
  ordinary_bail: 'Ordinary Bail & Liberty',
  federalism_elections: 'Federalism & Elections',
  pil_environment_governance: 'PIL, Environment & Governance',
  demolitions_emergency: 'Demolitions & Emergency Relief',
  police_guidelines: 'Police & Arrest Guidelines',
  vires_art32: 'Statutory Vires & Art. 32 Writs',
};

export const STUDY_LABELS: Record<string, string> = {
  p01_ser: 'P01: SER Deference (India vs. SA)',
  p02_erp: 'P02: ERP Asymmetry (1950–2026)',
  p03_uapa: 'P03: UAPA s. 43D(5) Bail',
  p04_core_periphery: 'P04: Core-Periphery SC Judges',
  p05_pil: 'P05: Foundational PIL Pathology',
  p06_art145: 'P06: Art. 145(3) Dead Letter',
  p07_exec_court: 'P07: Executive Court / Dual State',
  p08_hc_emergency: 'P08: High Courts as First Line',
  p09_fact_finding: 'P09: Fact-Finding Collapse',
  p10_guidelines: 'P10: Guidelines Legitimize Impunity',
  p11_threshold: 'P11: Unified Threshold Avoidance',
  p12_judges: 'P12: Cross-Docket Judicial Profiling',
  p13_puttaswamy: 'P13: The Puttaswamy Paradox',
  ext_scholarship_audit: 'Ext: Indian Legal Scholarship Audit',
};

/* ==========================================================================
   Portfolio Index JSON Contract (public/data/portfolio_index.json)
   ========================================================================== */

export interface StudyDownloadItem {
  label: string;
  path: string;
  format: string;
}

export interface StudyScorecardEntry {
  study_id: string;
  short_label: string;
  title: string;
  category: 'completed' | 'wave3' | 'external' | string;
  period: string;
  n_display: string;
  n_numeric: number;
  unit_type: string;
  irr_summary: string;
  headline_finding: string;
  headline_stat?: string;
  caveat?: string;
  pdf_path?: string;
  data_downloads?: StudyDownloadItem[];
  repro_command?: string;
  target_view?: string;
  filter_preset?: Partial<Omit<FilterState, 'view'>>;
}

export interface SynthesisCardItem {
  id: string;
  title: string;
  summary: string;
  key_stats: string[];
  target_view: string;
  filter_studies?: string[];
}

export interface PortfolioKpis {
  total_studies: number;
  completed_studies: number;
  wave3_studies: number;
  external_modules: number;
  sc_census_judgments: number;
  sc_cb_judgments: number;
  coded_constitutional_units: number;
  scholarship_docs: number;
  scholarship_repos: number;
  max_irr_kappa: number;
}

export interface PortfolioIndexData {
  generated_at_utc?: string;
  kpis: PortfolioKpis;
  studies: StudyScorecardEntry[];
  synthesis_cards: SynthesisCardItem[];
  canonical_filters?: {
    courts?: Array<{ id: string; name: string; level: string }>;
    eras?: Array<{ id: string; label: string }>;
    domains?: Array<{ id: string; label: string }>;
    studies?: Array<{ id: string; label: string; category: string }>;
  };
}

export function normalizeViewId(raw?: string): ViewId {
  if (!raw) return 'overview';
  if (raw === 'high_courts' || raw === 'high-courts') return 'high-courts';
  if (raw === 'overview' || raw === 'judges' || raw === 'doctrines' || raw === 'timeline' || raw === 'cases' || raw === 'scholarship') {
    return raw;
  }
  return 'overview';
}

import { assetUrl } from '../utils/assetUrl';

export function resolvePublicAsset(path?: string): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  return assetUrl(path.replace(/^\.\//, ''));
}
