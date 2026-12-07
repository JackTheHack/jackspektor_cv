import { sanitizeDosText } from './text';

export type DosProject = {
  name: string;
  tech: string;
  goal: string;
  result: string;
};

export type ParsedExperience = {
  bullets: string[];
  projects: DosProject[];
};

function cleanLine(line: string): string {
  return sanitizeDosText(line.replace(/\\\s*$/g, ''));
}

function isResponsibilitiesHeader(header: string): boolean {
  return /responso?ibilit/i.test(header);
}

export function parseExperienceBody(raw: string): ParsedExperience {
  const bullets: string[] = [];
  const projects: DosProject[] = [];

  const normalized = raw.replace(/\r\n/g, '\n');
  const chunks = normalized.split(/\n(?=\*\*)/);

  for (const chunk of chunks) {
    const headerMatch = chunk.match(/^\*\*([^*]+)\*\*/);
    if (!headerMatch) {
      continue;
    }
    const header = sanitizeDosText(headerMatch[1].replace(/:$/, '').trim());
    const rest = chunk.slice(headerMatch[0].length).trim();

    if (isResponsibilitiesHeader(header)) {
      for (const line of rest.split('\n')) {
        const trimmed = line.trim();
        if (trimmed.startsWith('-')) {
          bullets.push(cleanLine(trimmed.replace(/^-\s*/, '')));
        }
      }
      continue;
    }

    const tech =
      rest.match(/Technologies?:\s*([\s\S]*?)(?=\n\s*(?:Goal|Achievement|Result):|$)/i)?.[1] ??
      '';
    const goal =
      rest.match(
        /Goal:\s*([\s\S]*?)(?=\n\s*(?:Achievement|Result):|$)/i,
      )?.[1] ?? '';
    const achievement =
      rest.match(/Achievement:\s*([\s\S]*?)(?=\n\s*Result:|$)/i)?.[1] ?? '';
    const result = rest.match(/Result:\s*([\s\S]*?)$/i)?.[1] ?? '';

    const goalText = cleanLine(goal.replace(/\n/g, ' '));
    const achievementText = cleanLine(achievement.replace(/\n/g, ' '));
    const resultText = cleanLine(result.replace(/\n/g, ' '));
    const combinedResult = [achievementText, resultText]
      .filter(Boolean)
      .join(' ')
      .trim();

    const project = {
      name: header,
      tech: cleanLine(tech.replace(/\n/g, ' ')),
      goal: goalText,
      result: combinedResult,
    };

    if (
      isResponsibilitiesHeader(project.name) ||
      (!project.tech && !project.goal && !project.result)
    ) {
      continue;
    }

    projects.push(project);
  }

  return { bullets, projects };
}