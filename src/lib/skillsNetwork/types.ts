export type SkillCategory =
  | 'FE'
  | 'BE'
  | 'AI'
  | 'CMS'
  | 'Mobile'
  | 'DevOps'
  | 'Data'
  | 'Other';

export type SkillConfidence = 'advanced' | 'confident';

export interface SkillRecord {
  id: string;
  label: string;
  category: SkillCategory;
  confidence: SkillConfidence;
  related: string[];
}

export interface SkillsNetworkFile {
  categories: Record<SkillCategory, string>;
  skills: SkillRecord[];
}

export interface SkillNode extends SkillRecord {
  radius: number;
}

export interface SkillEdge {
  source: string;
  target: string;
}

export interface SkillGraphData {
  categories: Record<SkillCategory, string>;
  nodes: SkillNode[];
  edges: SkillEdge[];
}
