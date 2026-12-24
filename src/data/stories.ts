export type StoryTheme =
  | 'Liberty & Security'
  | 'Court Institutions'
  | 'Rights & Religion'
  | 'Legal Scholarship';

export type VisualType =
  | 'comparison-bars'
  | 'timeline-line'
  | 'split-proportion'
  | 'multi-metric';

export interface VisualBarItem {
  label: string;
  value: number;
  displayValue: string;
  sublabel?: string;
  highlight?: boolean;
  color?: string;
}

export interface TimelinePoint {
  label: string;
  value: number;
  displayValue: string;
  note?: string;
}

export interface SplitItem {
  label: string;
  percent: number;
  countLabel: string;
  color: string;
  description: string;
}

export interface MetricView {
  tabLabel: string;
  caption: string;
  items: VisualBarItem[];
}

export interface StoryDownload {
  label: string;
  path: string;
}

export interface StoryChapter {
  slug: string;
  studyId: string;
  issueNumber: string;
  theme: StoryTheme;
  accentColor: string;
  era: string;
  sampleLabel: string;
  title: string;
  subtitle: string;
  oneLineHook: string;
  heroStat: {
    value: string;
    label: string;
  };
  threeStats: Array<{
    value: string;
    label: string;
    detail: string;
  }>;
  whatWeLookedAt: string;
  whatWeFound: string;
  whyItMatters: string;
  honestCaveat: string;
  visualType: VisualType;
  visualTitle: string;
  visualSubtitle: string;
  visualData: {
    bars?: VisualBarItem[];
    timeline?: TimelinePoint[];
    splits?: SplitItem[];
    metricViews?: MetricView[];
    footnote?: string;
  };
  pdfPath: string;
  csvDownloads: StoryDownload[];
  researchMethodNote: string;
  explorerTab: 'timeline' | 'high-courts' | 'judges' | 'scholarship' | 'cases';
}

export const STORY_THEMES: StoryTheme[] = [
  'Liberty & Security',
  'Court Institutions',
  'Rights & Religion',
  'Legal Scholarship',
];

export const STORIES: StoryChapter[] = [
  {
    slug: 'ser-deference',
    studyId: 'p01_ser',
    issueNumber: '01',
    theme: 'Rights & Religion',
    accentColor: '#264B44',
    era: '2006 to 2026',
    sampleLabel: '229 judgments',
    title: 'When Courts Take the State at Its Word on Basic Rights',
    subtitle: 'Comparing housing, health, and welfare rulings in India against South Africa\'s Constitutional Court.',
    oneLineHook: 'Indian courts accept government claims without asking for proof four times as often as South Africa\'s top court.',
    heroStat: {
      value: '4x',
      label: 'more likely to defer without evidence',
    },
    threeStats: [
      {
        value: '20.0%',
        label: 'Indian rulings with zero proof demanded',
        detail: 'Compared with 5.0% in South Africa\'s Constitutional Court',
      },
      {
        value: '85.0%',
        label: 'Government win rate after reframing',
        detail: 'When a constitutional right is recast as mere policy',
      },
      {
        value: '229',
        label: 'Judgments audited across two countries',
        detail: 'Housing, livelihood, food, and healthcare disputes',
      },
    ],
    whatWeLookedAt:
      'We read 229 constitutional judgments on socio-economic rights like housing, healthcare, food, and livelihoods across Indian High Courts, the Supreme Court of India, and the Constitutional Court of South Africa between 2006 and 2026.',
    whatWeFound:
      'In one out of five Indian socio-economic cases, judges accepted the government\'s defence without requiring a single piece of supporting evidence, compared to just one in twenty in South Africa. High Courts drove this pattern most sharply. Even more decisive was a quiet threshold move: whenever an Indian court reframed a citizen\'s right as a policy privilege or administrative discretion, the government won 85% of the time.',
    whyItMatters:
      'India\'s courts are celebrated worldwide for reading housing, health, and food into the right to life. Yet grand constitutional promises mean little if officials can defeat them in court without showing their homework.',
    honestCaveat:
      'When we double-checked our readings across three independent coding models, the apparent gap in explicit "budget shortage" excuses disappeared. The real gap is not about money: it is about whether courts ask for evidence at all.',
    visualType: 'comparison-bars',
    visualTitle: 'How often courts side with the State without asking for evidence',
    visualSubtitle: 'Share of socio-economic rights rulings decided with zero evidentiary demand on the government.',
    visualData: {
      bars: [
        {
          label: 'Indian High Courts',
          value: 21.9,
          displayValue: '21.9%',
          sublabel: 'Highest rate of unverified deference',
          highlight: true,
          color: '#C43E29',
        },
        {
          label: 'All Indian Courts Combined',
          value: 20.0,
          displayValue: '20.0%',
          sublabel: 'Four times South Africa\'s rate',
          color: '#B3882A',
        },
        {
          label: 'Supreme Court of India',
          value: 11.5,
          displayValue: '11.5%',
          sublabel: 'More demanding than High Courts, still double SA',
          color: '#2D3B5E',
        },
        {
          label: 'South Africa Constitutional Court',
          value: 5.0,
          displayValue: '5.0%',
          sublabel: 'Routine demand for record-backed justification',
          color: '#264B44',
        },
      ],
      footnote: 'Based on 229 consensus-coded judgments from 2006 to 2026.',
    },
    pdfPath: 'downloads/p01_ser_main.pdf',
    csvDownloads: [
      { label: 'Socio-Economic Rights Dataset (229 Judgments)', path: 'downloads/p01_ser_cases_consensus_229.csv' },
    ],
    researchMethodNote:
      'Coded by a three-model ensemble with full consensus reconciliation across 229 Indian and South African judgments.',
    explorerTab: 'cases',
  },
  {
    slug: 'erp-asymmetry',
    studyId: 'p02_erp',
    issueNumber: '02',
    theme: 'Rights & Religion',
    accentColor: '#B3882A',
    era: '1950 to 2026',
    sampleLabel: '828 religious claims',
    title: 'Command Over Choice: How Courts Decide What Counts as Religion',
    subtitle: 'Seven decades of India\'s Essential Religious Practices test across 828 practice claims.',
    oneLineHook: 'Judges protect mandatory religious commands nearly three times as often as voluntary personal faith.',
    heroStat: {
      value: '45.9% vs 16.2%',
      label: 'mandatory vs voluntary practices protected',
    },
    threeStats: [
      {
        value: '45.9%',
        label: 'Mandatory rituals deemed essential',
        detail: 'Compared to only 16.2% for voluntary practices',
      },
      {
        value: '75.0%',
        label: 'Individual challengers gated out',
        detail: 'Vs 45.0% when an organized religious group sues',
      },
      {
        value: '828',
        label: 'Religious practice claims tracked',
        detail: 'Spanning 196 judgments from 1950 to 2026',
      },
    ],
    whatWeLookedAt:
      'Under India\'s "essential religious practices" doctrine, judges step into the role of theologians to decide whether a ritual is core to a faith. We tracked 828 distinct religious practice claims across 196 Supreme Court and High Court cases since 1950.',
    whatWeFound:
      'Courts heavily reward strict obedience over personal choice. Practices framed as compulsory religious commands win constitutional protection 45.9% of the time, while optional or conscience-driven practices win only 16.2% of the time. Even more strikingly, individuals asserting personal religious freedom are subjected to the strict essentiality gate 75% of the time, compared to 45% for organized religious institutions.',
    whyItMatters:
      'When courts only protect practices that scripture supposedly mandates, they sideline individual conscience, minority sects, and evolving traditions in favor of rigid orthodoxy.',
    honestCaveat:
      'We audited famous historical landmarks closely, including correcting how trailing dissents were logged in the 2004 Ananda Marga ruling. Subtle judgments about how deeply a court engages with theology remain harder to measure than final outcomes.',
    visualType: 'multi-metric',
    visualTitle: 'Two hidden biases inside the Essential Religious Practices test',
    visualSubtitle: 'Switch views to see how mandatory commands and institutional power shape who wins protection.',
    visualData: {
      metricViews: [
        {
          tabLabel: 'Command vs Choice',
          caption: 'Share of claims ruled "essential" and granted constitutional protection.',
          items: [
            {
              label: 'Mandatory Religious Commands',
              value: 45.9,
              displayValue: '45.9%',
              sublabel: 'Framed as compulsory scriptural duties',
              highlight: true,
              color: '#B3882A',
            },
            {
              label: 'Voluntary / Conscience Practices',
              value: 16.2,
              displayValue: '16.2%',
              sublabel: 'Framed as optional or personal devotion',
              color: '#8A8175',
            },
          ],
        },
        {
          tabLabel: 'Individuals vs Institutions',
          caption: 'How often courts trigger the strict essentiality hurdle before weighing rights.',
          items: [
            {
              label: 'Individual Citizens',
              value: 75.0,
              displayValue: '75.0%',
              sublabel: 'Faced the essentiality gate in 3 out of 4 claims',
              highlight: true,
              color: '#C43E29',
            },
            {
              label: 'Organized Religious Denominations',
              value: 45.0,
              displayValue: '45.0%',
              sublabel: 'More likely to bypass the gate altogether',
              color: '#264B44',
            },
          ],
        },
      ],
      footnote: 'Across 828 practice claims in 196 judgments from 1950 to 2026.',
    },
    pdfPath: 'downloads/p02_erp_main.pdf',
    csvDownloads: [
      { label: 'Essential Religious Practices Claims (828 rows)', path: 'downloads/p02_erp_consensus.csv' },
    ],
    researchMethodNote:
      'Multi-lab coding ensemble with dedicated tie-breaking and manual verification of landmark constitutional rulings.',
    explorerTab: 'cases',
  },
  {
    slug: 'uapa-bail',
    studyId: 'p03_uapa',
    issueNumber: '03',
    theme: 'Liberty & Security',
    accentColor: '#C43E29',
    era: '2019 to 2026',
    sampleLabel: '136 bail orders',
    title: 'Justice by Geography: Inside India\'s Anti-Terror Bail Lottery',
    subtitle: 'How UAPA bail outcomes swing wildly depending on which courtroom and which legal rule a judge picks.',
    oneLineHook: 'Under strict reading of the anti-terror bail bar, 48 out of 49 accused were denied bail, yet Bombay granted 80% while Patna granted 25%.',
    heroStat: {
      value: '48 of 49',
      label: 'denied bail under strict review',
    },
    threeStats: [
      {
        value: '98.0%',
        label: 'Denial rate under strict Watali reading',
        detail: '48 of 49 denied; vs 93.9% granted when judges test the evidence',
      },
      {
        value: '80% vs 25%',
        label: 'Bombay vs Patna High Court',
        detail: 'Massive state-by-state divergence on the same national law',
      },
      {
        value: '43.8%',
        label: 'Still denied after 5+ years in jail',
        detail: 'Nearly half of long-detained undertrials kept behind bars',
      },
    ],
    whatWeLookedAt:
      'Under Section 43D(5) of India\'s anti-terror law (UAPA), bail is barred if police accusations look "prima facie true." We analyzed 136 decided bail orders (out of 189 total) across the Supreme Court and nine High Courts from 2019 to 2026.',
    whatWeFound:
      'Everything turns on a single fork in the road. When judges take the police chargesheet at face value (the strict Watali rule), 48 out of 49 accused lose bail. When judges actually examine whether the evidence holds up, 93.9% receive bail. Worse, geography acts like a lottery: Bombay High Court granted bail in 80% of cases and Gauhati in 76.9%, while Punjab & Haryana granted 28.6% and Patna just 25%. Even after five years in jail without trial, 43.8% of accused were still denied bail.',
    whyItMatters:
      'Personal liberty under a single national criminal statute should not depend on which state you are arrested in, or whether a bench chooses to read past the prosecution\'s cover sheet.',
    honestCaveat:
      'Many lawyers expected bail grants to collapse after the Supreme Court\'s 2024 Gurwinder Singh ruling. Once we accounted for case posture and court mix, that post-2024 drop became much smaller and less certain than headlines suggested.',
    visualType: 'comparison-bars',
    visualTitle: 'UAPA bail grant rates across Indian courts',
    visualSubtitle: 'Percentage of decided anti-terror bail petitions granted by court (courts with at least 10 decided orders).',
    visualData: {
      bars: [
        { label: 'Bombay High Court', value: 80.0, displayValue: '80.0%', sublabel: '12 of 15 granted', highlight: true, color: '#264B44' },
        { label: 'Gauhati High Court', value: 76.9, displayValue: '76.9%', sublabel: '10 of 13 granted', color: '#264B44' },
        { label: 'Supreme Court of India', value: 71.4, displayValue: '71.4%', sublabel: '10 of 14 granted', color: '#2D3B5E' },
        { label: 'Calcutta High Court', value: 50.0, displayValue: '50.0%', sublabel: '5 of 10 granted', color: '#B3882A' },
        { label: 'J&K and Ladakh High Court', value: 50.0, displayValue: '50.0%', sublabel: '5 of 10 granted', color: '#B3882A' },
        { label: 'Delhi High Court', value: 42.3, displayValue: '42.3%', sublabel: '11 of 26 granted', color: '#B3882A' },
        { label: 'Karnataka High Court', value: 37.5, displayValue: '37.5%', sublabel: '6 of 16 granted', color: '#C43E29' },
        { label: 'Punjab & Haryana High Court', value: 28.6, displayValue: '28.6%', sublabel: '4 of 14 granted', color: '#C43E29' },
        { label: 'Patna High Court', value: 25.0, displayValue: '25.0%', sublabel: '4 of 16 granted', highlight: true, color: '#C43E29' },
      ],
      footnote: 'Based on 136 decided UAPA Section 43D(5) bail orders from 2019 to 2026.',
    },
    pdfPath: 'downloads/p03_uapa_main.pdf',
    csvDownloads: [
      { label: 'UAPA Decided Bail Orders (136 rows)', path: 'downloads/p03_uapa_coded.csv' },
    ],
    researchMethodNote:
      'Combines 100 human-verified bail orders with a three-model inter-coder reliability check across 61 additional orders.',
    explorerTab: 'high-courts',
  },
  {
    slug: 'core-periphery',
    studyId: 'p04_core_periphery',
    issueNumber: '04',
    theme: 'Liberty & Security',
    accentColor: '#2D3B5E',
    era: '2019 to 2026',
    sampleLabel: '325 Supreme Court rulings',
    title: 'Two Standards of Scrutiny Inside the Same Supreme Court',
    subtitle: 'Testing whether the Supreme Court guards classic personal liberties fiercely while stepping back on national security.',
    oneLineHook: 'When the government wins in national security or executive-power cases, judges use soft, deferential scrutiny 92% of the time.',
    heroStat: {
      value: '92.2% vs 20.0%',
      label: 'soft scrutiny in security vs classic rights wins',
    },
    threeStats: [
      {
        value: '75.0%',
        label: 'Citizen wins in core rights cases',
        detail: 'Speech, privacy, and personal autonomy disputes',
      },
      {
        value: '44.4%',
        label: 'Citizen wins in executive-prerogative cases',
        detail: 'National security, borders, and high executive power',
      },
      {
        value: '325',
        label: 'Supreme Court judgments (749 judge votes)',
        detail: 'Audited between 2019 and 2026',
      },
    ],
    whatWeLookedAt:
      'Scholars often argue that India\'s Supreme Court is brave on everyday personal liberties (the "core") but timid when facing national security or central executive power (the "periphery"). We coded 325 Supreme Court judgments covering 749 individual judicial votes.',
    whatWeFound:
      'Looking at raw win-loss totals across the entire docket, core and periphery look surprisingly similar (52.9% vs 52.3%). The real divide hides inside how judges reason and which rights are at stake. In pure speech and privacy cases, citizens win 75.0% of the time, compared to 44.4% in executive-prerogative disputes. And whenever the State wins, judges rely on hands-off, deferential reasoning in 92.2% of periphery cases versus just 20.0% of core cases.',
    whyItMatters:
      'A court can maintain a strong overall pro-citizen batting average on routine disputes while quietly creating a zone of near-total deference wherever executive power is highest.',
    honestCaveat:
      'Our broad full-corpus test showed no overall gap until we separated pure rights cases from mixed dockets. That narrower comparison is an important exploratory discovery rather than a pre-registered verdict.',
    visualType: 'multi-metric',
    visualTitle: 'How the Supreme Court shifts gears between Core Rights and Executive Prerogative',
    visualSubtitle: 'Compare citizen win rates alongside how often judges use deferential reasoning when the State wins.',
    visualData: {
      metricViews: [
        {
          tabLabel: 'Deferential Scrutiny (State Wins)',
          caption: 'When the government wins, how often did the bench apply hands-off deference?',
          items: [
            {
              label: 'Periphery (Security & Prerogative)',
              value: 92.2,
              displayValue: '92.2%',
              sublabel: 'Overwhelming reliance on executive deference',
              highlight: true,
              color: '#C43E29',
            },
            {
              label: 'Core (Speech, Privacy & Liberty)',
              value: 20.0,
              displayValue: '20.0%',
              sublabel: 'State usually has to survive real scrutiny',
              color: '#264B44',
            },
          ],
        },
        {
          tabLabel: 'Citizen Win Rates',
          caption: 'Share of cases won by citizens across narrower rights vs prerogative dockets.',
          items: [
            {
              label: 'Core Rights (Speech & Privacy)',
              value: 75.0,
              displayValue: '75.0%',
              sublabel: 'Three in four citizens prevail',
              highlight: true,
              color: '#264B44',
            },
            {
              label: 'Executive Prerogative',
              value: 44.4,
              displayValue: '44.4%',
              sublabel: 'Sharp 30.6-point drop in citizen success',
              color: '#2D3B5E',
            },
          ],
        },
      ],
      footnote: 'Based on 325 Supreme Court judgments (749 judicial votes) from 2019 to 2026.',
    },
    pdfPath: 'downloads/p04_core_periphery_main.pdf',
    csvDownloads: [
      { label: 'Core-Periphery Coded Judgments (325 rows)', path: 'downloads/p04_core_periphery_coded.csv' },
    ],
    researchMethodNote:
      'Includes a blind 60-case human audit confirming near-perfect agreement on domain, outcome, and scrutiny level.',
    explorerTab: 'judges',
  },
  {
    slug: 'pil-pathology',
    studyId: 'p05_pil',
    issueNumber: '05',
    theme: 'Court Institutions',
    accentColor: '#B3882A',
    era: '1979 to 1995',
    sampleLabel: '118 PIL rulings',
    title: 'Was There Ever a Golden Age of Public Interest Litigation?',
    subtitle: 'Testing the famous claim that PIL began as a pure pro-poor tool before losing its procedural compass.',
    oneLineHook: 'Informal shortcuts were baked into PIL from day one: 99.2% of early cases lacked cross-examination, and 40.7% bound people never heard in court.',
    heroStat: {
      value: '99.2%',
      label: 'had zero cross-examination',
    },
    threeStats: [
      {
        value: '1.75 vs 1.48',
        label: 'Procedural shortcuts: Early vs Later',
        detail: '1979 to 1986 actually scored higher than 1987 to 1995',
      },
      {
        value: '55% → 29%',
        label: 'Drop in prison & labour petitions',
        detail: 'While environment & governance doubled from 23% to 48%',
      },
      {
        value: '118',
        label: 'Foundational PIL rulings audited',
        detail: 'Covering the birth of India\'s PIL movement (1979 to 1995)',
      },
    ],
    whatWeLookedAt:
      'Legal scholar Anuj Bhuwania famously argued that the procedural shortcuts of Public Interest Litigation (PIL) were present from its celebrated beginnings, not a late-1990s corruption. We audited 118 foundational Supreme Court PIL rulings from 1979 to 1995.',
    whatWeFound:
      'There was no procedurally innocent Golden Era. Between 1979 and 1986, PIL cases actually used slightly more procedural shortcuts (scoring 1.75 on our pathology scale) than between 1987 and 1995 (1.48). Across the entire period, 99.2% of PILs lacked cross-examination and 40.7% issued orders affecting people who were never notified. What truly changed was who benefited: prison and labour rights fell from 54.7% to 29.2% of the docket, while environment and governance cases surged from 22.6% to 47.7%.',
    whyItMatters:
      'When courts abandon adversarial guardrails for a noble cause, those exact same shortcuts stay on the books long after the court\'s priorities shift away from the poor.',
    honestCaveat:
      'Counting court-appointed expert committees alone (without friends of the court) showed a slight uptick from 30.2% to 35.4%, but the overall shortcut score clearly refutes the myth of a pristine early era.',
    visualType: 'comparison-bars',
    visualTitle: 'How the PIL docket shifted while procedural shortcuts stayed constant',
    visualSubtitle: 'Share of Supreme Court PIL judgments by primary subject matter across the two foundational eras.',
    visualData: {
      bars: [
        {
          label: 'Prison & Labour Rights (1979 to 1986)',
          value: 54.7,
          displayValue: '54.7%',
          sublabel: 'Majority of early PIL petitions',
          highlight: true,
          color: '#264B44',
        },
        {
          label: 'Prison & Labour Rights (1987 to 1995)',
          value: 29.2,
          displayValue: '29.2%',
          sublabel: 'Nearly cut in half within a decade',
          color: '#8A8175',
        },
        {
          label: 'Environment & Governance (1979 to 1986)',
          value: 22.6,
          displayValue: '22.6%',
          sublabel: 'Less than a quarter of early docket',
          color: '#B3882A',
        },
        {
          label: 'Environment & Governance (1987 to 1995)',
          value: 47.7,
          displayValue: '47.7%',
          sublabel: 'More than doubled to dominate PIL',
          highlight: true,
          color: '#C43E29',
        },
      ],
      footnote: 'Based on 118 foundational Supreme Court PIL judgments from 1979 to 1995.',
    },
    pdfPath: 'downloads/p05_pil_main.pdf',
    csvDownloads: [
      { label: 'Foundational PIL Coded Dataset (118 rows)', path: 'downloads/p05_pil_coded.csv' },
    ],
    researchMethodNote:
      'Verified with a blind 60-case stratified audit achieving full agreement on amicus appointments and continuing mandamus.',
    explorerTab: 'timeline',
  },
  {
    slug: 'art145-evasion',
    studyId: 'p06_art145',
    issueNumber: '06',
    theme: 'Court Institutions',
    accentColor: '#C43E29',
    era: '1950 to 2026',
    sampleLabel: '38,429 Supreme Court judgments',
    title: 'The Vanishing Constitution Bench',
    subtitle: 'A 76-year census of all 38,429 Supreme Court judgments reveals how five-judge benches quietly disappeared.',
    oneLineHook: 'In the 1950s, four in ten Supreme Court rulings came from five-judge Constitution Benches. Today, barely one in a hundred do.',
    heroStat: {
      value: '40.4% → 1.1%',
      label: 'collapse in Constitution Bench share',
    },
    threeStats: [
      {
        value: '37x',
        label: 'Drop in Constitution Bench share',
        detail: 'From 40.4% in the 1950s down to 1.1% in the 2020s',
      },
      {
        value: '0 of 50',
        label: 'Recent benches citing Article 145(3)',
        detail: 'Small benches decide 93.6% of rights writs without mentioning the rule',
      },
      {
        value: '6 years',
        label: 'Median wait for a Constitution Bench',
        detail: 'Up sixfold from just 1 year in the founding decade',
      },
    ],
    whatWeLookedAt:
      'Article 145(3) of India\'s Constitution requires at least five judges to decide any "substantial question of constitutional law." We ran a complete 76-year census of all 38,429 reported Supreme Court judgments from 1950 to 2026, plus a full-text audit of 50 recent 2025 to 2026 rulings.',
    whatWeFound:
      'The Constitution Bench has nearly vanished from daily Indian law. Its share of Supreme Court judgments collapsed 37-fold, from 40.4% in the 1950s to roughly 1.1% over the last three decades. Today, tiny two- and three-judge benches decide 93.6% of fundamental rights writs, and not a single one of the 50 recent rulings we audited even mentioned Article 145(3). Meanwhile, waiting times for a five-judge bench jumped sixfold, from 1 year to 6 years.',
    whyItMatters:
      'When two judges decide major constitutional disputes instead of five, the law fragments into conflicting precedents, and the Chief Justice\'s power to pick small benches becomes enormously consequential.',
    honestCaveat:
      'We corrected an official archive typo in a 2023 case and verified our delay calculations directly on fresh Article 32 petitions so renumbered appeals could not inflate wait times.',
    visualType: 'timeline-line',
    visualTitle: 'The 76-year collapse of five-judge Constitution Benches',
    visualSubtitle: 'Percentage of all Supreme Court judgments decided by benches of 5 or more judges, by decade.',
    visualData: {
      timeline: [
        { label: '1950s', value: 40.44, displayValue: '40.4%', note: '406 of 1,004 rulings' },
        { label: '1960s', value: 31.39, displayValue: '31.4%', note: '995 of 3,170 rulings' },
        { label: '1970s', value: 9.56, displayValue: '9.6%', note: '280 of 2,928 rulings' },
        { label: '1980s', value: 4.0, displayValue: '4.0%', note: '108 of 2,700 rulings' },
        { label: '1990s', value: 1.71, displayValue: '1.7%', note: '111 of 6,497 rulings' },
        { label: '2000s', value: 1.04, displayValue: '1.0%', note: '95 of 9,091 rulings' },
        { label: '2010s', value: 1.17, displayValue: '1.2%', note: '93 of 7,931 rulings' },
        { label: '2020s', value: 1.1, displayValue: '1.1%', note: '56 of 5,108 rulings' },
      ],
      footnote: 'Complete 76-year census of 38,429 Supreme Court judgments (1950 to 2026).',
    },
    pdfPath: 'downloads/p06_art145_main.pdf',
    csvDownloads: [
      { label: 'Annual Supreme Court Series 1950 to 2026 (76 yrs)', path: 'downloads/p06_art145_annual_series.csv' },
      { label: 'Chief Justice Era Summary (53 CJIs)', path: 'downloads/p06_art145_cji_era_summary.csv' },
    ],
    researchMethodNote:
      '100% deterministic census of the complete Supreme Court eSCR archive with zero parse errors, paired with full-text PDF audits.',
    explorerTab: 'timeline',
  },
  {
    slug: 'executive-court',
    studyId: 'p07_exec_court',
    issueNumber: '07',
    theme: 'Liberty & Security',
    accentColor: '#2D3B5E',
    era: '2014 to 2026',
    sampleLabel: '227 Supreme Court rulings',
    title: 'The Executive Court: Does India Have a Dual State?',
    subtitle: 'Checking whether the Supreme Court behaves differently when high executive power is on the line.',
    oneLineHook: 'In high-stakes executive disputes, the government wins outright nearly twice as often and enjoys five times more deferential reasoning.',
    heroStat: {
      value: '5x',
      label: 'more deferential reasoning in executive cases',
    },
    threeStats: [
      {
        value: '40.0% vs 22.6%',
        label: 'Outright government wins',
        detail: 'Executive-prerogative disputes vs ordinary rights cases',
      },
      {
        value: '25.6% vs 5.1%',
        label: 'Use of deferential reasoning',
        detail: 'Five times more common when executive prerogative is at stake',
      },
      {
        value: '33.9%',
        label: 'Citizen relief in high-stakes disputes',
        detail: 'Sharp drop once routine preventive detention cases are separated',
      },
    ],
    whatWeLookedAt:
      'Critics describe a "Dual State" where courts uphold the rule of law in routine disputes while deferring to the government in politically sensitive ones. We audited 227 Supreme Court judgments from 2014 to 2026 comparing ordinary liberty cases against executive-prerogative cases.',
    whatWeFound:
      'The government wins outright in 40.0% of executive-prerogative cases compared to 22.6% of ordinary cases, and receives explicitly deferential reasoning five times as often (25.6% vs 5.1%). Once routine preventive detention quashings (where courts routinely free detainees on technical paperwork errors) are set aside, citizen relief in high-stakes executive cases drops to just 33.9%. The sharpest drop occurred during Chief Justice Ranjan Gogoi\'s tenure.',
    whyItMatters:
      'A court\'s constitutional strength is tested least when it cancels a sloppy local detention order, and tested most when the central executive insists its authority cannot be questioned.',
    honestCaveat:
      'When routine preventive detention orders are pooled with major political disputes, the overall citizen-relief gap looks much smaller because judges quash 70.6% of routine detention orders.',
    visualType: 'comparison-bars',
    visualTitle: 'Ordinary Liberty vs Executive Prerogative (2014 to 2026)',
    visualSubtitle: 'Comparing outright government victories and deferential judicial reasoning across 227 Supreme Court rulings.',
    visualData: {
      bars: [
        {
          label: 'Outright State Wins: Executive Prerogative',
          value: 40.0,
          displayValue: '40.0%',
          sublabel: 'Nearly double the ordinary-case rate',
          highlight: true,
          color: '#C43E29',
        },
        {
          label: 'Outright State Wins: Ordinary Rights',
          value: 22.6,
          displayValue: '22.6%',
          sublabel: 'Baseline in routine constitutional disputes',
          color: '#264B44',
        },
        {
          label: 'Deferential Reasoning: Executive Prerogative',
          value: 25.6,
          displayValue: '25.6%',
          sublabel: 'Five times higher than ordinary cases',
          highlight: true,
          color: '#2D3B5E',
        },
        {
          label: 'Deferential Reasoning: Ordinary Rights',
          value: 5.1,
          displayValue: '5.1%',
          sublabel: 'Rarely invoked outside executive-power disputes',
          color: '#8A8175',
        },
      ],
      footnote: 'Based on 227 coded Supreme Court judgments from 2014 to 2026.',
    },
    pdfPath: 'downloads/p07_exec_court_main.pdf',
    csvDownloads: [
      { label: 'Executive Court Coded Dataset (227 rows)', path: 'downloads/p07_exec_court_coded.csv' },
    ],
    researchMethodNote:
      'Validated via a blind 50-case audit with full agreement on docket classification and subdomain.',
    explorerTab: 'timeline',
  },
  {
    slug: 'hc-emergencies',
    studyId: 'p08_hc_emergency',
    issueNumber: '08',
    theme: 'Liberty & Security',
    accentColor: '#C43E29',
    era: '2019 to 2026',
    sampleLabel: '108 emergency rulings',
    title: 'Are High Courts Really the First Line of Defense?',
    subtitle: 'Outside COVID-19 oxygen hearings, High Courts grant far less emergency relief than the Supreme Court.',
    oneLineHook: 'In demolitions and non-COVID rights emergencies, the Supreme Court granted relief in 82% of cases while High Courts did so in 60%.',
    heroStat: {
      value: '59.5% vs 82.4%',
      label: 'High Court vs Supreme Court emergency relief',
    },
    threeStats: [
      {
        value: '59.5%',
        label: 'High Court substantive relief',
        detail: '23 percentage points behind the Supreme Court',
      },
      {
        value: '14.3% vs 90.0%',
        label: 'Bulldozer demolition protection',
        detail: 'High Courts vs Supreme Court on punitive demolitions',
      },
      {
        value: '108',
        label: 'Emergency rulings examined',
        detail: '74 High Court and 34 Supreme Court orders (2019 to 2026)',
      },
    ],
    whatWeLookedAt:
      'During the COVID-19 crisis, several Indian High Courts earned praise as the "true first line of defense" for citizens. We tested whether that reputation holds outside the pandemic by reading 108 emergency rulings on demolitions, protests, and urgent liberty crises.',
    whatWeFound:
      'Outside COVID-19, the pattern flips. High Courts granted meaningful relief in 59.5% of emergency cases, compared to 82.4% at the Supreme Court. The sharpest gap appeared in punitive demolition ("bulldozer") challenges: the Supreme Court stepped in 90.0% of the time, while High Courts intervened in just 14.3% of cases.',
    whyItMatters:
      'Most citizens facing an overnight demolition or sudden arrest cannot afford to rush to New Delhi. If state High Courts hesitate to step in, constitutional protection arrives too late.',
    honestCaveat:
      'Only one internet-shutdown case met our strict inclusion rules, and stronger cases are naturally more likely to survive appeal to the Supreme Court. Both factors are weighed carefully in the full paper.',
    visualType: 'comparison-bars',
    visualTitle: 'Who steps in during non-COVID rights emergencies?',
    visualSubtitle: 'Share of emergency petitions granted substantive constitutional relief (2019 to 2026).',
    visualData: {
      bars: [
        {
          label: 'Supreme Court: Demolitions',
          value: 90.0,
          displayValue: '90.0%',
          sublabel: 'Strong intervention against punitive demolitions',
          highlight: true,
          color: '#264B44',
        },
        {
          label: 'Supreme Court: All Non-COVID Emergencies',
          value: 82.4,
          displayValue: '82.4%',
          sublabel: '28 of 34 emergency petitions granted relief',
          color: '#2D3B5E',
        },
        {
          label: 'High Courts: All Non-COVID Emergencies',
          value: 59.5,
          displayValue: '59.5%',
          sublabel: '44 of 74 emergency petitions granted relief',
          color: '#B3882A',
        },
        {
          label: 'High Courts: Demolitions',
          value: 14.3,
          displayValue: '14.3%',
          sublabel: 'Rarely halted demolitions on the ground',
          highlight: true,
          color: '#C43E29',
        },
      ],
      footnote: 'Based on 108 non-COVID emergency rulings (74 HC, 34 SC) from 2019 to 2026.',
    },
    pdfPath: 'downloads/p08_hc_emergency_main.pdf',
    csvDownloads: [
      { label: 'Emergency Rulings Dataset (108 rows)', path: 'downloads/p08_hc_emergency_coded.csv' },
    ],
    researchMethodNote:
      'Blind 48-case human audit confirmed near-complete agreement on emergency domain, safeguards, and relief granted.',
    explorerTab: 'high-courts',
  },
  {
    slug: 'fact-finding',
    studyId: 'p09_fact_finding',
    issueNumber: '09',
    theme: 'Court Institutions',
    accentColor: '#264B44',
    era: '2000 to 2026',
    sampleLabel: '187 writ judgments',
    title: 'When Courts Decide Without Testing the Facts',
    subtitle: 'Inside 187 constitutional writs where disputed facts were settled by sealed covers, affidavits, or court committees.',
    oneLineHook: 'Nearly six in ten disputed constitutional writs bypass adversarial fact-finding, and executive shortcuts triple the State\'s odds of winning.',
    heroStat: {
      value: '59.0%',
      label: 'bypass adversarial fact-finding',
    },
    threeStats: [
      {
        value: '52.8%',
        label: 'State wins via executive shortcuts',
        detail: 'Sealed covers and untested government affidavits',
      },
      {
        value: '2.8%',
        label: 'State wins via court committees',
        detail: 'Independent inquiry panels almost always grant citizen relief',
      },
      {
        value: '187',
        label: 'Supreme Court writs audited',
        detail: 'Including 122 cases with hotly disputed facts (2000 to 2026)',
      },
    ],
    whatWeLookedAt:
      'Constitutional writs are supposed to be decided on clear legal questions, yet citizens routinely bring urgent cases where the government denies what happened on the ground. We examined 187 Supreme Court writs from 2000 to 2026, focusing on 122 cases with disputed facts.',
    whatWeFound:
      'In 59.0% of disputed-fact writs, the Supreme Court bypassed normal adversarial testing of evidence. But not all shortcuts behave alike. When the court relied on executive shortcuts like sealed covers or untested state affidavits, the government won 52.8% of the time (three times the normal rate). When the court instead appointed its own independent fact-finding committee, citizens won full or partial relief 97.2% of the time.',
    whyItMatters:
      'How a court chooses to learn the truth quietly decides who wins. Accepting secret files from one side tilts the scales of justice before arguments even finish.',
    honestCaveat:
      'Lumping all non-adversarial tools together hides this dramatic split, because sealed covers and independent court committees pull outcomes in completely opposite directions.',
    visualType: 'comparison-bars',
    visualTitle: 'How the choice of fact-finding tool shapes who wins',
    visualSubtitle: 'Government outright win rate across disputed-fact Supreme Court writs (2000 to 2026).',
    visualData: {
      bars: [
        {
          label: 'Executive Shortcuts (Sealed Covers & State Affidavits)',
          value: 52.8,
          displayValue: '52.8%',
          sublabel: 'Government wins more than half the time',
          highlight: true,
          color: '#C43E29',
        },
        {
          label: 'Standard Adversarial Record',
          value: 17.4,
          displayValue: '17.4%',
          sublabel: 'Baseline when both sides test the evidence',
          color: '#2D3B5E',
        },
        {
          label: 'Court-Appointed Inquiry Committees',
          value: 2.8,
          displayValue: '2.8%',
          sublabel: '97.2% end in full or partial citizen relief',
          highlight: true,
          color: '#264B44',
        },
      ],
      footnote: 'Based on 122 disputed-fact writs out of 187 audited Supreme Court writs (2000 to 2026).',
    },
    pdfPath: 'downloads/p09_fact_finding_main.pdf',
    csvDownloads: [
      { label: 'Fact-Finding Writs Dataset (187 rows)', path: 'downloads/p09_fact_finding_coded.csv' },
    ],
    researchMethodNote:
      'Blind 52-case audit confirmed very high agreement across outcomes, fact disputes, and executive-shortcut coding.',
    explorerTab: 'timeline',
  },
  {
    slug: 'guidelines-impunity',
    studyId: 'p10_guidelines',
    issueNumber: '10',
    theme: 'Court Institutions',
    accentColor: '#C43E29',
    era: '2014 to 2026',
    sampleLabel: '155 follow-on orders',
    title: 'Paper Justice: Why Landmark Court Guidelines Rarely Punish Abuse',
    subtitle: 'Tracking 155 follow-on orders enforcing famous arrest and policing safeguards like Arnesh Kumar and D.K. Basu.',
    oneLineHook: 'More than three-quarters of follow-on orders merely repeat the rules on paper, and just 1.3% ever order contempt or prosecution.',
    heroStat: {
      value: '76.8%',
      label: 'end in paper reminders only',
    },
    threeStats: [
      {
        value: '1.3%',
        label: 'Ordered contempt or prosecution',
        detail: 'Just 2 out of 155 follow-on enforcement orders',
      },
      {
        value: '90.9% vs 26.5%',
        label: 'Paper reminders: High Courts vs SC',
        detail: 'High Courts overwhelmingly recycle guidelines without sanctions',
      },
      {
        value: '20.8%',
        label: 'Accountability even after proven breach',
        detail: 'Only 5 of 24 explicitly confirmed violations punished an officer',
      },
    ],
    whatWeLookedAt:
      'India\'s Supreme Court is famous for issuing sweeping guidelines to curb illegal arrests and police abuse. We tracked 155 follow-on court orders from 2014 to 2026 where citizens came back to court saying officials broke those exact rules.',
    whatWeFound:
      'In 76.8% of cases, courts simply reiterated the existing guidelines on paper without imposing any consequence. Only 2 out of 155 orders (1.3%) initiated contempt or criminal prosecution. Even in the 24 cases where judges explicitly recorded that officials violated the law, personal accountability followed in just 5 cases (20.8%). High Courts relied on paper reiteration 90.9% of the time, compared to 26.5% at the Supreme Court.',
    whyItMatters:
      'Guidelines without enforcement create an illusion of reform: they make the legal system look protective on paper while leaving frontline officers with little reason to change behavior.',
    honestCaveat:
      'Allahabad High Court (92 of 121 High Court orders) and Arnesh Kumar arrest-notice petitions (117 of 155 cases) make up a large share of publicly indexed records, though the High Court vs Supreme Court gap holds even after adjusting for them.',
    visualType: 'split-proportion',
    visualTitle: 'What actually happens when citizens report broken court guidelines?',
    visualSubtitle: 'Breakdown of remedies across 155 follow-on enforcement orders (2014 to 2026).',
    visualData: {
      splits: [
        {
          label: 'Paper Reiteration Only',
          percent: 76.8,
          countLabel: '119 of 155 orders',
          color: '#C43E29',
          description: 'Court repeats the existing rule and sends the citizen away with no sanction.',
        },
        {
          label: 'Individual Relief / Other Remedy',
          percent: 21.9,
          countLabel: '34 of 155 orders',
          color: '#B3882A',
          description: 'Bail, quashing, or compensation granted, without punishing the offending official.',
        },
        {
          label: 'Contempt or Prosecution',
          percent: 1.3,
          countLabel: '2 of 155 orders',
          color: '#264B44',
          description: 'Rare personal legal consequence for defying binding Supreme Court guidelines.',
        },
      ],
      footnote: 'Based on 155 follow-on orders across High Courts and the Supreme Court (2014 to 2026).',
    },
    pdfPath: 'downloads/p10_guidelines_main.pdf',
    csvDownloads: [
      { label: 'Guidelines Follow-On Orders (155 rows)', path: 'downloads/p10_guidelines_coded.csv' },
    ],
    researchMethodNote:
      'Blind 45-case audit achieved full agreement on guideline family and near-perfect agreement on remedy and violation coding.',
    explorerTab: 'high-courts',
  },
  {
    slug: 'threshold-avoidance',
    studyId: 'p11_threshold',
    issueNumber: '11',
    theme: 'Court Institutions',
    accentColor: '#C43E29',
    era: '1938 to 2026',
    sampleLabel: '1,531 harmonized cases',
    title: 'Turned Away at the Door: The Unified Theory of Threshold Avoidance',
    subtitle: 'Combining four major dockets (1,531 records) to uncover how the State actually wins in constitutional court.',
    oneLineHook: 'More than half of all government victories happen before judges ever weigh the merits of a citizen\'s rights claim.',
    heroStat: {
      value: '52.6%',
      label: 'of State wins end at the doorway',
    },
    threeStats: [
      {
        value: '370 of 704',
        label: 'State wins via threshold exits',
        detail: 'Reframing rights, non-essential gates, and strict bail bars',
      },
      {
        value: '47.4%',
        label: 'State wins after merits balancing',
        detail: 'Less than half are won by proving necessity on the record',
      },
      {
        value: '1,531',
        label: 'Harmonized legal observations',
        detail: 'Combining welfare, religion, anti-terror, and core-periphery studies',
      },
    ],
    whatWeLookedAt:
      'Across our individual studies, the same pattern kept reappearing under different names. We harmonized 1,531 coded observations across socio-economic rights, religious freedom, anti-terror bail, and Supreme Court core-periphery cases into one unified map.',
    whatWeFound:
      'Indian courts rarely uphold contested government action by openly weighing evidence and concluding the State was right. Instead, 52.6% of all government victories happen through "threshold exits": preliminary doorways that shut down a claim before merits review even begins, such as recasting a right as policy, declaring a religious ritual non-essential, or accepting a police chargesheet at face value.',
    whyItMatters:
      'Threshold avoidance lets courts keep bold constitutional rights language intact on the books while quietly denying citizens relief in individual cases.',
    honestCaveat:
      'We carefully separate doorway rules that operate strictly before merits (like religious essentiality and right-reframing) from rules that sit closer to the final outcome (like strict bail deference), so the unified number is never overstated.',
    visualType: 'split-proportion',
    visualTitle: 'How the Government wins in Indian constitutional courts',
    visualSubtitle: 'Share of all 704 State victories resolved via threshold exits vs substantive merits balancing.',
    visualData: {
      splits: [
        {
          label: 'Threshold Exits (Turned Away at the Door)',
          percent: 52.6,
          countLabel: '370 of 704 State wins',
          color: '#C43E29',
          description: 'Claim dismissed at a preliminary gate before necessity or proportionality is ever tested.',
        },
        {
          label: 'Merits Review (Substance Weighed)',
          percent: 47.4,
          countLabel: '334 of 704 State wins',
          color: '#2D3B5E',
          description: 'Court reaches the merits and weighs the competing arguments on substance.',
        },
      ],
      footnote: 'Harmonized across 1,531 coded observations from Papers 1, 2, 3, and 4 (1938 to 2026).',
    },
    pdfPath: 'downloads/p11_threshold_main.pdf',
    csvDownloads: [
      { label: 'Unified Threshold Dataset (1,531 rows)', path: 'downloads/p11_threshold_harmonized.csv' },
    ],
    researchMethodNote:
      'Deterministic cross-corpus harmonization of four verified studies, cross-checked against Paper 7.',
    explorerTab: 'cases',
  },
  {
    slug: 'judge-profiling',
    studyId: 'p12_judges',
    issueNumber: '12',
    theme: 'Court Institutions',
    accentColor: '#2D3B5E',
    era: '2019 to 2026',
    sampleLabel: '80 Supreme Court judges',
    title: 'Who Gets Picked for Constitution Benches?',
    subtitle: 'Simulating 2,000 random lotteries across 80 Supreme Court judges to test Master of the Roster power.',
    oneLineHook: 'Bench selection is far from random, yet pro-government voting does not predict who gets picked: sitting alongside the Chief Justice does.',
    heroStat: {
      value: '80 Judges',
      label: 'tested against 2,000 random lotteries',
    },
    threeStats: [
      {
        value: '2x',
        label: 'More uneven than random chance',
        detail: 'A small circle of judges receives far more Constitution Bench seats',
      },
      {
        value: 'No Link',
        label: 'Between pro-State voting & extra seats',
        detail: 'Executive deference does not predict who gets picked',
      },
      {
        value: '6,157',
        label: 'Supreme Court rulings linked',
        detail: 'Zero unmatched judge aliases across 2019 to 2026',
      },
    ],
    whatWeLookedAt:
      'In India, the Chief Justice acts as "Master of the Roster," deciding which judges sit on major five-judge Constitution Benches. Critics often suspect that pro-government judges are rewarded with extra seats. We linked 6,157 rulings across 80 judges (2019 to 2026) and compared real seat counts against 2,000 simulated random lotteries.',
    whatWeFound:
      'Seat allocation is undeniably lopsided: variance across judges is more than double what a fair tenure-weighted lottery would produce. Yet the popular suspicion did not hold up in the data. A judge\'s record of deferring to the executive has virtually zero correlation with receiving extra Constitution Bench seats. Instead, proximity to Courtroom 1 (routinely sitting on regular benches with the Chief Justice) is what strongly drives selection.',
    whyItMatters:
      'Opaque bench-picking breeds public distrust even when it reflects administrative habit and courtroom proximity rather than ideological rewards. Transparent, predictable rotation would protect the court\'s legitimacy.',
    honestCaveat:
      'Only 51 of the 80 judges had at least three high-stakes executive votes on record, and judges with fewer than five coded votes are clearly flagged in our Explorer so small samples are never over-interpreted.',
    visualType: 'comparison-bars',
    visualTitle: 'Actual vs Expected Constitution Bench seats (Top selected judges, 2019 to 2026)',
    visualSubtitle: 'Comparing real Constitution Bench seats against what a fair tenure-weighted random lottery predicts.',
    visualData: {
      bars: [
        {
          label: 'Justice D.Y. Chandrachud (Actual vs Expected 17.6)',
          value: 33,
          displayValue: '33 seats',
          sublabel: '+15.4 seats above random lottery',
          highlight: true,
          color: '#2D3B5E',
        },
        {
          label: 'Justice S.A. Nazeer (Actual vs Expected 12.1)',
          value: 20,
          displayValue: '20 seats',
          sublabel: 'Frequent Constitution Bench member',
          color: '#B3882A',
        },
        {
          label: 'Justice B.R. Gavai (Actual vs Expected 16.5)',
          value: 24,
          displayValue: '24 seats',
          sublabel: 'High Court-1 proximity & regular bench pairing',
          color: '#264B44',
        },
        {
          label: 'Typical Mid-Tenure Judge (Expected Lottery Average)',
          value: 10,
          displayValue: '~10 seats',
          sublabel: 'Many qualified judges received 0 to 3 seats',
          color: '#8A8175',
        },
      ],
      footnote: 'Simulated using 2,000 date-stratified, tenure-weighted Monte Carlo draws across 80 Supreme Court judges.',
    },
    pdfPath: 'downloads/p12_judges_main.pdf',
    csvDownloads: [
      { label: 'Judge Panel 2019 to 2026 (80 judges)', path: 'downloads/p12_judge_panel_2019_2026.csv' },
    ],
    researchMethodNote:
      'Deterministic alias linkage across 6,157 rulings paired with 2,000 tenure-weighted random roster simulations.',
    explorerTab: 'judges',
  },
  {
    slug: 'puttaswamy-paradox',
    studyId: 'p13_puttaswamy',
    issueNumber: '13',
    theme: 'Rights & Religion',
    accentColor: '#264B44',
    era: '1950 to 2026',
    sampleLabel: '937 constitutional cases',
    title: 'The Privacy Paradox: Grand Words, Narrow Wins',
    subtitle: 'After the landmark 2017 Puttaswamy privacy ruling, citations exploded 17-fold, yet citizen wins outside speech and privacy barely budged.',
    oneLineHook: 'Judges quote Puttaswamy 17 times more often today, yet citizens who cite it outside speech and privacy win only 12% of the time.',
    heroStat: {
      value: '43.1% vs 12.2%',
      label: 'citizen wins: core vs non-core cases',
    },
    threeStats: [
      {
        value: '17x',
        label: 'Surge in Puttaswamy citations',
        detail: 'Jumped from 1.0% before 2017 to 17.2% after 2017',
      },
      {
        value: '5.0%',
        label: 'Strict proof demanded in welfare cases',
        detail: '80% recite proportionality language, but only 1 in 20 demands hard evidence',
      },
      {
        value: '937',
        label: 'Constitutional records audited',
        detail: 'Tracking all four prongs of proportionality across four dockets',
      },
    ],
    whatWeLookedAt:
      'In 2017, a nine-judge bench in K.S. Puttaswamy affirmed the fundamental right to privacy and endorsed a strict four-step proportionality test to check government overreach. We audited 937 constitutional records to see whether that landmark ruling actually strengthened citizen protection.',
    whatWeFound:
      'Puttaswamy transformed how Indian judges write, but not how they rule outside a narrow core. Citations surged 17-fold after 2017. In core speech and privacy cases, citizens citing proportionality win 43.1% of the time. Outside that core (in welfare, religion, and executive-power disputes), citizens citing Puttaswamy win just 12.2% of the time. In socio-economic cases, 80% of benches reciting proportionality still demand strict proof in only 1 out of 20 rulings.',
    whyItMatters:
      'Proportionality is meant to force governments to prove that a rights restriction is truly necessary. When judges quote the slogan without applying its evidentiary teeth, it becomes ceremonial rhetoric.',
    honestCaveat:
      'Lawyers often invoke Puttaswamy most desperately in uphill battles where the facts already lean against them, which partly explains lower win rates outside the core, though the near-total absence of evidentiary demand (5%) speaks directly to judicial practice.',
    visualType: 'comparison-bars',
    visualTitle: 'The Puttaswamy Paradox in numbers',
    visualSubtitle: 'Comparing rhetoric (citations and language) against real-world citizen wins and evidentiary teeth.',
    visualData: {
      bars: [
        {
          label: 'Welfare benches reciting proportionality language',
          value: 80.0,
          displayValue: '80.0%',
          sublabel: 'Judges frequently quote the four-step formula',
          color: '#B3882A',
        },
        {
          label: 'Citizen wins in Core Speech & Privacy',
          value: 43.1,
          displayValue: '43.1%',
          sublabel: 'Proportionality carries real weight in the core',
          highlight: true,
          color: '#264B44',
        },
        {
          label: 'Citizen wins Outside the Core',
          value: 12.2,
          displayValue: '12.2%',
          sublabel: 'Sharp drop in welfare, religion, and executive disputes',
          highlight: true,
          color: '#C43E29',
        },
        {
          label: 'Welfare benches demanding strict proof',
          value: 5.0,
          displayValue: '5.0%',
          sublabel: 'Only 1 of 20 benches asked the State for hard evidence',
          color: '#2D3B5E',
        },
      ],
      footnote: 'Based on 937 domain-coded constitutional records across Papers 1, 2, 4, and 7.',
    },
    pdfPath: 'downloads/p13_puttaswamy_main.pdf',
    csvDownloads: [
      { label: 'Puttaswamy Pooled Audit (937 rows)', path: 'downloads/p13_puttaswamy_pooled.csv' },
    ],
    researchMethodNote:
      'Deterministic four-prong proportionality audit across harmonized records from four verified studies.',
    explorerTab: 'cases',
  },
  {
    slug: 'scholarship-audit',
    studyId: 'ext_scholarship_audit',
    issueNumber: '14',
    theme: 'Legal Scholarship',
    accentColor: '#2D3B5E',
    era: '1948 to 2026',
    sampleLabel: '159,092 legal articles',
    title: 'Who Writes About Indian Law, and Who Are They Writing For?',
    subtitle: 'Auditing 159,092 legal articles across 162 journals and blogs from India, the US, and the UK.',
    oneLineHook: 'Indian law journals write for foreign readers four times more often and saw a 5.6x post-ChatGPT AI surge, yet top Indian blogs rival the best in the US and UK.',
    heroStat: {
      value: '159,092',
      label: 'legal articles audited across 162 venues',
    },
    threeStats: [
      {
        value: '4x',
        label: 'Higher "Western Gaze" framing',
        detail: 'Indian journals constantly explain India as if to an outsider',
      },
      {
        value: '5.59x',
        label: 'Post-ChatGPT AI surge in fast-track journals',
        detail: 'Compared to 1.02x in US flagship law reviews',
      },
      {
        value: 'Parity',
        label: 'Top Indian legal blogs match US/UK peers',
        detail: 'Independent Indian blogs lead the country in original legal analysis',
      },
    ],
    whatWeLookedAt:
      'Legal scholarship shapes how judges and lawyers think. We built the largest empirical audit of Indian legal writing ever assembled: 159,092 articles and 91,152 footnotes across 162 Indian, US, and UK law journals, think tanks, and constitutional blogs.',
    whatWeFound:
      'Three stark truths emerged. First, Indian journals exhibit a heavy "Western Gaze": they qualify local institutions ("the Indian Constitution," "the Indian Supreme Court") 3.7 to 4.4 times more often than American journals do, and cite foreign scholarship 19 times more often than foreign journals cite India. Second, after ChatGPT launched, AI-generated filler surged 5.59x in fast-track Indian journals and 3.32x in flagship law journals, while US law reviews barely moved (1.02x). Third, the bright spot is clear: India\'s high-signal independent legal blogs achieve statistical parity in originality with leading US and UK constitutional blogs.',
    whyItMatters:
      'A constitutional democracy needs a confident, rigorous domestic legal ecosystem. The data shows that India\'s sharpest legal thinking today is thriving on independent blogs rather than traditional print journals.',
    honestCaveat:
      'Before publishing, we ran three adversarial audits, purged 339 contaminated files, and openly retracted four early metrics that failed robustness checks. Every surviving finding is backed by manual validation.',
    visualType: 'multi-metric',
    visualTitle: 'Inside 159,092 legal articles: The Western Gaze & Post-ChatGPT Surge',
    visualSubtitle: 'Toggle between how often venues write for an outside audience and how sharply AI phrasing surged after 2022.',
    visualData: {
      metricViews: [
        {
          tabLabel: 'Post-ChatGPT AI Surge',
          caption: 'Multiplier of AI-associated phrasing after ChatGPT launched (same venues tracked before and after).',
          items: [
            { label: 'India Fast-Track Open-Access Journals', value: 55.9, displayValue: '5.59x', sublabel: 'Steepest surge across all 14 tiers', highlight: true, color: '#C43E29' },
            { label: 'India Private University Blogs', value: 38.1, displayValue: '3.81x', sublabel: 'Rapid post-2022 adoption', color: '#C43E29' },
            { label: 'India Flagship NLU Law Journals', value: 33.2, displayValue: '3.32x', sublabel: 'More than tripled even at elite schools', color: '#B3882A' },
            { label: 'India High-Signal Legal Blogs', value: 24.3, displayValue: '2.43x', sublabel: 'Lower than journals, strong editorial voice', color: '#2D3B5E' },
            { label: 'UK & Comparative Blogs', value: 16.8, displayValue: '1.68x', sublabel: 'Modest post-2022 shift', color: '#264B44' },
            { label: 'US Flagship Law Reviews', value: 10.2, displayValue: '1.02x', sublabel: 'Virtually flat baseline', color: '#264B44' },
          ],
        },
        {
          tabLabel: 'The Western Gaze',
          caption: 'How often articles qualify their own national institutions (e.g., "Indian Supreme Court") as if addressing a foreign reader.',
          items: [
            { label: 'India Fast-Track OA Journals', value: 28.5, displayValue: '28.5%', sublabel: 'Nearly 5x the US law review rate', highlight: true, color: '#C43E29' },
            { label: 'India Flagship NLU Journals', value: 21.1, displayValue: '21.1%', sublabel: '3.6x higher than US flagship reviews', color: '#B3882A' },
            { label: 'India High-Signal Legal Blogs', value: 16.0, displayValue: '16.0%', sublabel: 'Closer to domestic-first writing', color: '#2D3B5E' },
            { label: 'US Flagship Law Reviews', value: 5.9, displayValue: '5.9%', sublabel: 'Assumes a domestic readership', color: '#264B44' },
            { label: 'US Constitutional Blogs', value: 4.2, displayValue: '4.2%', sublabel: 'Lowest outsider-framing rate', color: '#264B44' },
          ],
        },
      ],
      footnote: 'Audited across 159,092 documents and 162 repositories (1948 to 2026).',
    },
    pdfPath: 'downloads/ext_scholarship_audit_main.pdf',
    csvDownloads: [
      { label: 'Corpus Inventory Tiers (14 tiers)', path: 'downloads/ext_scholarship_audit_corpus_inventory_tiers.csv' },
      { label: 'Western Gaze Summary', path: 'downloads/ext_scholarship_audit_western_gaze_summary.csv' },
      { label: 'Originality Judge Summary', path: 'downloads/ext_scholarship_audit_llm_judge_v2_summary.csv' },
    ],
    researchMethodNote:
      'Subjected to three adversarial audits, 215 manual regex checks (96.0% accuracy), and a two-model blind originality evaluation.',
    explorerTab: 'scholarship',
  },
];

export function getStoryBySlug(slug: string): StoryChapter | undefined {
  return STORIES.find((s) => s.slug === slug);
}
