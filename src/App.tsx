import { useEffect, useMemo, useState } from 'react';
import { Bone } from 'lucide-react';
import type { BodyView, FractureId, PatientGroup } from './types/fracture';
import { FRACTURE_TOPICS, getFractureById } from './data';
import { SkeletonViewer } from './components/skeleton/SkeletonViewer';
import { Header } from './components/Header';
import { DetailPanel } from './components/DetailPanel';

const THEME_STORAGE_KEY = 'erortho-theme';

function getInitialDark(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Ignore storage access errors
  }
  return false;
}

export function App() {
  const [isDark, setIsDark] = useState<boolean>(getInitialDark);
  const [patientGroup, setPatientGroup] = useState<PatientGroup>('adult');
  const [view, setView] = useState<BodyView>('anterior');
  const [selectedId, setSelectedId] = useState<FractureId>(() => {
    const preferred = getFractureById('adult-distal-radius');
    if (preferred) return preferred.id;
    return FRACTURE_TOPICS[0]?.id ?? 'adult-distal-radius';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.removeAttribute('data-theme');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage access errors
    }
  }, [isDark]);

  const groupTopics = useMemo(
    () => FRACTURE_TOPICS.filter((topic) => topic.patientGroup === patientGroup),
    [patientGroup],
  );

  const selectedTopic = useMemo(() => {
    const direct = getFractureById(selectedId);
    if (direct) return direct;
    return groupTopics[0] ?? FRACTURE_TOPICS[0];
  }, [selectedId, groupTopics]);

  function handleSelectFracture(id: FractureId) {
    setSelectedId(id);
    const topic = getFractureById(id);
    if (topic && topic.patientGroup !== patientGroup) {
      setPatientGroup(topic.patientGroup);
    }
  }

  function handleSelectFromSearch(id: FractureId, group: PatientGroup) {
    setPatientGroup(group);
    setSelectedId(id);
  }

  function handleChangePatientGroup(nextGroup: PatientGroup) {
    setPatientGroup(nextGroup);
    const current = getFractureById(selectedId);
    if (!current || current.patientGroup !== nextGroup) {
      const defaultId: FractureId =
        nextGroup === 'pediatric' ? 'peds-supracondylar' : 'adult-distal-radius';
      const fallback = getFractureById(defaultId)
        ?? FRACTURE_TOPICS.find((t) => t.patientGroup === nextGroup);
      if (fallback) {
        setSelectedId(fallback.id);
      } else {
        setSelectedId(defaultId);
      }
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors">
      <Header
        topics={FRACTURE_TOPICS}
        patientGroup={patientGroup}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onSelectTopic={handleSelectFromSearch}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:py-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Interactive Skeleton + Quick-Select Pills */}
          <aside className="space-y-4 lg:sticky lg:top-20 lg:col-span-4 xl:col-span-4">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-sm sm:p-4">
              <SkeletonViewer
                patientGroup={patientGroup}
                view={view}
                selectedId={selectedTopic?.id ?? selectedId}
                onSelectFracture={handleSelectFracture}
                onChangePatientGroup={handleChangePatientGroup}
                onChangeView={setView}
              />
            </div>

            {groupTopics.length > 0 && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-sm">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {patientGroup === 'adult' ? 'Adult' : 'Pediatric'} Quick Select
                  </h2>
                  <span className="text-[11px] font-medium text-[var(--text-muted)]">
                    {groupTopics.length} topics
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {groupTopics.map((topic) => {
                    const active = selectedTopic?.id === topic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => handleSelectFracture(topic.id)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/50 hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {topic.name.replace(/ Fracture$/i, '')}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>

          {/* Right Column: Detail Panel or Empty State */}
          <section className="lg:col-span-8 xl:col-span-8">
            {selectedTopic ? (
              <DetailPanel topic={selectedTopic} />
            ) : (
              <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                  <Bone className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  Atlas Data Loading
                </h2>
                <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">
                  No fracture topics are registered yet. Once adult and pediatric trauma modules
                  are connected, select any anatomical region on the skeleton to inspect its
                  classification, radiographic limits, and operative decision checker.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
