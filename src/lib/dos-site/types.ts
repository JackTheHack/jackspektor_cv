export type DosTone =
  | 'normal'
  | 'heading'
  | 'link'
  | 'bullet'
  | 'label'
  | 'dim';

export type DosSpan = {
  text: string;
  tone: DosTone;
  href?: string;
};

export type DosBlock =
  | { type: 'heading'; level: number; spans: DosSpan[] }
  | { type: 'paragraph'; spans: DosSpan[] }
  | { type: 'bullet'; spans: DosSpan[] }
  | { type: 'blank' }
  | {
      type: 'image';
      src: string;
      alt: string;
      caption?: string;
    };

export type DosViewContent = {
  title: string;
  pathLabel: string;
  blocks: DosBlock[];
  externalUrl?: string;
  downloadHref?: string;
};

export type DosListEntry = {
  id: string;
  name: string;
  displayName: string;
  kind: 'file' | 'dir';
  sizeLabel: string;
  dateLabel: string;
  parentPath: string;
};

export type DosSitePayload = {
  ownerLabel: string;
  volumeLabel: string;
  hasPdfDos: boolean;
  entriesByPath: Record<string, DosListEntry[]>;
  contents: Record<string, DosViewContent>;
  helpContentId: string;
};

export type DosPath = string;
