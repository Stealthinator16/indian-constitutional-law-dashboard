import type { EssayDetail } from './essayTypes';
import { ESSAYS_01_07 } from './essays_01_07';
import { ESSAYS_08_14 } from './essays_08_14';

export type {
  EssayDetail,
  EssaySection,
  FindingsTableRow,
  SecondaryChartBar,
  CaseSpotlight,
} from './essayTypes';

export const ALL_ESSAYS: Record<string, EssayDetail> = {
  ...ESSAYS_01_07,
  ...ESSAYS_08_14,
};

export function getEssayBySlug(slug: string): EssayDetail | undefined {
  return ALL_ESSAYS[slug];
}
