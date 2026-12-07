import { CATEGORY_COLORS } from '@/lib/skillsNetwork/categoryColors';
import { SkillCategory } from '@/lib/skillsNetwork/types';

interface SkillsLegendProps {
  categoryLabels: Record<SkillCategory, string>;
  compact?: boolean;
}

export function SkillsLegend({
  categoryLabels,
  compact = false,
}: SkillsLegendProps) {
  const entries = Object.entries(categoryLabels) as [SkillCategory, string][];

  return (
    <figure className="mt-4 print:block" aria-label="Skills graph legend">
      <div
        className={
          compact
            ? 'flex flex-wrap gap-x-4 gap-y-2 text-xs'
            : 'flex flex-wrap gap-x-5 gap-y-2 text-sm'
        }
      >
        <div className="flex items-center gap-2 text-neutral-11">
          <span
            className="inline-block rounded-full border border-neutral-6 bg-neutral-3"
            style={{ width: 28, height: 28 }}
            aria-hidden
          />
          <span>Advanced</span>
          <span
            className="inline-block rounded-full border border-neutral-6 bg-neutral-3"
            style={{ width: 18, height: 18 }}
            aria-hidden
          />
          <span>Confident</span>
        </div>
        {entries.map(([key, label]) => {
          const colors = CATEGORY_COLORS[key];
          return (
            <div
              key={key}
              className="flex items-center gap-1.5 text-neutral-11"
            >
              <span
                className="inline-block size-3 rounded-full border dark:hidden"
                style={{
                  backgroundColor: colors.fill,
                  borderColor: colors.stroke,
                }}
                aria-hidden
              />
              <span
                className="hidden size-3 rounded-full border dark:inline-block"
                style={{
                  backgroundColor: colors.fillDark,
                  borderColor: colors.strokeDark,
                }}
                aria-hidden
              />
              <span>{label}</span>
            </div>
          );
        })}
      </div>
      <figcaption className="sr-only">
        Node size indicates confidence level; colour indicates skill category.
      </figcaption>
    </figure>
  );
}
