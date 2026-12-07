'use client';

import { CATEGORY_COLORS } from '@/lib/skillsNetwork/categoryColors';
import { GraphLayout, labelMetrics } from '@/lib/skillsNetwork/layoutGraph';
import { SkillGraphData, SkillNode } from '@/lib/skillsNetwork/types';
import {
  Dispatch,
  SetStateAction,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';

interface SkillsGraphProps {
  graph: SkillGraphData;
  desktopLayout: GraphLayout;
  mobileLayout: GraphLayout;
}

function usePrefersDark(): boolean {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const read = () =>
      setDark(
        root.classList.contains('dark') ||
          window.matchMedia('(prefers-color-scheme: dark)').matches,
      );
    read();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    mq.addEventListener('change', read);
    return () => {
      observer.disconnect();
      mq.removeEventListener('change', read);
    };
  }, []);

  return dark;
}

interface GraphSvgProps {
  graph: SkillGraphData;
  layout: GraphLayout;
  prefersDark: boolean;
  activeId: string | null;
  setActiveId: Dispatch<SetStateAction<string | null>>;
  neighbourIds: Set<string>;
  graphTitleId: string;
  className?: string;
}

function GraphSvg({
  graph,
  layout,
  prefersDark,
  activeId,
  setActiveId,
  neighbourIds,
  graphTitleId,
  className,
}: GraphSvgProps) {
  const { width, height, positions } = layout;
  const nodeMap = useMemo(
    () => new Map(graph.nodes.map((n) => [n.id, n])),
    [graph.nodes],
  );

  const haloFill = prefersDark ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255, 255, 255, 0.92)';
  const labelFill = prefersDark ? '#f1f5f9' : '#0f172a';
  const edgeNeutral = prefersDark ? '#94a3b8' : '#64748b';

  const renderNode = (node: SkillNode) => {
    const pos = positions[node.id];
    if (!pos) return null;

    const colors = CATEGORY_COLORS[node.category];
    const fill = prefersDark ? colors.fillDark : colors.fill;
    const stroke = prefersDark ? colors.strokeDark : colors.stroke;
    const dimmed = activeId !== null && !neighbourIds.has(node.id);
    const focused = activeId === node.id;
    const metrics = labelMetrics(node.label);
    const labelY = node.radius + metrics.gap + metrics.lineHeight * 0.72;
    const rectY = node.radius + metrics.gap - 2;

    return (
      <g
        key={node.id}
        transform={`translate(${pos.x}, ${pos.y})`}
        opacity={dimmed ? 0.22 : 1}
        className="cursor-pointer transition-opacity duration-200"
        role="button"
        tabIndex={0}
        aria-label={`${node.label}, ${node.category}, ${node.confidence} level`}
        onMouseEnter={() => setActiveId(node.id)}
        onMouseLeave={() => setActiveId(null)}
        onFocus={() => setActiveId(node.id)}
        onBlur={() => setActiveId(null)}
        onClick={() =>
          setActiveId((current) => (current === node.id ? null : node.id))
        }
      >
        <circle
          r={node.radius}
          fill={fill}
          stroke={stroke}
          strokeWidth={focused ? 2.75 : 1.75}
        />
        <rect
          x={-metrics.width / 2 - 5}
          y={rectY}
          width={metrics.width + 10}
          height={metrics.lineHeight + 4}
          rx={5}
          fill={haloFill}
          stroke={prefersDark ? '#334155' : '#e2e8f0'}
          strokeWidth={0.75}
        />
        <text
          y={labelY}
          textAnchor="middle"
          fill={labelFill}
          fontSize={metrics.fontSize}
          fontWeight={600}
          pointerEvents="none"
          style={{
            fontFamily: 'var(--font-albert), system-ui, sans-serif',
          }}
        >
          {node.label}
        </text>
      </g>
    );
  };

  return (
    <svg
      role="img"
      aria-labelledby={graphTitleId}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      preserveAspectRatio="xMidYMid meet"
    >
      <title id={graphTitleId}>
        Skills network graph showing related technologies as connected nodes
      </title>
      <g className="edges">
        {graph.edges.map((edge) => {
          const a = positions[edge.source];
          const b = positions[edge.target];
          if (!a || !b) return null;
          const sourceNode = nodeMap.get(edge.source);
          const targetNode = nodeMap.get(edge.target);
          const dimmed =
            activeId !== null &&
            !(edge.source === activeId || edge.target === activeId);
          const highlighted =
            activeId !== null &&
            (edge.source === activeId || edge.target === activeId);
          const tint =
            sourceNode && targetNode
              ? CATEGORY_COLORS[sourceNode.category]
              : null;
          const stroke = highlighted
            ? prefersDark
              ? '#e2e8f0'
              : '#334155'
            : tint
              ? prefersDark
                ? tint.fillDark
                : tint.fill
              : edgeNeutral;

          return (
            <line
              key={`${edge.source}-${edge.target}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={stroke}
              strokeWidth={highlighted ? 2 : 1.25}
              strokeOpacity={
                dimmed ? 0.08 : highlighted ? 0.75 : prefersDark ? 0.48 : 0.42
              }
              className="transition-opacity duration-200"
            />
          );
        })}
      </g>
      <g className="nodes">{graph.nodes.map(renderNode)}</g>
    </svg>
  );
}

export function SkillsGraph({
  graph,
  desktopLayout,
  mobileLayout,
}: SkillsGraphProps) {
  const prefersDark = usePrefersDark();
  const graphTitleId = useId();
  const [activeId, setActiveId] = useState<string | null>(null);

  const nodeMap = useMemo(
    () => new Map(graph.nodes.map((n) => [n.id, n])),
    [graph.nodes],
  );

  const neighbourIds = useMemo(() => {
    if (!activeId) return new Set<string>();
    const related = new Set<string>([activeId]);
    for (const edge of graph.edges) {
      if (edge.source === activeId) related.add(edge.target);
      if (edge.target === activeId) related.add(edge.source);
    }
    return related;
  }, [activeId, graph.edges]);

  const commonSvgClass =
    'h-auto w-full max-w-full overflow-visible';

  return (
    <div className="w-full print:hidden">
      <GraphSvg
        graph={graph}
        layout={desktopLayout}
        prefersDark={prefersDark}
        activeId={activeId}
        setActiveId={setActiveId}
        neighbourIds={neighbourIds}
        graphTitleId={`${graphTitleId}-desktop`}
        className={`${commonSvgClass} hidden md:block`}
      />
      <GraphSvg
        graph={graph}
        layout={mobileLayout}
        prefersDark={prefersDark}
        activeId={activeId}
        setActiveId={setActiveId}
        neighbourIds={neighbourIds}
        graphTitleId={`${graphTitleId}-mobile`}
        className={`${commonSvgClass} md:hidden`}
      />
      {activeId && nodeMap.get(activeId) && (
        <p className="mt-2 text-sm text-neutral-11" aria-live="polite">
          <span className="font-medium text-neutral-12">
            {nodeMap.get(activeId)!.label}
          </span>
          {' — connected to '}
          {graph.edges
            .filter(
              (e) => e.source === activeId || e.target === activeId,
            )
            .map((e) => (e.source === activeId ? e.target : e.source))
            .map((id) => nodeMap.get(id)?.label)
            .filter(Boolean)
            .join(', ')}
        </p>
      )}
    </div>
  );
}