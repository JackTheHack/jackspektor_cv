import { SkillCategory } from './types';

/** Fill colours tuned for light backgrounds; stroke uses darker sibling. */
export const CATEGORY_COLORS: Record<
  SkillCategory,
  { fill: string; fillDark: string; stroke: string; strokeDark: string }
> = {
  FE: {
    fill: '#3b82f6',
    fillDark: '#60a5fa',
    stroke: '#1d4ed8',
    strokeDark: '#93c5fd',
  },
  BE: {
    fill: '#8b5cf6',
    fillDark: '#a78bfa',
    stroke: '#6d28d9',
    strokeDark: '#c4b5fd',
  },
  AI: {
    fill: '#10b981',
    fillDark: '#34d399',
    stroke: '#047857',
    strokeDark: '#6ee7b7',
  },
  CMS: {
    fill: '#f59e0b',
    fillDark: '#fbbf24',
    stroke: '#b45309',
    strokeDark: '#fcd34d',
  },
  Mobile: {
    fill: '#ec4899',
    fillDark: '#f472b6',
    stroke: '#be185d',
    strokeDark: '#f9a8d4',
  },
  DevOps: {
    fill: '#06b6d4',
    fillDark: '#22d3ee',
    stroke: '#0e7490',
    strokeDark: '#67e8f9',
  },
  Data: {
    fill: '#6366f1',
    fillDark: '#818cf8',
    stroke: '#4338ca',
    strokeDark: '#a5b4fc',
  },
  Other: {
    fill: '#64748b',
    fillDark: '#94a3b8',
    stroke: '#475569',
    strokeDark: '#cbd5e1',
  },
};
