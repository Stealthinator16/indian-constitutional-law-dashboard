export interface EssaySection {
  heading: string;
  paragraphs: string[];
}

export interface FindingsTableRow {
  measure: string;
  comparison: string;
  figure: string;
  highlight?: boolean;
}

export interface SecondaryChartBar {
  label: string;
  sublabel?: string;
  value: number;
  displayValue: string;
  tone?: 'vermilion' | 'slate' | 'ink' | 'stone';
}

export interface CaseSpotlight {
  caseName: string;
  courtAndYear: string;
  whatHappened: string;
}

export interface EssayDetail {
  slug: string;
  leadSummary: string;
  scopeLine: string;
  openingSections: EssaySection[];
  secondaryChart: {
    title: string;
    maxScale?: number;
    bars: SecondaryChartBar[];
  };
  findingsTable: {
    title: string;
    columns: [string, string, string];
    rows: FindingsTableRow[];
  };
  closingSections: EssaySection[];
  caseSpotlights: CaseSpotlight[];
}
