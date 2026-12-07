'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type {
  DosListEntry,
  DosSitePayload,
  DosViewContent,
} from 'src/lib/dos-site/types';
import {
  pathToKey,
  runDosCommand,
  resolveContentIdForEntry,
} from 'src/lib/dos-site/commands';
import DosBootScreen from './DosBootScreen';
import DosContentView from './DosContentView';
import DosImageModal from './DosImageModal';

type DosSiteAppProps = {
  payload: DosSitePayload;
};

type PanelFocus = 'left' | 'right';

function segmentsFromCwd(cwd: string): string[] {
  if (!cwd) {
    return [];
  }
  return cwd.split('/').filter(Boolean);
}

function entriesForPath(
  payload: DosSitePayload,
  segments: string[],
): DosListEntry[] {
  return payload.entriesByPath[pathToKey(segments)] ?? [];
}

export default function DosSiteApp({ payload }: DosSiteAppProps) {
  const router = useRouter();
  const [booting, setBooting] = useState(true);
  const [cwdSegments, setCwdSegments] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activePanel, setActivePanel] = useState<PanelFocus>('left');
  const [viewContentId, setViewContentId] = useState<string | null>(
    'file:profile',
  );
  const [mobileView, setMobileView] = useState<'list' | 'view'>('list');
  const [imagePreview, setImagePreview] = useState<{
    src: string;
    alt: string;
  } | null>(null);
  const [cmdInput, setCmdInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [cmdFocused, setCmdFocused] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const viewerWrapRef = useRef<HTMLDivElement>(null);
  const cmdRef = useRef<HTMLInputElement>(null);

  const listEntries = useMemo(
    () => entriesForPath(payload, cwdSegments),
    [payload, cwdSegments],
  );

  const selectedEntry = listEntries[selectedIndex] ?? null;

  const viewContent: DosViewContent | null = useMemo(() => {
    if (!viewContentId) {
      return null;
    }
    return payload.contents[viewContentId] ?? null;
  }, [payload, viewContentId]);

  const cwdLabel = useMemo(() => {
    return `C:\\JACK${cwdSegments.length ? '\\' + cwdSegments.join('\\') : ''}`;
  }, [cwdSegments]);

  const openEntry = useCallback((entry: DosListEntry) => {
    if (entry.kind === 'dir') {
      if (entry.id.startsWith('dir:')) {
        const folder = entry.id.slice(4);
        setCwdSegments([folder]);
        setSelectedIndex(0);
        return;
      }
      if (entry.id.startsWith('file:expertise:')) {
        setCwdSegments([entry.name]);
        setSelectedIndex(0);
        return;
      }
    }
    const id = resolveContentIdForEntry(entry);
    setViewContentId(id);
    setActivePanel('right');
    setMobileView('view');
  }, []);

  const goUp = useCallback(() => {
    if (cwdSegments.length === 0) {
      return;
    }
    const folder = cwdSegments[0];
    if (['EXPERIENC', 'EXPERTIS', 'BLOG'].includes(folder)) {
      setCwdSegments([]);
    } else if (payload.entriesByPath[folder]) {
      setCwdSegments(['EXPERTIS']);
    } else {
      setCwdSegments(cwdSegments.slice(0, -1));
    }
    setSelectedIndex(0);
    setMobileView('list');
    setActivePanel('left');
  }, [cwdSegments, payload.entriesByPath]);

  const showHelp = useCallback(() => {
    setViewContentId(payload.helpContentId);
    setActivePanel('right');
    setMobileView('view');
  }, [payload.helpContentId]);

  const downloadCv = useCallback(() => {
    window.open('/api/pdf', '_blank', 'noopener,noreferrer');
  }, []);

  const quit = useCallback(() => {
    router.push('/');
  }, [router]);

  const submitCommand = useCallback(
    (line: string) => {
      const result = runDosCommand(line, cwdSegments, payload);
      setCwdSegments(segmentsFromCwd(result.cwd));
      if (result.shouldExit) {
        quit();
        return;
      }
      if (result.viewContentId) {
        setViewContentId(result.viewContentId);
        setMobileView('view');
      }
      const filtered = result.lines.filter((l) => l !== '__CLS__');
      if (filtered.length) {
        setCmdHistory((h) => [...h.slice(-4), ...filtered]);
      }
    },
    [cwdSegments, payload, quit],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (imagePreview) {
        if (e.key === 'Escape') {
          setImagePreview(null);
        }
        return;
      }

      if (cmdFocused) {
        if (e.key === 'Escape') {
          cmdRef.current?.blur();
          setCmdFocused(false);
        }
        return;
      }

      switch (e.key) {
        case 'F1':
          e.preventDefault();
          showHelp();
          break;
        case 'F3':
          e.preventDefault();
          if (viewContent?.externalUrl) {
            window.open(
              viewContent.externalUrl,
              '_blank',
              'noopener,noreferrer',
            );
          } else if (viewContent?.blocks) {
            const link = viewContent.blocks
              .flatMap((b) =>
                b.type === 'paragraph' || b.type === 'bullet' ? b.spans : [],
              )
              .find((s) => s.href);
            if (link?.href) {
              window.open(link.href, '_blank', 'noopener,noreferrer');
            }
          }
          break;
        case 'F5':
          e.preventDefault();
          downloadCv();
          break;
        case 'F9':
          e.preventDefault();
          setActivePanel('left');
          setMobileView('list');
          listRef.current?.focus();
          break;
        case 'F10':
          e.preventDefault();
          quit();
          break;
        case 'Tab':
          e.preventDefault();
          setActivePanel((p) => (p === 'left' ? 'right' : 'left'));
          if (activePanel === 'left') {
            viewerWrapRef.current?.focus();
          } else {
            listRef.current?.focus();
          }
          break;
        case 'ArrowUp':
          if (activePanel === 'left' && listEntries.length) {
            e.preventDefault();
            setSelectedIndex((i) => Math.max(0, i - 1));
          }
          break;
        case 'ArrowDown':
          if (activePanel === 'left' && listEntries.length) {
            e.preventDefault();
            setSelectedIndex((i) => Math.min(listEntries.length - 1, i + 1));
          }
          break;
        case 'Enter':
          if (activePanel === 'left' && selectedEntry) {
            e.preventDefault();
            openEntry(selectedEntry);
          }
          break;
        case 'Backspace':
          if (activePanel === 'left') {
            e.preventDefault();
            goUp();
          } else {
            setActivePanel('left');
            setMobileView('list');
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activePanel,
    cmdFocused,
    downloadCv,
    goUp,
    imagePreview,
    listEntries.length,
    openEntry,
    quit,
    selectedEntry,
    showHelp,
    viewContent,
  ]);

  useEffect(() => {
    const el = listRef.current?.querySelector('[data-selected="true"]');
    el?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex, cwdSegments]);

  useEffect(() => {
    viewerWrapRef.current?.scrollTo({ top: 0, left: 0 });
  }, [viewContentId]);

  const menuItems = [
    'File',
    'Profile',
    'Experience',
    'Skills',
    'Contact',
    'Help',
  ];

  const onMenuClick = (item: string) => {
    switch (item) {
      case 'File':
        setCwdSegments([]);
        setSelectedIndex(0);
        break;
      case 'Profile':
        setViewContentId('file:profile');
        setMobileView('view');
        break;
      case 'Experience':
        setCwdSegments(['EXPERIENC']);
        setSelectedIndex(0);
        setMobileView('list');
        break;
      case 'Skills':
        setViewContentId('file:skills');
        setMobileView('view');
        break;
      case 'Contact':
        setViewContentId('file:contact');
        setMobileView('view');
        break;
      case 'Help':
        showHelp();
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => {
      if (mq.matches) {
        setMobileView('view');
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  if (booting) {
    return (
      <DosBootScreen
        owner={payload.ownerLabel}
        onDone={() => setBooting(false)}
      />
    );
  }

  const showList = mobileView === 'list';
  const showContent = mobileView === 'view';

  return (
    <div
      className="dos-app"
      role="application"
      aria-label="DOS mode portfolio browser"
    >
      <nav className="dos-menubar" aria-label="Main menu">
        {menuItems.map((item) => (
          <button
            key={item}
            type="button"
            className="dos-menu-item"
            onClick={() => onMenuClick(item)}
          >
            <span className="dos-menu-hot">{item[0]}</span>
            {item.slice(1)}
          </button>
        ))}
      </nav>

      <div
        className={`dos-panels ${activePanel === 'left' ? 'dos-focus-left' : 'dos-focus-right'}`}
      >
        <section
          className={`dos-panel dos-panel-left ${showList ? '' : 'dos-panel-hidden-mobile'}`}
          aria-label="File list"
        >
          <div className="dos-panel-outer">
            <DosPanelHeader
              title={` ${cwdLabel} `}
              active={activePanel === 'left'}
            />
            <div className="dos-panel-body">
              <div
                className="dos-file-list"
                ref={listRef}
                tabIndex={0}
                role="listbox"
                aria-activedescendant={
                  selectedEntry ? `dos-entry-${selectedIndex}` : undefined
                }
              >
                <div className="dos-list-header dos-tone-g" aria-hidden="true">
                  <span className="dos-col-name">Name</span>
                  <span className="dos-col-size">Size</span>
                  <span className="dos-col-date">Date</span>
                </div>
                {listEntries.map((entry, index) => (
                  <button
                    key={entry.id}
                    id={`dos-entry-${index}`}
                    type="button"
                    role="option"
                    aria-selected={index === selectedIndex}
                    data-selected={index === selectedIndex ? 'true' : undefined}
                    className={`dos-list-row ${index === selectedIndex ? 'dos-row-sel' : ''}`}
                    onClick={() => {
                      setSelectedIndex(index);
                      openEntry(entry);
                    }}
                    onDoubleClick={() => openEntry(entry)}
                  >
                    <span className="dos-col-name">
                      {entry.kind === 'dir'
                        ? `<${entry.name}>`
                        : entry.displayName}
                    </span>
                    <span className="dos-col-size">{entry.sizeLabel}</span>
                    <span className="dos-col-date">{entry.dateLabel}</span>
                  </button>
                ))}
                {listEntries.length === 0 ? (
                  <div className="dos-list-empty dos-tone-g">No files</div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <section
          className={`dos-panel dos-panel-right ${showContent ? '' : 'dos-panel-hidden-mobile'}`}
          aria-label="File viewer"
        >
          <div className="dos-panel-outer">
            <DosPanelHeader title=" View " active={activePanel === 'right'} />
            <div className="dos-panel-body">
              <div className="dos-viewer-wrap" tabIndex={0} ref={viewerWrapRef}>
                <DosContentView
                  content={viewContent}
                  onOpenImage={(src, alt) => setImagePreview({ src, alt })}
                />
              </div>
              <button
                type="button"
                className="dos-mobile-back dos-tone-fn"
                onClick={() => {
                  setMobileView('list');
                  setActivePanel('left');
                }}
              >
                Esc Back
              </button>
            </div>
          </div>
        </section>
      </div>

      {cmdHistory.length > 0 ? (
        <DosCmdOutput lines={cmdHistory} onClear={() => setCmdHistory([])} />
      ) : null}

      <form
        className="dos-command-line"
        onSubmit={(e) => {
          e.preventDefault();
          submitCommand(cmdInput);
          setCmdInput('');
        }}
        aria-label="Command line"
      >
        <label htmlFor="dos-cmd" className="dos-prompt dos-tone-y">
          C:\JACK&gt;
        </label>
        <input
          id="dos-cmd"
          ref={cmdRef}
          className="dos-cmd-input"
          value={cmdInput}
          onChange={(e) => setCmdInput(e.target.value)}
          onFocus={() => setCmdFocused(true)}
          onBlur={() => setCmdFocused(false)}
          autoComplete="off"
          spellCheck={false}
          aria-describedby="dos-cmd-hint"
        />
        <span id="dos-cmd-hint" className="dos-sr-text">
          Type help for commands
        </span>
        <span className="dos-cursor-blink" aria-hidden="true">
          █
        </span>
      </form>

      <footer className="dos-fn-bar" aria-label="Function keys">
        <FnButton label="F1" text="Help" onClick={showHelp} />
        <FnButton label="F3" text="View" onClick={() => {}} />
        <FnButton label="F5" text="CV" onClick={downloadCv} />
        <FnButton
          label="F9"
          text="Menu"
          onClick={() => {
            setMobileView('list');
            setActivePanel('left');
          }}
        />
        <FnButton label="F10" text="Quit" onClick={quit} />
      </footer>

      <DosImageModal
        src={imagePreview?.src ?? null}
        alt={imagePreview?.alt ?? ''}
        onClose={() => setImagePreview(null)}
      />
    </div>
  );
}

function DosPanelHeader({ title, active }: { title: string; active: boolean }) {
  return (
    <div
      className={`dos-panel-title ${active ? 'dos-panel-title-active' : ''}`}
    >
      {title}
    </div>
  );
}

function FnButton({
  label,
  text,
  onClick,
}: {
  label: string;
  text: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="dos-fn-btn"
      onClick={onClick}
      aria-label={`${label} ${text}`}
    >
      <span className="dos-fn-label">{label}</span> {text}
    </button>
  );
}

function DosCmdOutput({
  lines,
  onClear,
}: {
  lines: string[];
  onClear: () => void;
}) {
  return (
    <div className="dos-cmd-output" aria-live="polite">
      {lines.map((line, i) => (
        <div key={i}>{line}</div>
      ))}
      <button type="button" className="dos-cmd-clear" onClick={onClear}>
        cls
      </button>
    </div>
  );
}
