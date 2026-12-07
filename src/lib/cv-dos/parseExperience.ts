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
  return line.replace(/\\\s*$/g, '').trim();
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
    const header = headerMatch[1].replace(/:$/, '').trim();
    const rest = chunk.slice(headerMatch[0].length).trim();

    if (/responsibilit/i.test(header)) {
      for (const line of rest.split('\n')) {
        const trimmed = line.trim();
        if (trimmed.startsWith('-')) {
          bullets.push(cleanLine(trimmed.replace(/^-\s*/, '')));
        }
      }
      continue;
    }

    const tech =
      rest.match(/Technologies?:\s*([\s\S]*?)(?=\n\s*Goal:|$)/i)?.[1] ?? '';
    const goal = rest.match(/Goal:\s*([\s\S]*?)(?=\n\s*Result:|$)/i)?.[1] ?? '';
    const result = rest.match(/Result:\s*([\s\S]*?)$/i)?.[1] ?? '';

    projects.push({
      name: header,
      tech: cleanLine(tech.replace(/\n/g, ' ')),
      goal: cleanLine(goal.replace(/\n/g, ' ')),
      result: cleanLine(result.replace(/\n/g, ' ')),
    });
  }

  return { bullets, projects };
}
