import skillsNetworkJson from '../../../edit-me/data/skillsNetwork.json';
import {
  SkillCategory,
  SkillConfidence,
  SkillEdge,
  SkillGraphData,
  SkillNode,
  SkillRecord,
  SkillsNetworkFile,
} from './types';

const CONFIDENCE_RANK: Record<SkillConfidence, number> = {
  advanced: 2,
  confident: 1,
};

const RADIUS: Record<SkillConfidence, number> = {
  advanced: 22,
  confident: 14,
};

const network = skillsNetworkJson as SkillsNetworkFile;

function dedupeByLabel(skills: SkillRecord[]): SkillRecord[] {
  const byKey = new Map<string, SkillRecord>();

  for (const skill of skills) {
    const key = skill.label.trim().toLowerCase();
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, { ...skill, related: [...skill.related] });
      continue;
    }
    const confidence =
      CONFIDENCE_RANK[skill.confidence] > CONFIDENCE_RANK[existing.confidence]
        ? skill.confidence
        : existing.confidence;
    const related = Array.from(
      new Set([...existing.related, ...skill.related]),
    );
    byKey.set(key, { ...existing, confidence, related });
  }

  return Array.from(byKey.values());
}

function buildEdges(skills: SkillRecord[]): SkillEdge[] {
  const ids = new Set(skills.map((s) => s.id));
  const seen = new Set<string>();
  const edges: SkillEdge[] = [];

  for (const skill of skills) {
    for (const targetId of skill.related) {
      if (!ids.has(targetId) || targetId === skill.id) continue;
      const pair = [skill.id, targetId].sort().join('|');
      if (seen.has(pair)) continue;
      seen.add(pair);
      edges.push({ source: skill.id, target: targetId });
    }
  }

  return edges;
}

export function getSkillsNetwork(): SkillsNetworkFile {
  return {
    categories: network.categories,
    skills: dedupeByLabel(network.skills),
  };
}

export function buildSkillGraph(): SkillGraphData {
  const { categories, skills } = getSkillsNetwork();
  const nodes: SkillNode[] = skills.map((skill) => ({
    ...skill,
    radius: RADIUS[skill.confidence],
  }));

  return {
    categories,
    nodes,
    edges: buildEdges(skills),
  };
}

/** Compact text for PDF: advanced skills first, then confident. */
export function getSkillsPdfLines(): {
  advanced: string[];
  confident: string[];
} {
  const { skills } = getSkillsNetwork();
  const advanced = skills
    .filter((s) => s.confidence === 'advanced')
    .map((s) => s.label)
    .sort((a, b) => a.localeCompare(b));
  const confident = skills
    .filter((s) => s.confidence === 'confident')
    .map((s) => s.label)
    .sort((a, b) => a.localeCompare(b));
  return { advanced, confident };
}

export const CATEGORY_KEYS = Object.keys(network.categories) as SkillCategory[];
