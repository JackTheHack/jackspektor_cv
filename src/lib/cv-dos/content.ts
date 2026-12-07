import {
  additionalInfo,
  allSkills,
  personal,
  ProfessionalExperience,
} from '@content';
import {
  sortedAchievements,
  sortedProfessionalExperiences,
} from 'src/helpers/utils';
import { parseExperienceBody } from './parseExperience';
import {
  formatCompactJobDates,
  formatJobDates,
  itemsFromSkillBody,
  parseMonthYear,
  sanitizeDosText,
  stripHtmlToText,
  stripMarkdownToText,
} from './text';

export type DosContactRow = { key: string; value: string };

export type DosJob = {
  title: string;
  company: string;
  dates: string;
  tableDates: string;
  bullets: string[];
  projects: ReturnType<typeof parseExperienceBody>['projects'];
  startYear: number;
  endYear: number;
};

export type DosAchievement = {
  title: string;
  organization: string;
  year?: number;
  lines: string[];
};

export type DosCvData = {
  bannerName: string;
  subtitle: string;
  summary: string;
  contacts: DosContactRow[];
  skills: Array<{ category: string; items: string[] }>;
  jobs: DosJob[];
  achievements: DosAchievement[];
  hobbies: string;
  timelineEndYear: number;
};

function contactLabel(key: string): string {
  const map: Record<string, string> = {
    Location: 'Loc.',
    Phone: 'Tel.',
    Email: 'Mail',
    Website: 'Web',
  };
  return map[key] ?? key.slice(0, 4) + '.';
}

function companyShort(name: string): string {
  if (name.startsWith('Sigma')) {
    return 'Sigma';
  }
  return name.length > 9 ? name.slice(0, 9) : name;
}

function jobYears(job: ProfessionalExperience): { start: number; end: number } {
  const start = parseMonthYear(job.startDate);
  const end = job.endDate ? parseMonthYear(job.endDate) : 2026 + 11 / 12;
  return { start, end };
}

export function loadDosCvData(): DosCvData {
  const summary = stripMarkdownToText(personal.body.raw);

  const contacts: DosContactRow[] = [
    { key: 'Location', value: personal.location },
  ];
  if (personal.phone) {
    contacts.push({ key: 'Phone', value: personal.phone });
  }
  if (personal.email) {
    contacts.push({ key: 'Email', value: personal.email });
  }
  if (personal.website) {
    contacts.push({ key: 'Website', value: personal.website });
  }

  const skills = allSkills.map((skill) => ({
    category: skill.title,
    items: itemsFromSkillBody(stripMarkdownToText(skill.body.raw)),
  }));

  const jobs: DosJob[] = sortedProfessionalExperiences.map((exp) => {
    const parsed = parseExperienceBody(exp.body.raw);
    const years = jobYears(exp);
    return {
      title: exp.title,
      company: exp.organization,
      dates: formatJobDates(exp.startDate, exp.endDate),
      tableDates: formatCompactJobDates(exp.startDate, exp.endDate),
      bullets: parsed.bullets,
      projects: parsed.projects,
      startYear: years.start,
      endYear: years.end,
    };
  });

  const achievements: DosAchievement[] = sortedAchievements.map((item) => {
    const bodyText = stripHtmlToText(item.body.html, true);
    const orgLabel = sanitizeDosText(item.organization);
    const lines = bodyText
      .split(/\n+/)
      .map((line) => sanitizeDosText(line))
      .filter((line) => {
        if (!line) {
          return false;
        }
        if (line === orgLabel || line === `${orgLabel}.`) {
          return false;
        }
        if (/^achievement:?$/i.test(line)) {
          return false;
        }
        return true;
      });
    return {
      title: sanitizeDosText(item.achievement),
      organization: orgLabel,
      year: item.completionYear ?? undefined,
      lines,
    };
  });

  const hobbies = stripMarkdownToText(additionalInfo.body.raw);

  const timelineStart = Math.floor(
    jobs.reduce(
      (min, j) => Math.min(min, j.startYear),
      jobs[0]?.startYear ?? 2010,
    ),
  );

  return {
    bannerName: `${personal.givenName} ${personal.familyName}`.toUpperCase(),
    subtitle: `${personal.title}  ·  6× Sitecore MVP  ·  AI engineer`,
    summary,
    contacts,
    skills,
    jobs,
    achievements,
    hobbies,
    timelineEndYear: Math.max(2026, timelineStart + 16),
  };
}

export function timelineEntries(
  jobs: DosJob[],
  timelineStart = 2010,
): Array<{ label: string; start: number; end: number }> {
  return jobs.map((job) => ({
    label: companyShort(job.company).padEnd(9, ' ').slice(0, 9),
    start: job.startYear,
    end: job.endYear,
  }));
}

export function contactKeyLabel(row: DosContactRow): string {
  return contactLabel(row.key);
}
