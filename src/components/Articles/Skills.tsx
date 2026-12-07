import { buildSkillGraph } from '@/lib/skillsNetwork/buildGraph';
import {
  computeGraphLayout,
  DESKTOP_LAYOUT_SIZE,
  MOBILE_LAYOUT_SIZE,
} from '@/lib/skillsNetwork/layoutGraph';
import { CheckIcon } from '@heroicons/react/24/solid';
import React from 'react';
import { SectionHeading } from '../SectionHeading/SectionHeading';
import { SkillsGraph } from './SkillsGraph';
import { SkillsLegend } from './SkillsLegend';

const graph = buildSkillGraph();
const desktopLayout = computeGraphLayout(
  graph,
  DESKTOP_LAYOUT_SIZE.width,
  DESKTOP_LAYOUT_SIZE.height,
);
const mobileLayout = computeGraphLayout(
  graph,
  MOBILE_LAYOUT_SIZE.width,
  MOBILE_LAYOUT_SIZE.height,
  {
    tickCount: 420,
    charge: -540,
    clusterStrength: 0.07,
  },
);

const Skills: React.FC = () => {
  const sortedLabels = [...graph.nodes]
    .map((n) => n.label)
    .sort((a, b) => a.localeCompare(b));

  return (
    <article>
      <SectionHeading
        Icon={CheckIcon}
        level={3}
        text="Skills &amp; Expertise"
      />

      <SkillsGraph
        graph={graph}
        desktopLayout={desktopLayout}
        mobileLayout={mobileLayout}
      />
      <SkillsLegend categoryLabels={graph.categories} />

      <ul className="sr-only">
        {sortedLabels.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>

      <div className="mt-4 hidden text-sm text-neutral-11 print:block">
        <p>
          <span className="font-semibold text-neutral-12">Advanced: </span>
          {graph.nodes
            .filter((n) => n.confidence === 'advanced')
            .map((n) => n.label)
            .sort((a, b) => a.localeCompare(b))
            .join(', ')}
        </p>
        <p className="mt-2">
          <span className="font-semibold text-neutral-12">Confident: </span>
          {graph.nodes
            .filter((n) => n.confidence === 'confident')
            .map((n) => n.label)
            .sort((a, b) => a.localeCompare(b))
            .join(', ')}
        </p>
      </div>
    </article>
  );
};

export default Skills;