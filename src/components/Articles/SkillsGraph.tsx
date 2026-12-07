'use client';

import { CATEGORY_COLORS } from '@/lib/skillsNetwork/categoryColors';
import { SkillGraphData, SkillNode } from '@/lib/skillsNetwork/types';
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  Simulation,
  SimulationLinkDatum,
  SimulationNodeDatum,
} from 'd3-force';
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

type SimNode = SkillNode &
  SimulationNodeDatum & {
    x: number;
    y: number;
    fx?: number | null;
    fy?: number | null;
  };

type SimLink = SimulationLinkDatum<SimNode> & {
  source: string | SimNode;
  target: string | SimNode;
};

interface SkillsGraphProps {
  graph: SkillGraphData;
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

function useContainerWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(640);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) setWidth(w);
    });
    ro.observe(el);
    setWidth(el.getBoundingClientRect().width || 640);
    return () => ro.disconnect();
  }, [ref]);

  return width;
}

function labelFontSize(radius: number, mobile: boolean) {
  if (mobile) return Math.max(8, Math.min(11, radius * 0.55));
  return Math.max(9, Math.min(13, radius * 0.5));
}

export function SkillsGraph({ graph }: SkillsGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const containerWidth = useContainerWidth(containerRef);
  const prefersDark = usePrefersDark();
  const graphTitleId = useId();

  const mobile = containerWidth < 640;
  const height = mobile ? Math.min(420, containerWidth * 1.1) : 480;
  const width = containerWidth;

  const [positions, setPositions] = useState<
    Record<string, { x: number; y: number }>
  >({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const simulationRef = useRef<Simulation<SimNode, SimLink> | null>(null);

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

  const runSimulation = useCallback(() => {
    const nodes: SimNode[] = graph.nodes.map((n, i) => ({
      ...n,
      x: width / 2 + (i % 7) * 12 - 36,
      y: height / 2 + Math.floor(i / 7) * 14 - 28,
    }));

    const links: SimLink[] = graph.edges.map((e) => ({
      source: e.source,
      target: e.target,
    }));

    simulationRef.current?.stop();

    const sim = forceSimulation(nodes)
      .force(
        'link',
        forceLink<SimNode, SimLink>(links)
          .id((d) => d.id)
          .distance(mobile ? 52 : 72)
          .strength(0.35),
      )
      .force('charge', forceManyBody().strength(mobile ? -140 : -220))
      .force('center', forceCenter(width / 2, height / 2).strength(0.06))
      .force(
        'collide',
        forceCollide<SimNode>()
          .radius((d) => d.radius + (mobile ? 10 : 14))
          .iterations(2),
      );

    simulationRef.current = sim;

    sim.on('tick', () => {
      const next: Record<string, { x: number; y: number }> = {};
      for (const node of nodes) {
        next[node.id] = {
          x: Math.max(
            node.radius + 4,
            Math.min(width - node.radius - 4, node.x ?? 0),
          ),
          y: Math.max(
            node.radius + 4,
            Math.min(height - node.radius - 4, node.y ?? 0),
          ),
        };
      }
      setPositions(next);
    });

    sim.alpha(1).restart();
    const settle = window.setTimeout(() => {
      sim.alphaTarget(0);
    }, 2400);

    return () => {
      window.clearTimeout(settle);
      sim.stop();
    };
  }, [graph.edges, graph.nodes, height, mobile, width]);

  useEffect(() => runSimulation(), [runSimulation]);

  const positionedNodes = graph.nodes.filter((n) => positions[n.id]);

  return (
    <div ref={containerRef} className="w-full print:hidden">
      <svg
        role="img"
        aria-labelledby={graphTitleId}
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full max-w-full overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        <title id={graphTitleId}>
          Interactive skills network: related technologies connected as nodes
        </title>
        <g className="edges">
          {graph.edges.map((edge) => {
            const a = positions[edge.source];
            const b = positions[edge.target];
            if (!a || !b) return null;
            const dimmed =
              activeId &&
              !(edge.source === activeId || edge.target === activeId);
            const highlighted =
              activeId &&
              (edge.source === activeId || edge.target === activeId);
            return (
              <line
                key={`${edge.source}-${edge.target}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={
                  highlighted
                    ? prefersDark
                      ? '#e2e8f0'
                      : '#334155'
                    : prefersDark
                      ? '#475569'
                      : '#cbd5e1'
                }
                strokeWidth={highlighted ? 1.8 : 1}
                strokeOpacity={dimmed ? 0.12 : highlighted ? 0.85 : 0.45}
                className="transition-opacity duration-200"
              />
            );
          })}
        </g>
        <g className="nodes">
          {positionedNodes.map((node) => {
            const pos = positions[node.id]!;
            const colors = CATEGORY_COLORS[node.category];
            const fill = prefersDark ? colors.fillDark : colors.fill;
            const stroke = prefersDark ? colors.strokeDark : colors.stroke;
            const dimmed = activeId && !neighbourIds.has(node.id);
            const fs = labelFontSize(node.radius, mobile);

            return (
              <g
                key={node.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                opacity={dimmed ? 0.25 : 1}
                className="cursor-pointer transition-opacity duration-200"
                role="button"
                tabIndex={0}
                aria-label={`${node.label}, ${node.category}, ${node.confidence} level`}
                onMouseEnter={() => setActiveId(node.id)}
                onMouseLeave={() => setActiveId(null)}
                onFocus={() => setActiveId(node.id)}
                onBlur={() => setActiveId(null)}
                onClick={() =>
                  setActiveId((current) =>
                    current === node.id ? null : node.id,
                  )
                }
              >
                <circle
                  r={node.radius}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={activeId === node.id ? 2.5 : 1.5}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={prefersDark ? '#0f172a' : '#ffffff'}
                  fontSize={fs}
                  fontWeight={600}
                  pointerEvents="none"
                  style={{
                    fontFamily: 'var(--font-albert), system-ui, sans-serif',
                  }}
                >
                  {node.label.length > 16 && mobile
                    ? node.label.split(/[\s/]/)[0]
                    : node.label.length > 22
                      ? `${node.label.slice(0, 20)}…`
                      : node.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      {activeId && nodeMap.get(activeId) && (
        <p className="mt-2 text-sm text-neutral-11" aria-live="polite">
          <span className="font-medium text-neutral-12">
            {nodeMap.get(activeId)!.label}
          </span>
          {' — connected to '}
          {graph.edges
            .filter((e) => e.source === activeId || e.target === activeId)
            .map((e) => (e.source === activeId ? e.target : e.source))
            .map((id) => nodeMap.get(id)?.label)
            .filter(Boolean)
            .join(', ')}
        </p>
      )}
    </div>
  );
}
