import React, { useEffect, useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  FileText,
  GitBranch,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { EChartBox } from '../components/EChartBox';
import { useFilters } from '../context/FilterContext';
import { assetUrl } from '../utils/assetUrl';

/* ==========================================================================
   Types for /data/threshold_puttaswamy.json
   ========================================================================== */

interface ThresholdDomainRow {
  key: string;
  label: string;
  tier: 'pooled' | 'exogenous_framing' | 'outcome_coupled';
  n: number;
  state_wins: number;
  petitioner_wins: number;
  threshold_exits: number;
  state_win_via_threshold: number;
  state_win_via_merits: number;
  share_state_wins_via_threshold_pct: number;
  h1_ci_low: number;
  h1_ci_high: number;
  state_win_rate_given_exit_pct: number;
  state_win_rate_given_no_exit_pct: number;
  risk_difference_pp: number;
  odds_ratio: number | null;
  p_value: number;
}

interface SubgroupStat {
  n: number;
  table_abcd: [number, number, number, number];
  n_exit: number;
  exit_rate: number;
  n_state_wins: number;
  share_of_state_wins_via_exit: number;
  share_of_state_wins_ci95: [number, number];
  p_state_win_given_exit: number;
  p_state_win_given_non_exit: number;
  risk_difference: number;
  odds_ratio: number | null;
  fisher_p: number;
}

interface ExogenousGateStat {
  p_exit_non_ob?: number;
  p_exit_ob?: number;
  p_sw_non_ob?: number;
  p_sw_ob?: number;
  rd: number;
  rd_ci95: [number, number];
  or: number;
  fisher_p: number;
}

interface RateComparison {
  k1: number;
  n1: number;
  rate1: number;
  k2: number;
  n2: number;
  rate2: number;
  rd_pp: number;
  ci95_lo_pp: number;
  ci95_hi_pp: number;
  fisher_p: number;
  odds_ratio: number | null;
}

interface CitationSurgeDomain {
  n_total: number;
  n_pre: number;
  n_post: number;
  puttaswamy: RateComparison;
  puttaswamy_or_md: RateComparison;
  proportionality_text: RateComparison;
}

interface LogitCoef {
  term: string;
  coef: number;
  se: number;
  z: number;
  p: number;
  odds_ratio: number;
  or_ci95_lo: number;
  or_ci95_hi: number;
}

interface FourProngGroup {
  prong1_legitimate_aim: RateComparison;
  prong2_suitability: RateComparison;
  prong3_necessity_lrm: RateComparison;
  prong4_balancing: RateComparison;
  all_four_prongs: RateComparison;
  four_prong_text: RateComparison;
  mean_prongs_core: number;
  mean_prongs_noncore: number;
  n_core: number;
  n_noncore: number;
}

interface FourProngByDomain {
  n: number;
  p1_pct: number;
  p2_pct: number;
  p3_lrm_pct: number;
  p4_bal_pct: number;
  all4_pct: number;
  mean_prongs: number;
  p1_k: number;
  p2_k: number;
  p3_lrm_k: number;
  p4_bal_k: number;
  all4_k: number;
}

interface ThresholdPuttaswamyData {
  threshold_avoidance: {
    corpus_summary: {
      total_observations: number;
      total_unique_clusters: number;
      uapa_sc_overlap_with_cp: number;
      deduplicated_observations: number;
    };
    domains: ThresholdDomainRow[];
    exogenous_gates: {
      ERP_decided_355: {
        source_non_obligatory_to_not_essential: ExogenousGateStat;
        source_non_obligatory_to_state_win: ExogenousGateStat;
      };
    };
    pooled_models: {
      mantel_haenszel_all4: { or_mh: number; ci_95: [number, number]; p_value: number };
      mantel_haenszel_tier_a: { or_mh: number; ci_95: [number, number]; p_value: number };
      mantel_haenszel_tier_b: { or_mh: number; ci_95: [number, number]; p_value: number };
      lpm_fe_tier_a: { beta: number[]; se: number[]; p_value: number[]; n: number; n_clusters: number };
      logit_fe_tier_a: { odds_ratio: number[]; or_ci_lo: number[]; or_ci_hi: number[]; p_value: number[] };
    };
    external_executive_court: {
      total_exec_cases: number;
      overlap_with_cp: number;
      non_overlapping_all_176: SubgroupStat;
      all_227: SubgroupStat;
    };
  };
  puttaswamy_paradox: {
    corpus_summary: {
      total_domain_records: number;
      unique_judgments: number;
      cross_corpus_overlap_clusters: number;
      erp_total_claims: number;
    };
    citation_surge: {
      SER_Core_Speech_Privacy: CitationSurgeDomain;
      SER_NonCore_Funding: CitationSurgeDomain;
      ERP_Judgments: CitationSurgeDomain;
      EC_Executive_Prerogative: CitationSurgeDomain;
      EC_Ordinary: CitationSurgeDomain;
      Pooled_Longitudinal_Unique: CitationSurgeDomain;
      ERP_Claim_Level_Autonomy: {
        autonomy_surge_post_vs_pre: RateComparison;
        autonomy_protected_post_vs_pre: RateComparison;
      };
    };
    core_vs_noncore: {
      dedup_constitutional: {
        puttaswamy_cited: { pro_rights: RateComparison; strict_scrutiny: RateComparison };
        puttaswamy_or_md: { pro_rights: RateComparison; strict_scrutiny: RateComparison };
        proportionality_text: { pro_rights: RateComparison; strict_scrutiny: RateComparison };
      };
      SER_head_to_head_putt_or_md: {
        strict_evidentiary_demand: RateComparison;
        petitioner_win: RateComparison;
      };
      clustered_logit: {
        pro_rights_putt_stacked: { n_obs: number; n_clusters: number; coefficients: LogitCoef[] };
        strict_scrutiny_putt_stacked: { n_obs: number; n_clusters: number; coefficients: LogitCoef[] };
      };
    };
    four_prong_audit: {
      dedup_constitutional: {
        puttaswamy_or_md: FourProngGroup;
        puttaswamy_cited: FourProngGroup;
      };
      stacked_constitutional: {
        puttaswamy_or_md: FourProngGroup;
      };
      by_domain_putt_or_md: Record<string, FourProngByDomain>;
    };
    ser_and_erp_benchmarks: {
      ser_puttaswamy_strict_evid: { k: number; n: number; pct: number };
      sa_grootboom_strict_evid: { k: number; n: number; pct: number; fisher_p: number };
      ser_pre2017_state_win_pct: number;
      ser_post2017_state_win_pct: number;
      ser_pre2017_zero_evid_pct: number;
      ser_post2017_zero_evid_pct: number;
      erp_autonomy_framing_pre_pct: number;
      erp_autonomy_framing_post_pct: number;
      erp_autonomy_protection_pre_pct: number;
      erp_autonomy_protection_post_pct: number;
      erp_autonomy_protection_fisher_p: number;
    };
  };
}

type DomainKey = 'POOLED_ALL4' | 'SER' | 'ERP' | 'UAPA' | 'CP' | 'EXEC';
type CausalTier = 'all' | 'tier_a' | 'tier_b';
type PathwayChartMode = 'stacked' | 'sankey';
type ProngDatasetMode = 'dedup' | 'stacked';

const DOMAIN_BUTTONS: Array<{ key: DomainKey; shortLabel: string; tier: 'pooled' | 'exogenous_framing' | 'outcome_coupled' }> = [
  { key: 'POOLED_ALL4', shortLabel: 'Pooled All Domains', tier: 'pooled' },
  { key: 'SER', shortLabel: 'SER Right-Reframing', tier: 'exogenous_framing' },
  { key: 'ERP', shortLabel: 'ERP Non-Essential Gate', tier: 'exogenous_framing' },
  { key: 'UAPA', shortLabel: 'UAPA Strict Watali', tier: 'outcome_coupled' },
  { key: 'CP', shortLabel: 'Core-Periphery Deferential', tier: 'outcome_coupled' },
  { key: 'EXEC', shortLabel: 'Executive-Prerogative', tier: 'outcome_coupled' },
];

function formatPValue(p: number | null | undefined): string {
  if (p == null || Number.isNaN(p)) return 'n/a';
  if (p === 0 || p < 0.0001) return '< 0.0001';
  if (p < 0.001) return p.toExponential(1);
  return p.toFixed(4);
}

function formatOr(orVal: number | null | undefined): string {
  if (orVal == null || !Number.isFinite(orVal)) return '∞ (100% exit win)';
  if (orVal > 999) return '> 999';
  return orVal.toFixed(2);
}

export const DoctrinesView: React.FC = () => {
  const { filters, theme, openPdfDrawer, navigateToView, setMatchSummary } = useFilters();
  const [data, setData] = useState<ThresholdPuttaswamyData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<DomainKey>('POOLED_ALL4');
  const [causalTier, setCausalTier] = useState<CausalTier>('all');
  const [pathwayMode, setPathwayMode] = useState<PathwayChartMode>('stacked');
  const [prongDataset, setProngDataset] = useState<ProngDatasetMode>('dedup');

  useEffect(() => {
    let active = true;
    fetch(assetUrl('data/threshold_puttaswamy.json'))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: ThresholdPuttaswamyData) => {
        if (active) setData(json);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load doctrine data');
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync initial domain highlight if user navigated with a global study filter
  useEffect(() => {
    if (filters.study === 'p01_ser') setSelectedDomain('SER');
    else if (filters.study === 'p02_erp') setSelectedDomain('ERP');
    else if (filters.study === 'p03_uapa') setSelectedDomain('UAPA');
    else if (filters.study === 'p04_core_periphery') setSelectedDomain('CP');
    else if (filters.study === 'p07_exec_court') setSelectedDomain('EXEC');
  }, [filters.study]);

  // Build unified domain rows including the Executive Court external replication check
  const allDomainRows = useMemo<ThresholdDomainRow[]>(() => {
    if (!data) return [];
    const base = data.threshold_avoidance.domains;
    const ec = data.threshold_avoidance.external_executive_court.non_overlapping_all_176;
    const [a, b, c, d] = ec.table_abcd; // a=exit&SW, b=exit&noSW, c=noExit&SW, d=noExit&noSW
    const execRow: ThresholdDomainRow = {
      key: 'EXEC',
      label: 'Paper 7: Executive-Prerogative (Non-CP Replication)',
      tier: 'outcome_coupled',
      n: ec.n,
      state_wins: ec.n_state_wins,
      petitioner_wins: b + d,
      threshold_exits: ec.n_exit,
      state_win_via_threshold: a,
      state_win_via_merits: c,
      share_state_wins_via_threshold_pct: Number((ec.share_of_state_wins_via_exit * 100).toFixed(1)),
      h1_ci_low: Number((ec.share_of_state_wins_ci95[0] * 100).toFixed(1)),
      h1_ci_high: Number((ec.share_of_state_wins_ci95[1] * 100).toFixed(1)),
      state_win_rate_given_exit_pct: Number((ec.p_state_win_given_exit * 100).toFixed(1)),
      state_win_rate_given_no_exit_pct: Number((ec.p_state_win_given_non_exit * 100).toFixed(1)),
      risk_difference_pp: Number((ec.risk_difference * 100).toFixed(1)),
      odds_ratio: ec.odds_ratio,
      p_value: ec.fisher_p,
    };
    return [...base, execRow];
  }, [data]);

  const activeRow = useMemo<ThresholdDomainRow | null>(() => {
    if (!allDomainRows.length) return null;
    if (causalTier === 'tier_a' && selectedDomain === 'POOLED_ALL4') {
      return allDomainRows.find((r) => r.key === 'TIER_A_SER_ERP') ?? allDomainRows[0];
    }
    if (causalTier === 'tier_b' && selectedDomain === 'POOLED_ALL4') {
      return allDomainRows.find((r) => r.key === 'TIER_B_UAPA_CP') ?? allDomainRows[0];
    }
    return allDomainRows.find((r) => r.key === selectedDomain) ?? allDomainRows[0];
  }, [allDomainRows, selectedDomain, causalTier]);

  useEffect(() => {
    if (activeRow) {
      setMatchSummary({ studies: causalTier === 'all' ? 7 : 3, cases: activeRow.n });
    }
  }, [activeRow, causalTier, setMatchSummary]);

  const visibleComparisonRows = useMemo<ThresholdDomainRow[]>(() => {
    const keysByTier: Record<CausalTier, string[]> = {
      all: ['POOLED_ALL4', 'SER', 'ERP', 'UAPA', 'CP', 'EXEC'],
      tier_a: ['TIER_A_SER_ERP', 'SER', 'ERP'],
      tier_b: ['TIER_B_UAPA_CP', 'UAPA', 'CP', 'EXEC'],
    };
    const allowed = keysByTier[causalTier];
    return allowed
      .map((k) => allDomainRows.find((r) => r.key === k))
      .filter((r): r is ThresholdDomainRow => Boolean(r));
  }, [allDomainRows, causalTier]);

  const isDark = theme === 'dark';
  const colors = useMemo(
    () => ({
      petitioner: isDark ? '#5FBABA' : '#1D6F6F',
      thresholdExit: isDark ? '#E07A7A' : '#9B2C2C',
      meritsBalancing: isDark ? '#7AA7E0' : '#1E3A5F',
      amber: isDark ? '#E5B567' : '#9A5B04',
      muted: isDark ? '#7E8898' : '#6B7280',
      ink: isDark ? '#ECEAE4' : '#14181F',
    }),
    [isDark],
  );

  /* ---- Chart 1: Outcome Pathway (Stacked Bar or Sankey) ---- */
  const pathwayOption = useMemo<EChartsOption>(() => {
    if (!activeRow || !visibleComparisonRows.length) return {};

    if (pathwayMode === 'sankey') {
      const noExitTotal = activeRow.n - activeRow.threshold_exits;
      const exitPetWin = Math.max(0, activeRow.threshold_exits - activeRow.state_win_via_threshold);
      const noExitPetWin = Math.max(0, noExitTotal - activeRow.state_win_via_merits);
      const links = [
        { source: `All Cases (n=${activeRow.n})`, target: 'Threshold Exit Triggered', value: activeRow.threshold_exits },
        { source: `All Cases (n=${activeRow.n})`, target: 'Reaches Merits Balancing', value: noExitTotal },
        { source: 'Threshold Exit Triggered', target: 'State Win via Threshold Exit', value: activeRow.state_win_via_threshold },
        ...(exitPetWin > 0
          ? [{ source: 'Threshold Exit Triggered', target: 'Petitioner Win', value: exitPetWin }]
          : []),
        { source: 'Reaches Merits Balancing', target: 'State Win via Merits Balancing', value: activeRow.state_win_via_merits },
        { source: 'Reaches Merits Balancing', target: 'Petitioner Win', value: noExitPetWin },
      ].filter((l) => l.value > 0);

      return {
        tooltip: {
          trigger: 'item',
          formatter: (params: unknown) => {
            const p = params as { dataType?: string; name?: string; value?: number; data?: { source: string; target: string; value: number } };
            if (p.dataType === 'edge' && p.data) {
              const pct = ((p.data.value / activeRow.n) * 100).toFixed(1);
              return `<strong>${p.data.source} → ${p.data.target}</strong><br/>Cases: <b>${p.data.value}</b> (${pct}% of n=${activeRow.n})`;
            }
            return `<strong>${p.name}</strong>: ${p.value ?? ''}`;
          },
        },
        series: [
          {
            type: 'sankey',
            left: '2%',
            right: '20%',
            top: 16,
            bottom: 16,
            nodeWidth: 16,
            nodeGap: 14,
            layoutIterations: 0,
            label: { color: colors.ink, fontSize: 12 },
            lineStyle: { color: 'source', curveness: 0.45, opacity: 0.45 },
            data: [
              { name: `All Cases (n=${activeRow.n})`, itemStyle: { color: colors.muted } },
              { name: 'Threshold Exit Triggered', itemStyle: { color: colors.thresholdExit } },
              { name: 'Reaches Merits Balancing', itemStyle: { color: colors.meritsBalancing } },
              { name: 'State Win via Threshold Exit', itemStyle: { color: colors.thresholdExit } },
              { name: 'State Win via Merits Balancing', itemStyle: { color: colors.amber } },
              { name: 'Petitioner Win', itemStyle: { color: colors.petitioner } },
            ],
            links,
          },
        ],
      };
    }

    const labels = visibleComparisonRows.map((r) =>
      r.label.replace(/^Paper \d+:\s*/, '').replace(' (Non-CP Replication)', ' (Exec)'),
    );
    const pct = (num: number, den: number) => Number(((num / Math.max(den, 1)) * 100).toFixed(1));

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const items = params as Array<{ dataIndex: number; seriesName: string; value: number; marker: string }>;
          if (!items.length) return '';
          const row = visibleComparisonRows[items[0].dataIndex];
          return [
            `<strong>${row.label}</strong> (n = ${row.n})`,
            `${items[0].marker} Petitioner Win: <b>${row.petitioner_wins}</b> (${pct(row.petitioner_wins, row.n)}%)`,
            `${items[1].marker} State Win via Threshold Exit: <b>${row.state_win_via_threshold}</b> (${pct(row.state_win_via_threshold, row.n)}%)`,
            `${items[2].marker} State Win via Merits Balancing: <b>${row.state_win_via_merits}</b> (${pct(row.state_win_via_merits, row.n)}%)`,
            `<span style="opacity:0.8">Share of State Wins via Exit: <b>${row.share_state_wins_via_threshold_pct}%</b> [${row.h1_ci_low}%, ${row.h1_ci_high}%]</span>`,
          ].join('<br/>');
        },
      },
      legend: { top: 0, left: 0 },
      grid: { left: 12, right: 20, top: 38, bottom: 16, containLabel: true },
      xAxis: {
        type: 'value',
        max: 100,
        axisLabel: { formatter: '{value}%' },
      },
      yAxis: {
        type: 'category',
        inverse: true,
        data: labels,
        axisLabel: { width: 175, overflow: 'truncate' },
      },
      series: [
        {
          name: 'Petitioner Win',
          type: 'bar',
          stack: 'outcomes',
          barMaxWidth: 26,
          itemStyle: { color: colors.petitioner },
          data: visibleComparisonRows.map((r) => pct(r.petitioner_wins, r.n)),
        },
        {
          name: 'State Win via Threshold Exit',
          type: 'bar',
          stack: 'outcomes',
          barMaxWidth: 26,
          itemStyle: { color: colors.thresholdExit },
          data: visibleComparisonRows.map((r) => pct(r.state_win_via_threshold, r.n)),
        },
        {
          name: 'State Win via Merits Balancing',
          type: 'bar',
          stack: 'outcomes',
          barMaxWidth: 26,
          itemStyle: { color: colors.meritsBalancing },
          data: visibleComparisonRows.map((r) => pct(r.state_win_via_merits, r.n)),
        },
      ],
    };
  }, [activeRow, visibleComparisonRows, pathwayMode, colors]);

  /* ---- Chart 2: State Win Rate Premium (Exit vs No Exit) ---- */
  const premiumOption = useMemo<EChartsOption>(() => {
    if (!visibleComparisonRows.length) return {};
    const labels = visibleComparisonRows.map((r) =>
      r.label.replace(/^Paper \d+:\s*/, '').replace(' (Non-CP Replication)', ' (Exec)'),
    );
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const items = params as Array<{ dataIndex: number; marker: string; seriesName: string; value: number }>;
          if (!items.length) return '';
          const row = visibleComparisonRows[items[0].dataIndex];
          return [
            `<strong>${row.label}</strong>`,
            `${items[0].marker} State Win | Threshold Exit: <b>${row.state_win_rate_given_exit_pct}%</b>`,
            `${items[1].marker} State Win | No Exit: <b>${row.state_win_rate_given_no_exit_pct}%</b>`,
            `Risk Difference: <b>+${row.risk_difference_pp} pp</b> · OR = <b>${formatOr(row.odds_ratio)}</b> (p ${formatPValue(row.p_value)})`,
          ].join('<br/>');
        },
      },
      legend: { top: 0, left: 0 },
      grid: { left: 12, right: 20, top: 38, bottom: 16, containLabel: true },
      xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
      yAxis: {
        type: 'category',
        inverse: true,
        data: labels,
        axisLabel: { width: 175, overflow: 'truncate' },
      },
      series: [
        {
          name: 'State Win % (Threshold Exit)',
          type: 'bar',
          barGap: '15%',
          barMaxWidth: 16,
          itemStyle: { color: colors.thresholdExit },
          data: visibleComparisonRows.map((r) => r.state_win_rate_given_exit_pct),
        },
        {
          name: 'State Win % (No Exit / Merits)',
          type: 'bar',
          barMaxWidth: 16,
          itemStyle: { color: colors.meritsBalancing },
          data: visibleComparisonRows.map((r) => r.state_win_rate_given_no_exit_pct),
        },
      ],
    };
  }, [visibleComparisonRows, colors]);

  /* ---- Chart 3: Pre- vs Post-2017 Puttaswamy Citation & Autonomy Surge ---- */
  const citationSurgeOption = useMemo<EChartsOption>(() => {
    if (!data) return {};
    const cs = data.puttaswamy_paradox.citation_surge;
    const items = [
      {
        label: 'Pooled Unique\n(Puttaswamy Cite)',
        pre: cs.Pooled_Longitudinal_Unique.puttaswamy.rate2,
        post: cs.Pooled_Longitudinal_Unique.puttaswamy.rate1,
        p: cs.Pooled_Longitudinal_Unique.puttaswamy.fisher_p,
      },
      {
        label: 'SER Core\n(Speech/Privacy)',
        pre: cs.SER_Core_Speech_Privacy.puttaswamy.rate2,
        post: cs.SER_Core_Speech_Privacy.puttaswamy.rate1,
        p: cs.SER_Core_Speech_Privacy.puttaswamy.fisher_p,
      },
      {
        label: 'SER Non-Core\n(Welfare/Funding)',
        pre: cs.SER_NonCore_Funding.puttaswamy.rate2,
        post: cs.SER_NonCore_Funding.puttaswamy.rate1,
        p: cs.SER_NonCore_Funding.puttaswamy.fisher_p,
      },
      {
        label: 'ERP Judgments\n(Puttaswamy Cite)',
        pre: cs.ERP_Judgments.puttaswamy.rate2,
        post: cs.ERP_Judgments.puttaswamy.rate1,
        p: cs.ERP_Judgments.puttaswamy.fisher_p,
      },
      {
        label: 'ERP Claims\n(Autonomy Frame)',
        pre: cs.ERP_Claim_Level_Autonomy.autonomy_surge_post_vs_pre.rate2,
        post: cs.ERP_Claim_Level_Autonomy.autonomy_surge_post_vs_pre.rate1,
        p: cs.ERP_Claim_Level_Autonomy.autonomy_surge_post_vs_pre.fisher_p,
      },
      {
        label: 'Exec Prerogative\n(Puttaswamy Cite)',
        pre: cs.EC_Executive_Prerogative.puttaswamy.rate2,
        post: cs.EC_Executive_Prerogative.puttaswamy.rate1,
        p: cs.EC_Executive_Prerogative.puttaswamy.fisher_p,
      },
    ];

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = params as Array<{ dataIndex: number; marker: string; seriesName: string; value: number }>;
          if (!arr.length) return '';
          const it = items[arr[0].dataIndex];
          return [
            `<strong>${it.label.replace('\n', ' ')}</strong>`,
            `${arr[0].marker} Pre-2017: <b>${it.pre.toFixed(1)}%</b>`,
            `${arr[1].marker} Post-2017: <b>${it.post.toFixed(1)}%</b>`,
            `Fisher p: <b>${formatPValue(it.p)}</b>`,
          ].join('<br/>');
        },
      },
      legend: { top: 0, left: 0 },
      grid: { left: 10, right: 16, top: 38, bottom: 20, containLabel: true },
      xAxis: {
        type: 'category',
        data: items.map((i) => i.label),
        axisLabel: { fontSize: 11, interval: 0 },
      },
      yAxis: { type: 'value', max: 70, axisLabel: { formatter: '{value}%' } },
      series: [
        {
          name: 'Pre-Aug 2017',
          type: 'bar',
          barMaxWidth: 22,
          itemStyle: { color: colors.muted },
          data: items.map((i) => Number(i.pre.toFixed(1))),
        },
        {
          name: 'Post-Aug 2017',
          type: 'bar',
          barMaxWidth: 22,
          itemStyle: { color: colors.meritsBalancing },
          data: items.map((i) => Number(i.post.toFixed(1))),
        },
      ],
    };
  }, [data, colors]);

  /* ---- Chart 4: Substantive Outcomes & Evidentiary Teeth ---- */
  const substantiveTeethOption = useMemo<EChartsOption>(() => {
    if (!data) return {};
    const bench = data.puttaswamy_paradox.ser_and_erp_benchmarks;
    const dedup = data.puttaswamy_paradox.core_vs_noncore.dedup_constitutional;
    const h2h = data.puttaswamy_paradox.core_vs_noncore.SER_head_to_head_putt_or_md;

    const categories = [
      'SER Strict Evid (evid=2)\nSA Grootboom vs India Putt.',
      'SER Head-to-Head\nCore vs Non-Core Strict Evid',
      'Proportionality Invoked\nCore vs Non-Core Citizen Win',
      'ERP Autonomy Claims\nPre-2017 vs Post-2017 Protected',
    ];
    const strongVals = [
      bench.sa_grootboom_strict_evid.pct,
      Number(h2h.strict_evidentiary_demand.rate1.toFixed(1)),
      Number(dedup.proportionality_text.pro_rights.rate1.toFixed(1)),
      bench.erp_autonomy_protection_pre_pct,
    ];
    const weakVals = [
      bench.ser_puttaswamy_strict_evid.pct,
      Number(h2h.strict_evidentiary_demand.rate2.toFixed(1)),
      Number(dedup.proportionality_text.pro_rights.rate2.toFixed(1)),
      bench.erp_autonomy_protection_post_pct,
    ];
    const notes = [
      `SA Grootboom/TAC 34.8% (8/23) vs India Puttaswamy/MD 5.0% (1/20), p = ${formatPValue(bench.sa_grootboom_strict_evid.fisher_p)}`,
      `Core Speech/Privacy 33.3% (10/30) vs SER Non-Core 5.0% (1/20), p = ${formatPValue(h2h.strict_evidentiary_demand.fisher_p)}`,
      `Core 43.1% (22/51) vs Non-Core 12.2% (6/49), OR = 5.44, p = ${formatPValue(dedup.proportionality_text.pro_rights.fisher_p)}`,
      `Pre-2017 47.6% (10/21) vs Post-2017 22.6% (7/31), p = ${formatPValue(bench.erp_autonomy_protection_fisher_p)}`,
    ];

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = params as Array<{ dataIndex: number }>;
          if (!arr.length) return '';
          return `<strong>${categories[arr[0].dataIndex].replace('\n', ' — ')}</strong><br/>${notes[arr[0].dataIndex]}`;
        },
      },
      legend: { top: 0, left: 0 },
      grid: { left: 10, right: 16, top: 38, bottom: 20, containLabel: true },
      xAxis: {
        type: 'category',
        data: categories,
        axisLabel: { fontSize: 11, interval: 0 },
      },
      yAxis: { type: 'value', max: 55, axisLabel: { formatter: '{value}%' } },
      series: [
        {
          name: 'Benchmark / Core / Pre-2017',
          type: 'bar',
          barMaxWidth: 26,
          itemStyle: { color: colors.petitioner },
          data: strongVals,
        },
        {
          name: 'India Non-Core / Post-2017',
          type: 'bar',
          barMaxWidth: 26,
          itemStyle: { color: colors.thresholdExit },
          data: weakVals,
        },
      ],
    };
  }, [data, colors]);

  /* ---- Chart 5: 4-Prong Proportionality Completion Audit ---- */
  const fourProngOption = useMemo<EChartsOption>(() => {
    if (!data) return {};
    const group =
      prongDataset === 'dedup'
        ? data.puttaswamy_paradox.four_prong_audit.dedup_constitutional.puttaswamy_or_md
        : data.puttaswamy_paradox.four_prong_audit.stacked_constitutional.puttaswamy_or_md;

    const prongs = [
      { label: 'Prong 1:\nLegitimate Aim', stat: group.prong1_legitimate_aim },
      { label: 'Prong 2:\nSuitability', stat: group.prong2_suitability },
      { label: 'Prong 3:\nNecessity / LRM', stat: group.prong3_necessity_lrm },
      { label: 'Prong 4:\nBalancing', stat: group.prong4_balancing },
      { label: 'All 4 Prongs\nCompleted', stat: group.all_four_prongs },
    ];

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = params as Array<{ dataIndex: number; marker: string }>;
          if (!arr.length) return '';
          const p = prongs[arr[0].dataIndex];
          return [
            `<strong>${p.label.replace('\n', ' ')}</strong>`,
            `Core (Speech/Privacy): <b>${p.stat.rate1.toFixed(1)}%</b> (${p.stat.k1}/${p.stat.n1})`,
            `Non-Core (SER/ERP/Periph/Exec): <b>${p.stat.rate2.toFixed(1)}%</b> (${p.stat.k2}/${p.stat.n2})`,
            `Gap: <b>+${p.stat.rd_pp.toFixed(1)} pp</b> · OR = <b>${formatOr(p.stat.odds_ratio)}</b> · Fisher p = <b>${formatPValue(p.stat.fisher_p)}</b>`,
          ].join('<br/>');
        },
      },
      legend: { top: 0, left: 0 },
      grid: { left: 10, right: 16, top: 38, bottom: 20, containLabel: true },
      xAxis: {
        type: 'category',
        data: prongs.map((p) => p.label),
        axisLabel: { fontSize: 11, interval: 0 },
      },
      yAxis: { type: 'value', max: 90, axisLabel: { formatter: '{value}%' } },
      series: [
        {
          name: `Core Speech/Privacy (n=${group.n_core})`,
          type: 'bar',
          barMaxWidth: 28,
          itemStyle: { color: colors.meritsBalancing },
          data: prongs.map((p) => Number(p.stat.rate1.toFixed(1))),
        },
        {
          name: `Non-Core Domains (n=${group.n_noncore})`,
          type: 'bar',
          barMaxWidth: 28,
          itemStyle: { color: colors.thresholdExit },
          data: prongs.map((p) => Number(p.stat.rate2.toFixed(1))),
        },
      ],
    };
  }, [data, prongDataset, colors]);

  if (error) {
    return (
      <div className="editorial-card p-6 text-sm" style={{ color: 'var(--accent-crimson)' }}>
        Failed to load `data/threshold_puttaswamy.json`: {error}
      </div>
    );
  }

  if (!data || !activeRow) {
    return (
      <div className="editorial-card p-8 text-sm" style={{ color: 'var(--ink-secondary)' }}>
        Loading threshold-avoidance and <em>Puttaswamy</em> proportionality datasets…
      </div>
    );
  }

  const tierAMh = data.threshold_avoidance.pooled_models.mantel_haenszel_tier_a;
  const tierALpm = data.threshold_avoidance.pooled_models.lpm_fe_tier_a;
  const erpExo = data.threshold_avoidance.exogenous_gates.ERP_decided_355;
  const logitPro = data.puttaswamy_paradox.core_vs_noncore.clustered_logit.pro_rights_putt_stacked;
  const logitStrict = data.puttaswamy_paradox.core_vs_noncore.clustered_logit.strict_scrutiny_putt_stacked;
  const nonCoreProCoef = logitPro.coefficients.find((c) => c.term === 'puttaswamy_cited');
  const nonCoreStrictCoef = logitStrict.coefficients.find((c) => c.term === 'puttaswamy_cited');
  const coreInteractCoef = logitStrict.coefficients.find((c) => c.term === 'puttaswamy_cited_x_is_core');
  const activeProngGroup =
    prongDataset === 'dedup'
      ? data.puttaswamy_paradox.four_prong_audit.dedup_constitutional.puttaswamy_or_md
      : data.puttaswamy_paradox.four_prong_audit.stacked_constitutional.puttaswamy_or_md;

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border-hairline)' }}>
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-oxford)' }}>
            Section 2.4 · Papers 1, 2, 3, 4, 7 &amp; Wave-3 Cross-Paper Studies 11 &amp; 13
          </p>
          <h1 className="font-serif-display mt-1 text-2xl font-semibold sm:text-3xl">
            Threshold-Avoidance &amp; The <em>Puttaswamy</em> Paradox
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Across {data.threshold_avoidance.corpus_summary.total_observations.toLocaleString()} observations (
            {data.threshold_avoidance.corpus_summary.total_unique_clusters} unique case clusters), more than half of all State victories occur before merits balancing. Post-2017 <em>Puttaswamy</em> citations surged across domains, yet four-prong proportionality completion collapses outside the speech and privacy core.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              openPdfDrawer({
                title: 'Paper 11: Unified Theory of Threshold Avoidance',
                subtitle: 'Cross-paper synthesis (N = 1,531 observations, 876 clusters)',
                pdfUrl: assetUrl('downloads/p11_threshold_main.pdf'),
                csvUrl: assetUrl('downloads/p11_threshold_harmonized.csv'),
                studyId: 'p11_threshold',
              })
            }
            className="inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--ink-primary)',
            }}
          >
            <FileText className="h-3.5 w-3.5" />
            Paper 11 PDF
          </button>
          <button
            type="button"
            onClick={() =>
              openPdfDrawer({
                title: 'Paper 13: The Puttaswamy Paradox',
                subtitle: '937 domain records, 875 unique judgments, 4-prong audit',
                pdfUrl: assetUrl('downloads/p13_puttaswamy_main.pdf'),
                csvUrl: assetUrl('downloads/p13_puttaswamy_pooled.csv'),
                studyId: 'p13_puttaswamy',
              })
            }
            className="inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--ink-primary)',
            }}
          >
            <FileText className="h-3.5 w-3.5" />
            Paper 13 PDF
          </button>
          <button
            type="button"
            onClick={() => navigateToView('cases')}
            className="inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--accent-oxford)' }}
          >
            Inspect Primary Cases
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* =====================================================================
          PART 1: THRESHOLD-AVOIDANCE COMPARATOR
         ===================================================================== */}
      <section className="space-y-4">
        <div className="editorial-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-display text-lg font-semibold">
                1. Cross-Domain Threshold-Avoidance Pathways
              </h2>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Select a constitutional domain and toggle causal transparency tiers to separate exogenous framing gates from outcome-coupled channels.
              </p>
            </div>

            {/* Causal Transparency Toggle */}
            <div
              className="inline-flex rounded border p-0.5 text-xs"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }}
              role="group"
              aria-label="Causal Transparency Toggle"
            >
              {[
                { id: 'all' as const, label: 'All Tiers' },
                { id: 'tier_a' as const, label: 'Tier A: Exogenous Gates' },
                { id: 'tier_b' as const, label: 'Tier B: Outcome-Coupled' },
              ].map((t) => {
                const active = causalTier === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setCausalTier(t.id);
                      if (t.id === 'tier_a' && !['POOLED_ALL4', 'SER', 'ERP'].includes(selectedDomain)) {
                        setSelectedDomain('POOLED_ALL4');
                      } else if (t.id === 'tier_b' && !['POOLED_ALL4', 'UAPA', 'CP', 'EXEC'].includes(selectedDomain)) {
                        setSelectedDomain('POOLED_ALL4');
                      }
                    }}
                    className="rounded px-2.5 py-1 font-medium transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-oxford)' : 'transparent',
                      color: active ? '#FFFFFF' : 'var(--ink-secondary)',
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Domain Selector Pills */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {DOMAIN_BUTTONS.filter((btn) => {
              if (causalTier === 'tier_a') return btn.tier === 'pooled' || btn.tier === 'exogenous_framing';
              if (causalTier === 'tier_b') return btn.tier === 'pooled' || btn.tier === 'outcome_coupled';
              return true;
            }).map((btn) => {
              const isSelected = selectedDomain === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setSelectedDomain(btn.key)}
                  className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
                  style={{
                    borderColor: isSelected ? 'var(--accent-oxford)' : 'var(--border-hairline)',
                    backgroundColor: isSelected ? 'var(--accent-oxford-soft)' : 'var(--bg-surface)',
                    color: isSelected ? 'var(--accent-oxford)' : 'var(--ink-secondary)',
                  }}
                >
                  {btn.key === 'POOLED_ALL4' && causalTier === 'tier_a'
                    ? 'Pooled Tier A (SER + ERP)'
                    : btn.key === 'POOLED_ALL4' && causalTier === 'tier_b'
                      ? 'Pooled Tier B (UAPA + CP)'
                      : btn.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Causal Transparency Callout Banner */}
          <div
            className="mt-3 flex items-start gap-2.5 rounded border px-3.5 py-2.5 text-xs"
            style={{
              borderColor:
                activeRow.tier === 'outcome_coupled' ? 'var(--accent-amber)' : 'var(--accent-teal)',
              backgroundColor:
                activeRow.tier === 'outcome_coupled'
                  ? 'var(--accent-amber-soft)'
                  : 'var(--accent-teal-soft)',
              color: 'var(--ink-primary)',
            }}
          >
            {activeRow.tier === 'outcome_coupled' ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-amber)' }} />
            ) : (
              <Scale className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-teal)' }} />
            )}
            <div>
              {activeRow.tier === 'outcome_coupled' ? (
                <span>
                  <strong>Tier B (Outcome-Coupled Doctrinal Accounting):</strong> Strict <em>Watali</em> (98.0% denial) and Core-Periphery deferential scrutiny (100.0% State win) are closely coupled with the disposition itself. Treat these figures as descriptive accounting of how courts route State wins rather than exogenous causal estimates.
                </span>
              ) : (
                <span>
                  <strong>Tier A (Exogenous / Pre-Merits Framing Gates):</strong> Pooled SER + ERP Mantel-Haenszel OR ={' '}
                  <strong className="tabular-nums">{tierAMh.or_mh.toFixed(2)}</strong> [
                  {tierAMh.ci_95[0].toFixed(2)}, {tierAMh.ci_95[1].toFixed(2)}], clustered FE LPM ={' '}
                  <strong className="tabular-nums">+{(tierALpm.beta[1] * 100).toFixed(1)} pp</strong> (n={tierALpm.n}, {tierALpm.n_clusters} clusters). In decided ERP claims, exogenous non-obligatory scriptural framing predicts{' '}
                  <strong className="tabular-nums">+{(erpExo.source_non_obligatory_to_not_essential.rd * 100).toFixed(1)} pp</strong> non-essential rejections (p = {formatPValue(erpExo.source_non_obligatory_to_not_essential.fisher_p)}) and{' '}
                  <strong className="tabular-nums">+{(erpExo.source_non_obligatory_to_state_win.rd * 100).toFixed(1)} pp</strong> State wins.
                </span>
              )}
            </div>
          </div>

          {/* 4 KPI Tiles for Selected Domain */}
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="editorial-surface p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                State Wins via Threshold Exit
              </div>
              <div className="mt-1 font-serif-display text-2xl font-semibold tabular-nums" style={{ color: 'var(--accent-crimson)' }}>
                {activeRow.share_state_wins_via_threshold_pct.toFixed(1)}%
              </div>
              <div className="mt-0.5 text-xs tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                {activeRow.state_win_via_threshold}/{activeRow.state_wins} State wins · 95% CI [{activeRow.h1_ci_low}%, {activeRow.h1_ci_high}%]
              </div>
            </div>

            <div className="editorial-surface p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                State Win % | Threshold Exit
              </div>
              <div className="mt-1 font-serif-display text-2xl font-semibold tabular-nums">
                {activeRow.state_win_rate_given_exit_pct.toFixed(1)}%
              </div>
              <div className="mt-0.5 text-xs tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                vs. {activeRow.state_win_rate_given_no_exit_pct.toFixed(1)}% without exit (+{activeRow.risk_difference_pp.toFixed(1)} pp)
              </div>
            </div>

            <div className="editorial-surface p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                Odds Ratio &amp; Fisher p
              </div>
              <div className="mt-1 font-serif-display text-2xl font-semibold tabular-nums" style={{ color: 'var(--accent-oxford)' }}>
                {formatOr(activeRow.odds_ratio)}
              </div>
              <div className="mt-0.5 text-xs tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                p {formatPValue(activeRow.p_value)}
              </div>
            </div>

            <div className="editorial-surface p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                Sample Split (n = {activeRow.n.toLocaleString()})
              </div>
              <div className="mt-1 font-serif-display text-2xl font-semibold tabular-nums" style={{ color: 'var(--accent-teal)' }}>
                {activeRow.petitioner_wins.toLocaleString()}
              </div>
              <div className="mt-0.5 text-xs tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                Petitioner wins · {activeRow.state_win_via_merits} State merits wins
              </div>
            </div>
          </div>
        </div>

        {/* Two Side-by-Side Threshold Charts */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="editorial-card p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif-display text-base font-semibold">
                  Outcome Pathway Decomposition
                </h3>
                <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                  {pathwayMode === 'sankey'
                    ? `Case flow for ${activeRow.label} (n = ${activeRow.n})`
                    : 'Share of all cases ending in Petitioner Win, Threshold Exit State Win, or Merits Balancing State Win'}
                </p>
              </div>
              <div
                className="inline-flex rounded border p-0.5 text-xs"
                style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }}
              >
                <button
                  type="button"
                  onClick={() => setPathwayMode('stacked')}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 font-medium"
                  style={{
                    backgroundColor: pathwayMode === 'stacked' ? 'var(--accent-oxford)' : 'transparent',
                    color: pathwayMode === 'stacked' ? '#FFFFFF' : 'var(--ink-secondary)',
                  }}
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  Stacked
                </button>
                <button
                  type="button"
                  onClick={() => setPathwayMode('sankey')}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 font-medium"
                  style={{
                    backgroundColor: pathwayMode === 'sankey' ? 'var(--accent-oxford)' : 'transparent',
                    color: pathwayMode === 'sankey' ? '#FFFFFF' : 'var(--ink-secondary)',
                  }}
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  Sankey
                </button>
              </div>
            </div>
            <EChartBox
              option={pathwayOption}
              height={320}
              ariaLabel="Outcome pathway decomposition across threshold exits and merits balancing"
            />
          </div>

          <div className="editorial-card p-4">
            <div className="mb-2">
              <h3 className="font-serif-display text-base font-semibold">
                State Win Premium: Threshold Exit vs. Merits Balancing
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Probability of State victory conditioned on whether the court invokes a threshold exit gate.
              </p>
            </div>
            <EChartBox
              option={premiumOption}
              height={320}
              ariaLabel="State win probability with and without threshold exit"
            />
          </div>
        </div>
      </section>

      {/* =====================================================================
          PART 2: PRE- VS. POST-2017 PUTTASWAMY SPLIT PANEL
         ===================================================================== */}
      <section className="space-y-4">
        <div className="border-t pt-5" style={{ borderColor: 'var(--border-hairline)' }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-display text-xl font-semibold">
                2. Pre- vs. Post-2017 (<em>K.S. Puttaswamy</em>) Split Panel
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-secondary)' }}>
                Rhetorical adoption of <em>Puttaswamy</em> and autonomy framing surged after August 24, 2017, yet substantive outcomes and strict evidentiary scrutiny diverged sharply between the speech/privacy core and non-core domains.
              </p>
            </div>
            <div
              className="inline-flex rounded border p-0.5 text-xs"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }}
            >
              <button
                type="button"
                onClick={() => setProngDataset('dedup')}
                className="rounded px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: prongDataset === 'dedup' ? 'var(--accent-oxford)' : 'transparent',
                  color: prongDataset === 'dedup' ? '#FFFFFF' : 'var(--ink-secondary)',
                }}
              >
                Deduplicated Unique (n=83)
              </button>
              <button
                type="button"
                onClick={() => setProngDataset('stacked')}
                className="rounded px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: prongDataset === 'stacked' ? 'var(--accent-oxford)' : 'transparent',
                  color: prongDataset === 'stacked' ? '#FFFFFF' : 'var(--ink-secondary)',
                }}
              >
                Stacked Corpus (n=98)
              </button>
            </div>
          </div>

          {/* Clustered FE Logit Headline Strip */}
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="editorial-surface p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                Non-Core Puttaswamy → Pro-Rights OR
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-serif-display text-xl font-semibold tabular-nums" style={{ color: 'var(--accent-crimson)' }}>
                  {nonCoreProCoef ? nonCoreProCoef.odds_ratio.toFixed(3) : '0.466'}
                </span>
                <span className="text-xs tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                  (p = {formatPValue(nonCoreProCoef?.p)}, N={logitPro.n_obs})
                </span>
              </div>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Clustered FE logit across {logitPro.n_clusters} unique judgment clusters.
              </p>
            </div>

            <div className="editorial-surface p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                Non-Core Puttaswamy → Strict Scrutiny OR
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-serif-display text-xl font-semibold tabular-nums" style={{ color: 'var(--accent-crimson)' }}>
                  {nonCoreStrictCoef ? nonCoreStrictCoef.odds_ratio.toFixed(3) : '0.319'}
                </span>
                <span className="text-xs tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                  (p = {formatPValue(nonCoreStrictCoef?.p)})
                </span>
              </div>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Core × Puttaswamy interaction OR ={' '}
                <strong className="tabular-nums">{coreInteractCoef?.odds_ratio.toFixed(3)}</strong> (p = {formatPValue(coreInteractCoef?.p)}).
              </p>
            </div>

            <div className="editorial-surface p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                4-Prong Proportionality Completion
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-serif-display text-xl font-semibold tabular-nums" style={{ color: 'var(--accent-oxford)' }}>
                  {activeProngGroup.all_four_prongs.rate1.toFixed(1)}% Core
                </span>
                <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--accent-crimson)' }}>
                  vs. {activeProngGroup.all_four_prongs.rate2.toFixed(1)}% Non-Core
                </span>
              </div>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Fisher p = {formatPValue(activeProngGroup.all_four_prongs.fisher_p)} · {(100 - activeProngGroup.prong3_necessity_lrm.rate2).toFixed(1)}% of Non-Core omit LRM.
              </p>
            </div>
          </div>
        </div>

        {/* Left & Right Pre/Post-2017 Split Charts */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="editorial-card p-4">
            <h3 className="font-serif-display text-base font-semibold">
              Citation &amp; Autonomy-Framing Surge (Pre- vs. Post-2017)
            </h3>
            <p className="mb-2 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              Pooled longitudinal <em>Puttaswamy</em> citations jumped from 1.0% to 17.2% (p &lt; 0.0001); ERP autonomy framing rose 4.8x.
            </p>
            <EChartBox
              option={citationSurgeOption}
              height={320}
              ariaLabel="Pre-2017 versus Post-2017 Puttaswamy citation and autonomy framing surge"
            />
          </div>

          <div className="editorial-card p-4">
            <h3 className="font-serif-display text-base font-semibold">
              Substantive Outcomes &amp; Evidentiary Teeth Gap
            </h3>
            <p className="mb-2 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              SER strict evidence (5.0% vs. SA <em>Grootboom</em> 34.8%), Core vs. Non-Core wins (43.1% vs. 12.2%), and ERP autonomy protection drop.
            </p>
            <EChartBox
              option={substantiveTeethOption}
              height={320}
              ariaLabel="Substantive outcomes and evidentiary scrutiny benchmarks"
            />
          </div>
        </div>

        {/* 4-Prong Proportionality Audit Chart + Domain Breakdown Table */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="editorial-card p-4 xl:col-span-7">
            <div className="mb-2 flex items-start justify-between gap-2">
              <div>
                <h3 className="font-serif-display text-base font-semibold">
                  Four-Prong Proportionality Completion Audit (Core vs. Non-Core)
                </h3>
                <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                  Mean prongs applied: <strong className="tabular-nums">{activeProngGroup.mean_prongs_core.toFixed(2)}</strong> in Core vs.{' '}
                  <strong className="tabular-nums">{activeProngGroup.mean_prongs_noncore.toFixed(2)}</strong> in Non-Core.
                </p>
              </div>
              <ShieldAlert className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-crimson)' }} />
            </div>
            <EChartBox
              option={fourProngOption}
              height={310}
              ariaLabel="Four-prong proportionality completion audit comparing Core and Non-Core domains"
            />
          </div>

          <div className="editorial-card p-4 xl:col-span-5">
            <h3 className="font-serif-display text-base font-semibold">
              Prong Completion by Constitutional Domain
            </h3>
            <p className="mb-3 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              Judgments citing <em>Puttaswamy</em> or <em>Modern Dental</em> audited deterministically across all 4 prongs.
            </p>
            <div className="table-wrapper" tabIndex={0}>
              <table className="editorial-table">
                <thead>
                  <tr>
                    <th scope="col">Domain</th>
                    <th scope="col">n</th>
                    <th scope="col">Aim</th>
                    <th scope="col">Suit.</th>
                    <th scope="col">LRM</th>
                    <th scope="col">Bal.</th>
                    <th scope="col">All 4</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(data.puttaswamy_paradox.four_prong_audit.by_domain_putt_or_md).map(
                    ([domKey, row]) => (
                      <tr key={domKey}>
                        <th scope="row" className="text-xs">
                          {domKey
                            .replace('Core_Speech_Privacy_Gender', 'Core: Speech / Privacy')
                            .replace('NonCore_SER', 'Non-Core: SER')
                            .replace('NonCore_ERP', 'Non-Core: ERP')
                            .replace('NonCore_Periphery', 'Non-Core: Periphery')
                            .replace('NonCore_ExecPrerog', 'Non-Core: Exec Prerog.')}
                        </th>
                        <td className="tabular-nums">{row.n}</td>
                        <td className="tabular-nums">{row.p1_pct.toFixed(0)}%</td>
                        <td className="tabular-nums">{row.p2_pct.toFixed(0)}%</td>
                        <td className="tabular-nums">{row.p3_lrm_pct.toFixed(0)}%</td>
                        <td className="tabular-nums">{row.p4_bal_pct.toFixed(0)}%</td>
                        <td
                          className="font-semibold tabular-nums"
                          style={{
                            color:
                              row.all4_pct >= 25
                                ? 'var(--accent-teal)'
                                : row.all4_pct <= 5
                                  ? 'var(--accent-crimson)'
                                  : 'var(--ink-primary)',
                          }}
                        >
                          {row.all4_pct.toFixed(1)}%
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DoctrinesView;
