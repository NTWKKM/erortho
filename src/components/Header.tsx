import { useEffect, useMemo, useRef, useState } from 'react';
import { Bone, Moon, Search, Sun, X } from 'lucide-react';
import type { FractureId, FractureTopic, PatientGroup } from '../types/fracture';

interface HeaderProps {
  topics: FractureTopic[];
  patientGroup: PatientGroup;
  isDark: boolean;
  onToggleTheme: () => void;
  onSelectTopic: (id: FractureId, group: PatientGroup) => void;
}

export function Header({
  topics,
  patientGroup,
  isDark,
  onToggleTheme,
  onSelectTopic,
}: HeaderProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const counts = useMemo(() => {
    let adult = 0;
    let pediatric = 0;
    for (const topic of topics) {
      if (topic.patientGroup === 'adult') adult += 1;
      else pediatric += 1;
    }
    return { adult, pediatric };
  }, [topics]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return topics
      .filter((topic) => {
        if (
          topic.name.toLowerCase().includes(q) ||
          topic.region.toLowerCase().includes(q) ||
          topic.classificationSystem.toLowerCase().includes(q) ||
          topic.summary.toLowerCase().includes(q)
        ) {
          return true;
        }
        return topic.subtypes.some(
          (sub) =>
            sub.name.toLowerCase().includes(q) ||
            sub.shortLabel.toLowerCase().includes(q) ||
            sub.description.toLowerCase().includes(q),
        );
      })
      .slice(0, 8);
  }, [query, topics]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSelect(topic: FractureTopic) {
    onSelectTopic(topic.id, topic.patientGroup);
    setQuery('');
    setIsOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:gap-3 sm:px-6 sm:py-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-white shadow-sm sm:h-9 sm:w-9">
            <Bone className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-sm font-bold tracking-tight text-[var(--text-primary)] sm:text-lg">
                ER Ortho Trauma Atlas
              </h1>
              <span className="hidden rounded-full border border-[var(--border-subtle)] bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--accent-primary)] sm:inline-flex">
                Orthobullets-Aligned · Offline PWA
              </span>
            </div>
            <p className="hidden text-[11px] text-[var(--text-muted)] sm:block">
              Rapid bedside classification, radiographic limits &amp; operative decision support
            </p>
          </div>
        </div>

        {/* Search */}
        <div
          ref={searchContainerRef}
          className="relative order-3 w-full sm:order-2 sm:max-w-sm sm:flex-1 lg:max-w-md"
        >
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              placeholder="Search bone, eponym, or classification..."
              aria-label="Search fractures"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] py-1.5 pl-9 pr-8 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20 sm:py-2"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setIsOpen(false);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {isOpen && query.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-lg">
              {results.length > 0 ? (
                <ul className="divide-y divide-[var(--border-subtle)]" role="listbox">
                  {results.map((topic) => (
                    <li key={topic.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(topic)}
                        className="flex w-full items-start justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--bg-surface-muted)]"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                            {topic.name}
                          </div>
                          <div className="truncate text-xs text-[var(--text-secondary)]">
                            {topic.region} · {topic.classificationSystem}
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                          {topic.patientGroup === 'adult' ? 'Adult' : 'Peds'}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="px-4 py-3 text-sm text-[var(--text-muted)]">
                  No fracture topics match &ldquo;{query}&rdquo;.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Controls */}
        <div className="order-2 flex items-center gap-2 sm:order-3">
          <div className="hidden items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] md:flex">
            <span
              className={
                patientGroup === 'adult' ? 'font-bold text-[var(--accent-primary)]' : undefined
              }
            >
              Adult {counts.adult}
            </span>
            <span className="text-[var(--border-strong)]">·</span>
            <span
              className={
                patientGroup === 'pediatric' ? 'font-bold text-[var(--accent-primary)]' : undefined
              }
            >
              Peds {counts.pediatric}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light clinical mode' : 'Switch to PACS dark mode'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span className="hidden sm:inline">PACS Dark</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
