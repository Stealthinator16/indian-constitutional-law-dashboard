/* ==========================================================================
   TypeScript Types & Helpers for External Module: Indian Legal Scholarship Audit
   Data source: /data/ext_scholarship_audit/*.json (7 lazy-loaded files)
   ========================================================================== */

export interface CorpusSummary {
  total_docs: number;
  clean_non_ocr_docs: number;
  needs_ocr_docs: number;
  volume_bundle_docs: number;
  pub_date_reliable_docs: number;
  total_chars: number;
  total_chars_billions: number;
  n_tiers: number;
  n_repos: number;
  indian_docs: number;
  indian_repos: number;
  control_docs: number;
  control_repos: number;
  year_min: number;
  year_max: number;
  p0_hygiene_applied: boolean;
}

export interface CorpusTier {
  corpus_group: string;
  label: string;
  region: 'India' | 'US' | 'UK_Comparative' | string;
  venue_type: string;
  n_repos: number;
  n_docs: number;
  n_clean_non_ocr: number;
  n_needs_ocr: number;
  n_volume_bundles: number;
  n_pub_date_reliable: number;
  total_chars: number;
  total_chars_millions: number;
  p10_chars: number;
  p25_chars: number;
  p50_chars: number;
  p75_chars: number;
  p90_chars: number;
  top_repos: Array<{ source_repo: string; n_docs: number }>;
}

export interface CorpusRepo {
  source_repo: string;
  corpus_group: string;
  n_docs: number;
  n_clean_non_ocr: number;
  n_volume_bundles: number;
  n_pub_date_reliable: number;
  total_chars: number;
  p50_chars: number;
  min_year: number | null;
  max_year: number | null;
}

export interface CorpusInventoryData {
  component_id: string;
  generated_at_utc: string;
  summary: CorpusSummary;
  tiers: CorpusTier[];
  repos: CorpusRepo[];
}

/* ---------- 2. Western Gaze ---------- */

export type WesternGazeSlice = 'all_clean' | 'single_article' | 'single_2020_2026_reliable';
export type WesternGazeMetric =
  | 'micro_rate_pct'
  | 'macro_mean_pct'
  | 'constitution_pct'
  | 'supreme_court_pct'
  | 'legislature_pct';

export interface WesternGazeRow {
  corpus_group: string;
  label: string;
  region: string;
  venue_type: string;
  n_docs: number;
  docs_with_mentions: number;
  qualified_total: number;
  unqualified_total: number;
  micro_rate_pct: number;
  macro_mean_pct: number;
  macro_median_pct: number;
  constitution_pct: number;
  constitution_counts: [number, number];
  supreme_court_pct: number;
  supreme_court_counts: [number, number];
  legislature_pct: number;
  legislature_counts: [number, number];
  us_bluebook_const_hits?: number;
  bluebook_adjusted_micro_pct?: number;
}

export interface WesternGazeTest {
  g1: string;
  g2: string;
  g1_micro_pct: number;
  g2_micro_pct: number;
  ratio_g2_over_g1: number;
  g1_doc_mean_pct: number;
  g2_doc_mean_pct: number;
  g1_n_mention_docs: number;
  g2_n_mention_docs: number;
  chi2: number;
  p_chi2: number;
  mwu_u: number;
  p_mwu: number;
}

export interface WesternGazeData {
  component_id: string;
  experiment: string;
  verdict: string;
  manual_validation: {
    sample_n: number;
    domestic_accuracy_pct: number;
    qualified_precision: string;
    unqualified_precision: string;
    bluebook_sensitivity_note: string;
    uk_fix_applied: boolean;
  };
  tables: Record<WesternGazeSlice, WesternGazeRow[]>;
  hypothesis_tests: Record<WesternGazeSlice, Record<string, WesternGazeTest>>;
}

/* ---------- 3. AI Slop Time-Series ---------- */

export interface AiSlopTierBalanced {
  corpus_group: string;
  label: string;
  region: string;
  venue_type: string;
  n_balanced_repos: number;
  repos: string[];
  n_docs_pre: number;
  n_docs_post: number;
  fixed_weight_llm_pre_10k: number;
  fixed_weight_llm_post_10k: number;
  fixed_weight_llm_ratio: number;
  fixed_weight_llm_diff_10k: number;
  pooled_p_llm_mwu: number;
  fixed_weight_boil_pre_10k: number;
  fixed_weight_boil_post_10k: number;
  fixed_weight_boil_ratio: number;
  fixed_weight_boil_diff_10k: number;
  pooled_p_boil_mwu: number;
  did_llm_vs_us_control_10k: number;
  did_boil_vs_us_control_10k: number;
  did_llm_vs_us_blog_10k: number;
  did_boil_vs_us_blog_10k: number;
}

export interface AiSlopPerRepo {
  corpus_group: string;
  source_repo: string;
  n_pre: number;
  n_post: number;
  words_pre: number;
  words_post: number;
  llm_pre_10k: number;
  llm_post_10k: number;
  llm_ratio: number;
  llm_diff_10k: number;
  p_llm_mwu: number;
  boil_pre_10k: number;
  boil_post_10k: number;
  boil_ratio: number;
  boil_diff_10k: number;
  p_boil_mwu: number;
}

export interface AiSlopYearPoint {
  year: number;
  docs: number;
  words: number;
  llm_per_10k: number;
  llm_ge3_doc_pct: number;
  boil_per_10k: number;
  boil_ge1_doc_pct: number;
}

export interface AiSlopData {
  component_id: string;
  experiment: string;
  verdict: string;
  temporal_window_note: string;
  balanced_panel_spec: {
    pre_years: number[];
    post_years: number[];
    min_docs_per_period: number;
    filter: string;
    weighting: string;
  };
  balanced_panel_tiers: AiSlopTierBalanced[];
  per_repo_balanced_panel: Record<string, AiSlopPerRepo>;
  trajectories_2018_2025: Record<string, AiSlopYearPoint[]>;
  trajectories_2026_caveated: Record<string, AiSlopYearPoint>;
}

/* ---------- 4. LLM-as-a-Judge v2 ---------- */

export type JudgeModelKey = 'ensemble' | 'deepseek' | 'gemini';
export type JudgeMetricKey =
  | 'originality_score'
  | 'descriptive_recap_pct'
  | 'explainer_tax'
  | 'foreign_audience_framing';

export interface JudgeMetricStat {
  mean: number;
  median: number;
  sd: number;
  ci95_low: number;
  ci95_high: number;
}

export interface JudgeTierBlock {
  n: number;
  distinct_repos: number;
  max_per_repo: number;
  repo_counts: Record<string, number>;
  metrics: Record<JudgeMetricKey, JudgeMetricStat>;
}

export interface JudgeTierFlat {
  corpus_group: string;
  label: string;
  region: string;
  venue_type: string;
  n: number;
  distinct_repos: number;
  explainer_tax_mean: number;
  explainer_tax_ci95_low: number;
  explainer_tax_ci95_high: number;
  foreign_audience_mean: number;
  foreign_audience_ci95_low: number;
  foreign_audience_ci95_high: number;
  originality_mean: number;
  originality_ci95_low: number;
  originality_ci95_high: number;
  recap_pct_mean: number;
  recap_pct_ci95_low: number;
  recap_pct_ci95_high: number;
}

export interface JudgeHolmRow {
  metric: JudgeMetricKey;
  tier: string;
  control: string;
  tier_mean: number;
  control_mean: number;
  diff: number;
  u_stat: number;
  p_raw: number;
  cliffs_delta: number;
  p_holm: number;
  sig_holm_05: boolean;
}

export interface JudgeIrrMetric {
  spearman_rho: number;
  spearman_p: number;
  pearson_r: number;
  qwk: number | null;
  mae: number;
  mean_bias_m1_minus_m2: number;
  exact_match_pct: number;
  within_tol_pct: number;
  tolerance: number;
}

export interface LlmJudgeV2Data {
  component_id: string;
  experiment: string;
  verdict: Record<JudgeMetricKey, string>;
  meta: {
    model_1: string;
    model_2: string;
    n_paired_articles: number;
    n_tiers: number;
    bootstrap_resamples: number;
    bootstrap_seed: number;
  };
  tier_summary_flat: JudgeTierFlat[];
  ensemble_by_tier: Record<string, JudgeTierBlock>;
  model_1_by_tier: Record<string, JudgeTierBlock>;
  model_2_by_tier: Record<string, JudgeTierBlock>;
  mann_whitney_holm: Record<string, JudgeHolmRow[]>;
  inter_model_irr: {
    n_paired: number;
    model_1: string;
    model_2: string;
    metrics: Record<JudgeMetricKey, JudgeIrrMetric>;
  };
}

/* ---------- 5. Empirical Deficit & Footnotes ---------- */

export interface EmpiricalTierRow {
  corpus_group: string;
  label: string;
  region: string;
  venue_type: string;
  docs_all: number;
  docs_single: number;
  stat_core_ge3_single_n: number;
  stat_core_ge3_single_pct: number;
  stat_core_ge2_single_pct: number;
  emp_broad_ge2_single_pct: number;
  emp_broad_ge10_single_pct: number;
  foreign_courts_all_pct: number;
  foreign_courts_single_pct: number;
  foreign_courts_non_us_all_pct: number;
  foreign_courts_non_us_single_pct: number;
  mentions_india_law_all_pct: number;
  mentions_india_law_single_pct: number;
  west_theorists_single_pct: number;
  ind_scholars_single_pct: number;
  west_to_ind_theorist_hit_ratio: number;
}

export interface FlagshipRepoBreakout {
  category: string;
  docs_single: number;
  stat_core_ge3_n: number;
  stat_core_ge3_pct: number;
  stat_core_ge2_pct: number;
  emp_broad_ge2_pct: number;
}

export interface FootnoteTierSummary {
  n_articles_sampled: number;
  n_articles_with_footnotes: number;
  pct_articles_with_footnotes: number;
  total_footnotes: number;
  mean_footnotes_per_article: number;
  median_footnotes_per_article: number;
  p25_footnotes: number;
  p75_footnotes: number;
  p90_footnotes: number;
  mean_footnotes_per_1k_words: number;
  median_footnotes_per_1k_words: number;
  mean_footnote_words: number;
  citation_counts: Record<string, number>;
  classified_footnotes: number;
  citation_share_pct_all_footnotes: Record<string, number>;
  citation_share_pct_classified_footnotes: Record<string, number>;
  western_to_indian_scholar_ratio: number;
  foreign_to_indian_judicial_ratio: number;
  article_prevalence_pct: Record<string, number>;
}

export interface PageRankAuthority {
  authority: string;
  type: string;
  pagerank: number;
  degree?: number;
  article_count: number;
  footnote_count: number;
}

export interface CoCitationPair {
  authority_a: string;
  type_a: string;
  authority_b: string;
  type_b: string;
  co_cited_articles: number;
}

export interface PageRankTierGraph {
  n_unique_authorities: number;
  n_articles_with_authorities: number;
  cocitation_nodes: number;
  cocitation_edges: number;
  cocitation_density: number;
  top_20_bipartite_pagerank: PageRankAuthority[];
  top_20_cocitation_pagerank: PageRankAuthority[];
  top_15_cocitation_pairs: CoCitationPair[];
}

export interface EmpiricalFootnotesData {
  component_id: string;
  verdict: string;
  empirical_and_mirror: {
    tiers: EmpiricalTierRow[];
    india_flagship_category_summary: Record<
      string,
      FlagshipRepoBreakout & { repos?: string[] }
    >;
    india_flagship_repo_breakout: Record<string, FlagshipRepoBreakout>;
  };
  footnotes_citation_colonialism: {
    metadata: {
      total_articles_sampled: number;
      total_footnotes_extracted: number;
      extraction_method: string;
    };
    tier_summary: Record<string, FootnoteTierSummary>;
    statistical_tests: Record<
      string,
      {
        footnotes_per_article_mwu_u: number;
        footnotes_per_article_p: number;
        footnotes_per_article_cohens_d: number;
        footnotes_per_1k_words_mwu_u: number;
        footnotes_per_1k_words_p: number;
      }
    >;
    pagerank_authority_graphs: Record<string, PageRankTierGraph>;
  };
}

/* ---------- 6. Topics & Doctrinal Abandonment ---------- */

export interface TopicItem {
  topic_id: number;
  label: string;
  top_12_keywords: string[];
  soft_share_pct: Record<string, number>;
  dominant_doc_share_pct: Record<string, number>;
  india_vs_us_ratio_soft: Record<string, number>;
  india_minus_us_pp_soft: Record<string, number>;
  is_artifact: boolean;
}

export interface DoctrinalYearStat {
  docs: number;
  words: number;
  internal_hits: number;
  external_hits: number;
  internal_per_10k: number;
  external_per_10k: number;
  internal_share_pct: number;
  external_share_pct: number;
  external_to_internal_ratio: number;
  docs_with_internal_pct: number;
  docs_with_external_pct: number;
}

export interface SpearmanStat {
  rho: number;
  p_value: number;
  n: number;
}

export interface DoctrinalVenue {
  total_docs_2013_2026: number;
  yearly: Record<string, DoctrinalYearStat>;
  spearman_year_level_min5docs: Record<string, SpearmanStat>;
  spearman_doc_level: Record<string, SpearmanStat>;
  era_term_rates_per_10k: Record<string, Record<string, number>>;
}

export interface TopicsDoctrinalData {
  component_id: string;
  topic_blindspots: {
    metadata: {
      n_components: number;
      total_sampled_docs: number;
      tier_sample_counts: Record<string, number>;
      tfidf_vocab_size: number;
    };
    topics: TopicItem[];
  };
  doctrinal_abandonment: {
    metadata: {
      filter: string;
      internal_doctrinal_lexicon: string[];
      external_realism_lexicon: string[];
    };
    venues: Record<string, DoctrinalVenue>;
  };
}

/* ---------- 7. Cross-Check Verdicts ---------- */

export interface VerdictPillar {
  pillar_id: string;
  number: number;
  title: string;
  rating: string;
  sub_ratings?: Record<string, string>;
  status: string;
  headline_post_p0: string;
  statistical_proof: string;
  action: string;
}

export interface CrossCheckVerdictsData {
  component_id: string;
  source_document: string;
  audit_date: string;
  auditors: Array<{ agent: string; scope: string }>;
  p0_hygiene_summary: {
    pre_p0_docs: number;
    post_p0_docs: number;
    rows_purged: number;
    purged_breakdown: Record<string, number>;
    caesar_cmap_flagged_needs_ocr: number;
    volume_bundles_flagged: number;
    unreliable_pub_dates_flagged: number;
    parquet_duckdb_1to1_synced: boolean;
  };
  pillars: VerdictPillar[];
}

/* ---------- Formatting & Palette Helpers ---------- */

export function formatNum(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  return n.toLocaleString('en-US');
}

export function formatPValue(p: number | null | undefined): string {
  if (p === null || p === undefined || Number.isNaN(p)) return '—';
  if (p === 0) return '< 1e-300';
  if (p < 0.0001) return p.toExponential(1);
  if (p < 0.001) return p.toFixed(4);
  return p.toFixed(3);
}

export function regionColor(region: string, isDark: boolean): string {
  if (region === 'US') return isDark ? '#7AA7E0' : '#1E3A5F';
  if (region === 'UK_Comparative') return isDark ? '#5FBABA' : '#1D6F6F';
  return isDark ? '#E07A7A' : '#9B2C2C';
}

export const TIER_DISPLAY_LABELS: Record<string, string> = {
  us_control: 'US Flagship Law Reviews',
  us_control_blog: 'US Legal Blogs (Control)',
  uk_comparative_blog: 'UK / Comparative Blogs',
  high_signal_blog: 'India High-Signal Blogs',
  india_nlu_blog: 'India NLU Student Blogs',
  india_flagship: 'India Flagship NLU Reviews',
  india_private_journal: 'India Private Univ. Journals',
  india_fast_track: 'India Fast-Track Journals',
  india_explainer_portal: 'India Explainer Portals',
  india_firm_blog: 'India Law-Firm Blogs',
  india_think_tank: 'India Policy Think Tanks',
  india_private_blog: 'India Private Univ. Blogs',
  india_bioethics: 'India Bioethics (IJME)',
  india_openalex_oa: 'India OpenAlex OA Law',
};

export const VENUE_DISPLAY_LABELS: Record<string, string> = {
  iclp: 'ICLP (Indian Const. Law & Phil.)',
  laot: 'Law and Other Things',
  scobserver: 'Supreme Court Observer',
  india_nlu_blog: 'India NLU Student Blogs',
  india_flagship: 'India Flagship NLU Reviews',
  high_signal_blog: 'India High-Signal Blogs',
  indian_const_blogs_pooled: 'Indian Const. Blogs (Pooled)',
  indian_const_commentary_pooled: 'Indian Const. Commentary (Pooled)',
  us_control_blog: 'US Control Blogs',
  uk_comparative_blog: 'UK / Comparative Blogs',
};
