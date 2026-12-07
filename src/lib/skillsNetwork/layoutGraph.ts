import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  SimulationLinkDatum,
  SimulationNodeDatum,
} from 'd3-force';
import { SkillCategory, SkillGraphData, SkillNode } from './types';

const LABEL_FONT_SIZE = 13;
const LABEL_LINE_HEIGHT = 18;
const LABEL_GAP = 8;

export const GRAPH_RADIUS = {
  advanced: 28,
  confident: 13,
} as const;

type LayoutNode = SkillNode &
  SimulationNodeDatum & {
    x: number;
    y: number;
  };

type LayoutLink = SimulationLinkDatum<LayoutNode>;

export interface GraphLayout {
  width: number;
  height: number;
  positions: Record<string, { x: number; y: number }>;
}

function hash01(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

function estimateLabelWidth(label: string): number {
  return Math.max(36, label.length * (LABEL_FONT_SIZE * 0.58));
}

function collideRadius(node: SkillNode, layoutScale = 1): number {
  const labelHalfW = estimateLabelWidth(node.label) / 2;
  const vertical = node.radius + LABEL_GAP + LABEL_LINE_HEIGHT;
  return (
    Math.hypot(Math.max(node.radius, labelHalfW) + 6, vertical) + 6 * layoutScale
  );
}

function categoryAnchors(
  width: number,
  height: number,
): Record<SkillCategory, { x: number; y: number }> {
  const m = { x: 56, y: 44, bottom: 64 };
  const w = width - m.x * 2;
  const h = height - m.y - m.bottom;
  const col = (i: number) => m.x + (w * (i + 0.5)) / 4;
  const row = (j: number) => m.y + (h * (j + 0.5)) / 2;

  return {
    FE: { x: col(0), y: row(0) },
    BE: { x: col(1), y: row(0) },
    AI: { x: col(2), y: row(0) },
    CMS: { x: col(3), y: row(0) },
    Mobile: { x: col(0), y: row(1) },
    DevOps: { x: col(1), y: row(1) },
    Data: { x: col(2), y: row(1) },
    Other: { x: col(3), y: row(1) },
  };
}

function clampPositions(
  nodes: LayoutNode[],
  width: number,
  height: number,
): Record<string, { x: number; y: number }> {
  const padX = 12;
  const padTop = 20;
  const padBottom = 48;
  const out: Record<string, { x: number; y: number }> = {};

  for (const node of nodes) {
    const halfW = estimateLabelWidth(node.label) / 2 + 6;
    const bottom = node.radius + LABEL_GAP + LABEL_LINE_HEIGHT + 6;
    const minX = padX + Math.max(node.radius, halfW);
    const maxX = width - padX - Math.max(node.radius, halfW);
    const minY = padTop + node.radius;
    const maxY = height - padBottom - bottom + node.radius;

    out[node.id] = {
      x: Math.max(minX, Math.min(maxX, node.x ?? width / 2)),
      y: Math.max(minY, Math.min(maxY, node.y ?? height / 2)),
    };
  }

  return out;
}

export interface LayoutOptions {
  tickCount?: number;
  charge?: number;
  clusterStrength?: number;
}

export function computeGraphLayout(
  graph: SkillGraphData,
  width: number,
  height: number,
  tickCountOrOptions: number | LayoutOptions = 320,
): GraphLayout {
  const options: LayoutOptions =
    typeof tickCountOrOptions === 'number'
      ? { tickCount: tickCountOrOptions }
      : tickCountOrOptions;
  const tickCount = options.tickCount ?? 320;
  const charge = options.charge ?? -320;
  const clusterStrength = options.clusterStrength ?? 0.14;
  const layoutScale = width < 500 ? 1.28 : 1;
  const anchors = categoryAnchors(width, height);
  const nodes: LayoutNode[] = graph.nodes.map((node) => {
    const anchor = anchors[node.category];
    const jitterX = (hash01(node.id) - 0.5) * 70;
    const jitterY = (hash01(`${node.id}-y`) - 0.5) * 60;
    return {
      ...node,
      x: anchor.x + jitterX,
      y: anchor.y + jitterY,
    };
  });

  const links: LayoutLink[] = graph.edges.map((e) => ({
    source: e.source,
    target: e.target,
  }));

  const sim = forceSimulation(nodes)
    .force(
      'link',
      forceLink<LayoutNode, LayoutLink>(links)
        .id((d) => d.id)
        .distance((l) => {
          const s = l.source as LayoutNode;
          const t = l.target as LayoutNode;
          const sameCat = s.category === t.category;
          return (sameCat ? 72 : 96) + s.radius + t.radius;
        })
        .strength(0.42),
    )
    .force('charge', forceManyBody().strength(charge).distanceMax(320))
    .force('center', forceCenter(width / 2, height / 2).strength(0.04))
    .force(
      'x',
      forceX<LayoutNode>((d) => anchors[d.category].x).strength(
        clusterStrength,
      ),
    )
    .force(
      'y',
      forceY<LayoutNode>((d) => anchors[d.category].y).strength(
        clusterStrength,
      ),
    )
    .force(
      'collide',
      forceCollide<LayoutNode>()
        .radius((d) => collideRadius(d, layoutScale))
        .strength(0.92)
        .iterations(3),
    );

  sim.stop();
  for (let i = 0; i < tickCount; i++) {
    sim.tick();
  }

  return {
    width,
    height,
    positions: clampPositions(nodes, width, height),
  };
}

export const DESKTOP_LAYOUT_SIZE = { width: 900, height: 600 } as const;
export const MOBILE_LAYOUT_SIZE = { width: 440, height: 1040 } as const;

export function labelMetrics(label: string) {
  const width = estimateLabelWidth(label);
  return {
    fontSize: LABEL_FONT_SIZE,
    lineHeight: LABEL_LINE_HEIGHT,
    width,
    gap: LABEL_GAP,
  };
}