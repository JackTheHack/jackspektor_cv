import fs from 'node:fs';
import path from 'node:path';
import {
  additionalInfo,
  allCaseStudies,
  allExpertises,
  allSkills,
  personal,
  type CaseStudy,
  type Expertise,
  type ProfessionalExperience,
} from '@content';
import { Article } from 'src/helpers/parseRss';
import {
  sortedAchievements,
  sortedProfessionalExperiences,
  fullName,
} from 'src/helpers/utils';
import { stripMarkdownToText } from 'src/lib/cv-dos/text';
import { links } from 'edit-me/config/links';
import { htmlToDosBlocks, labelLine, linesFromPlain } from './htmlToDos';
import type {
  DosBlock,
  DosListEntry,
  DosSitePayload,
  DosViewContent,
} from './types';

const ROOT = '';

function fileDate(): string {
  return '12-07-26';
}

function entry(
  id: string,
  name: string,
  kind: 'file' | 'dir',
  parentPath: string,
  sizeLabel = kind === 'dir' ? '<DIR>' : '  4,096',
): DosListEntry {
  return {
    id,
    name,
    displayName: name,
    kind,
    sizeLabel,
    dateLabel: fileDate(),
    parentPath,
  };
}

function jobFileName(exp: ProfessionalExperience): string {
  const org = exp.organization
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
  return `${org || 'JOB'}.JOB`;
}

function expertiseFolderName(exp: Expertise): string {
  const map: Record<string, string> = {
    sitecore: 'SITECORE',
    ai: 'AI',
    dotnet: 'DOTNET',
    nextjs: 'NEXTJS',
    reactnative: 'REACTNT',
    flutter: 'FLUTTER',
  };
  return map[exp.slug] ?? exp.slug.toUpperCase().slice(0, 8);
}

function jobContent(exp: ProfessionalExperience): DosViewContent {
  const blocks = htmlToDosBlocks(exp.body.html);
  blocks.unshift(
    labelLine('TITLE', exp.title),
    labelLine('COMPANY', exp.organization),
    labelLine(
      'DATES',
      `${exp.startDate}${exp.endDate ? ` – ${exp.endDate}` : ' – Present'}`,
    ),
    { type: 'blank' },
  );

  if (exp.previousTitles?.length) {
    blocks.push({
      type: 'heading',
      level: 3,
      spans: [{ text: 'Previous titles', tone: 'heading' }],
    });
    for (const pt of exp.previousTitles) {
      blocks.push({
        type: 'bullet',
        spans: [
          { text: '► ', tone: 'bullet' },
          {
            text: `${pt.title} (${pt.startDate}–${pt.endDate})`,
            tone: 'normal',
          },
        ],
      });
    }
  }

  return {
    title: exp.organization,
    pathLabel: `C:\\JACK\\EXPERIENC\\${jobFileName(exp)}`,
    blocks,
  };
}

function caseStudyBlocks(caseStudy: CaseStudy): DosViewContent['blocks'] {
  const blocks = htmlToDosBlocks(caseStudy.body.html);
  blocks.unshift(
    {
      type: 'heading',
      level: 2,
      spans: [{ text: `Case study: ${caseStudy.title}`, tone: 'heading' }],
    },
    labelLine('ORG', caseStudy.organization),
  );
  if (caseStudy.url) {
    blocks.push({
      type: 'paragraph',
      spans: [
        { text: 'URL: ', tone: 'label' },
        { text: caseStudy.url, tone: 'link', href: caseStudy.url },
      ],
    });
  }

  const images = caseStudy.images ?? [];
  images.forEach((src, index) => {
    const alt =
      caseStudy.imageAlts?.[index] ??
      `${caseStudy.organization ?? caseStudy.title} screenshot ${index + 1}`;
    const caption = caseStudy.imageCaptions?.[index];
    blocks.push({ type: 'blank' });
    blocks.push({ type: 'image', src, alt, caption });
  });

  return blocks;
}

function expertiseContent(exp: Expertise): DosViewContent {
  const blocks = htmlToDosBlocks(exp.body.html);
  let caseStudy: CaseStudy | undefined;
  if (exp.caseStudy) {
    caseStudy = allCaseStudies.find(
      (cs) => cs._raw.flattenedPath === exp.caseStudy,
    );
  }
  if (caseStudy) {
    blocks.push({ type: 'blank' });
    blocks.push(...caseStudyBlocks(caseStudy));
  }

  return {
    title: exp.title,
    pathLabel: `C:\\JACK\\EXPERTIS\\${expertiseFolderName(exp)}\\README.MD`,
    blocks,
  };
}

function profileContent(): DosViewContent {
  const summary = stripMarkdownToText(personal.body.raw);
  const blocks = [
    {
      type: 'heading' as const,
      level: 1,
      spans: [{ text: fullName.toUpperCase(), tone: 'heading' as const }],
    },
    {
      type: 'paragraph' as const,
      spans: [{ text: personal.title, tone: 'normal' as const }],
    },
    { type: 'blank' as const },
    ...linesFromPlain(summary),
    { type: 'blank' as const },
    labelLine('LOCATION', personal.location),
  ];
  if (personal.phone) {
    blocks.push(labelLine('PHONE', personal.phone));
  }
  if (personal.email) {
    blocks.push(labelLine('EMAIL', personal.email));
  }
  if (personal.website) {
    blocks.push({
      type: 'paragraph',
      spans: [
        { text: 'WEB: ', tone: 'label' },
        {
          text: personal.website,
          tone: 'link',
          href: `https://${personal.website.replace(/^https?:\/\//, '')}`,
        },
      ],
    });
  }

  return {
    title: 'Profile',
    pathLabel: 'C:\\JACK\\PROFILE.TXT',
    blocks,
  };
}

function skillsContent(): DosViewContent {
  const blocks: DosViewContent['blocks'] = [
    {
      type: 'heading',
      level: 1,
      spans: [{ text: 'SKILLS.DAT', tone: 'heading' }],
    },
    { type: 'blank' },
  ];

  for (const skill of allSkills) {
    blocks.push({
      type: 'heading',
      level: 3,
      spans: [{ text: skill.title, tone: 'heading' }],
    });
    blocks.push(...htmlToDosBlocks(skill.body.html));
    blocks.push({ type: 'blank' });
  }

  return {
    title: 'Skills',
    pathLabel: 'C:\\JACK\\SKILLS.DAT',
    blocks,
  };
}

function contactContent(): DosViewContent {
  const blocks: DosViewContent['blocks'] = [
    {
      type: 'heading',
      level: 1,
      spans: [{ text: 'CONTACT.TXT', tone: 'heading' }],
    },
    { type: 'blank' },
    labelLine('NAME', fullName),
    labelLine('LOCATION', personal.location),
  ];
  if (personal.email) {
    blocks.push(labelLine('EMAIL', personal.email));
  }
  if (personal.phone) {
    blocks.push(labelLine('PHONE', personal.phone));
  }
  blocks.push({
    type: 'paragraph',
    spans: [
      { text: '► ', tone: 'bullet' },
      {
        text: 'Use the modern site contact form at /contact',
        tone: 'link',
        href: '/contact',
      },
    ],
  });
  blocks.push({ type: 'blank' });
  blocks.push({
    type: 'heading',
    level: 3,
    spans: [{ text: 'Social links', tone: 'heading' }],
  });
  for (const link of links) {
    blocks.push({
      type: 'bullet',
      spans: [
        { text: '► ', tone: 'bullet' },
        { text: link.title, tone: 'link', href: link.href },
      ],
    });
  }

  return {
    title: 'Contact',
    pathLabel: 'C:\\JACK\\CONTACT.TXT',
    blocks,
  };
}

function helpContent(): DosViewContent {
  const lines = [
    'Norton Commander — DOS mode help',
    '',
    'Arrow keys — move selection in the file list',
    'Enter — open folder or view file in the right panel',
    'Backspace — go up one directory (mobile: back to list)',
    'Tab — switch between file list and content panel',
    '',
    'F1 Help   F3 View selected link',
    'F5 Download CV (PDF)   F9 Menu   F10 Quit (exit to site)',
    '',
    'Command line: help, dir, cd, type, cls, exit',
    'Example: cd EXPERTIS   type PROFILE.TXT',
  ];
  return {
    title: 'Help',
    pathLabel: 'C:\\JACK\\HELP.TXT',
    blocks: linesFromPlain(lines.join('\n')),
  };
}

function achievementsAppendix(): DosBlock[] {
  const blocks: DosViewContent['blocks'] = [];
  if (sortedAchievements.length === 0) {
    return blocks;
  }
  blocks.push({
    type: 'heading',
    level: 2,
    spans: [{ text: 'Achievements', tone: 'heading' }],
  });
  for (const item of sortedAchievements) {
    blocks.push({
      type: 'bullet',
      spans: [
        { text: '► ', tone: 'bullet' },
        {
          text: `${item.achievement} — ${item.organization}${item.completionYear ? ` (${item.completionYear})` : ''}`,
          tone: 'normal',
        },
      ],
    });
  }
  blocks.push({ type: 'blank' });
  blocks.push({
    type: 'heading',
    level: 3,
    spans: [
      { text: stripMarkdownToText(additionalInfo.title), tone: 'heading' },
    ],
  });
  blocks.push(...linesFromPlain(stripMarkdownToText(additionalInfo.body.raw)));
  return blocks;
}

function blogArticleContent(article: Article, index: number): DosViewContent {
  return {
    title: article.title,
    pathLabel: `C:\\JACK\\BLOG\\POST${String(index + 1).padStart(2, '0')}.URL`,
    blocks: [
      {
        type: 'heading',
        level: 2,
        spans: [{ text: article.title, tone: 'heading' }],
      },
      labelLine('PUBLISHED', article.pubDate),
      { type: 'blank' },
      {
        type: 'paragraph',
        spans: [
          { text: 'Read on Medium: ', tone: 'label' },
          { text: article.link, tone: 'link', href: article.link },
        ],
      },
    ],
    externalUrl: article.link,
  };
}

export function detectPdfDosRoute(): boolean {
  try {
    const routePath = path.join(process.cwd(), 'src/app/api/pdf-dos/route.tsx');
    return fs.existsSync(routePath);
  } catch {
    return false;
  }
}

export async function buildDosSitePayload(
  articles: Article[],
): Promise<DosSitePayload> {
  const contents: Record<string, DosViewContent> = {};
  const entriesByPath: Record<string, DosListEntry[]> = {};

  const profileId = 'file:profile';
  const profileBlocks = profileContent();
  profileBlocks.blocks.push(...achievementsAppendix());
  contents[profileId] = profileBlocks;

  const jobEntries: DosListEntry[] = [];
  sortedProfessionalExperiences.forEach((exp) => {
    const name = jobFileName(exp);
    const id = `file:job:${exp._raw.flattenedPath}`;
    contents[id] = jobContent(exp);
    jobEntries.push(entry(id, name, 'file', 'EXPERIENC'));
  });
  entriesByPath.EXPERIENC = jobEntries;

  const expertiseEntries: DosListEntry[] = [];
  const expertiseOrder = [
    'sitecore',
    'ai',
    'dotnet',
    'nextjs',
    'reactnative',
    'flutter',
  ];
  const expertises = expertiseOrder
    .map((slug) => allExpertises.find((e) => e.slug === slug))
    .filter((e): e is Expertise => Boolean(e));

  for (const exp of expertises) {
    const folder = expertiseFolderName(exp);
    const id = `file:expertise:${exp.slug}`;
    contents[id] = expertiseContent(exp);
    expertiseEntries.push(entry(id, folder, 'dir', 'EXPERTIS'));
    entriesByPath[folder] = [
      entry(id, 'README.MD', 'file', folder),
      entry(`${id}:case`, 'CASESTDY.TXT', 'file', folder),
    ];
    if (exp.caseStudy) {
      const cs = allCaseStudies.find(
        (c) => c._raw.flattenedPath === exp.caseStudy,
      );
      if (cs) {
        contents[`${id}:case`] = {
          title: cs.title,
          pathLabel: `C:\\JACK\\EXPERTIS\\${folder}\\CASESTDY.TXT`,
          blocks: caseStudyBlocks(cs),
        };
      }
    }
  }
  entriesByPath.EXPERTIS = expertiseEntries;

  const blogEntries: DosListEntry[] = [];
  articles.forEach((article, index) => {
    const name = `POST${String(index + 1).padStart(2, '0')}.URL`;
    const id = `file:blog:${index}`;
    contents[id] = blogArticleContent(article, index);
    blogEntries.push(entry(id, name, 'file', 'BLOG'));
  });
  entriesByPath.BLOG = blogEntries;

  const skillsId = 'file:skills';
  contents[skillsId] = skillsContent();

  const contactId = 'file:contact';
  contents[contactId] = contactContent();

  const helpId = 'file:help';
  contents[helpId] = helpContent();

  const cvPdfId = 'file:cv-pdf';
  contents[cvPdfId] = {
    title: 'CV.PDF',
    pathLabel: 'C:\\JACK\\CV.PDF',
    blocks: [
      {
        type: 'paragraph',
        spans: [
          {
            text: 'Press F5 or Enter to download the printable CV (PDF).',
            tone: 'normal',
          },
        ],
      },
    ],
    downloadHref: '/api/pdf',
  };

  const hasPdfDos = detectPdfDosRoute();
  const cvDosPdfId = 'file:cv-dos-pdf';
  if (hasPdfDos) {
    contents[cvDosPdfId] = {
      title: 'CV-DOS.PDF',
      pathLabel: 'C:\\JACK\\CV-DOS.PDF',
      blocks: [
        {
          type: 'paragraph',
          spans: [
            {
              text: 'Download the Norton Commander CV as PDF via /api/pdf-dos',
              tone: 'normal',
            },
          ],
        },
      ],
      downloadHref: '/api/pdf-dos',
    };
  }

  const root: DosListEntry[] = [
    entry(profileId, 'PROFILE.TXT', 'file', ROOT),
    entry('dir:EXPERIENC', 'EXPERIENC', 'dir', ROOT),
    entry('dir:EXPERTIS', 'EXPERTIS', 'dir', ROOT),
    entry(skillsId, 'SKILLS.DAT', 'file', ROOT),
    entry('dir:BLOG', 'BLOG', 'dir', ROOT),
    entry(contactId, 'CONTACT.TXT', 'file', ROOT),
    entry(cvPdfId, 'CV.PDF', 'file', ROOT),
  ];
  if (hasPdfDos) {
    root.push(entry(cvDosPdfId, 'CV-DOS.PDF', 'file', ROOT));
  }
  entriesByPath[ROOT] = root;

  return {
    ownerLabel: fullName.toUpperCase(),
    volumeLabel: 'JACK',
    hasPdfDos,
    entriesByPath,
    contents,
    helpContentId: helpId,
  };
}
