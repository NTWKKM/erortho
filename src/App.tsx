import { useEffect, useMemo, useState } from 'react';
import { Bone } from 'lucide-react';
import type { AppViewMode, FractureId, PatientGroup } from './types/fracture';
import { FRACTURE_TOPICS, getFractureById } from './data';
import { Header } from './components/Header';
import { TopicNavBar } from './components/TopicNavBar';
import { DetailPanel, type SectionTab } from './components/DetailPanel';
import { ERQuickView, type AtlasJumpTab } from './components/ERQuickView';
import { OpenFractureModal } from './components/OpenFractureModal';
import { MODE_STORAGE_KEY, resolveInitialAppMode } from './utils/viewMode';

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

function getInitialAppMode(): AppViewMode {
  if (typeof window === 'undefined') return 'atlas';
  let queryMode: string | null = null;
  let savedMode: string | null = null;
  try {
    queryMode = new URLSearchParams(window.location.search).get('mode');
  } catch {
    // Ignore URL parsing errors
  }
  try {
    savedMode = window.localStorage.getItem(MODE_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
  return resolveInitialAppMode(window.innerWidth, queryMode, savedMode);
}

export function App() {
  const [isDark, setIsDark] = useState<boolean>(getInitialDark);
  const [isOpenFxModalOpen, setIsOpenFxModalOpen] = useState<boolean>(false);
  const [appMode, setAppMode] = useState<AppViewMode>(getInitialAppMode);
  const [requestedAtlasTab, setRequestedAtlasTab] = useState<{
    tab: SectionTab;
    nonce: number;
  } | null>(null);
  const [patientGroup, setPatientGroup] = useState<PatientGroup>('adult');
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
      root.setAttribute('data-mode', 'dark');
    } else {
      root.classList.remove('dark');
      root.removeAttribute('data-theme');
      root.setAttribute('data-mode', 'light');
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

  function handleChangeAppMode(nextMode: AppViewMode) {
    setAppMode(nextMode);
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage access errors
    }
  }

  function handleOpenAtlasFromQuick(tab: AtlasJumpTab = 'types') {
    setRequestedAtlasTab((prev) => ({ tab, nonce: (prev?.nonce ?? 0) + 1 }));
    handleChangeAppMode('atlas');
  }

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
    <div className="min-h-screen bg-paper text-ink transition-colors duration-200">
      <Header
        topics={FRACTURE_TOPICS}
        patientGroup={patientGroup}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onOpenOpenFxGuide={() => setIsOpenFxModalOpen(true)}
        onSelectTopic={handleSelectFromSearch}
      />

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 pt-3 pb-10 sm:px-6 lg:px-8">
        <TopicNavBar
          topics={FRACTURE_TOPICS}
          patientGroup={patientGroup}
          selectedId={selectedTopic?.id ?? selectedId}
          appMode={appMode}
          onChangeAppMode={handleChangeAppMode}
          onChangePatientGroup={handleChangePatientGroup}
          onSelectFracture={handleSelectFracture}
        />

        <section className="min-w-0">
          {selectedTopic ? (
            appMode === 'quick' ? (
              <ERQuickView topic={selectedTopic} onOpenAtlas={handleOpenAtlasFromQuick} />
            ) : (
              <DetailPanel
                topic={selectedTopic}
                isDark={isDark}
                requestedTab={requestedAtlasTab}
              />
            )
          ) : (
            <div className="ticks flex min-h-[320px] flex-col items-center justify-center rounded-card border border-rule bg-paper-2 p-8 text-center">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-control border border-rule bg-paper-3 text-accent">
                <Bone className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-medium text-ink">Atlas data loading</h2>
              <p className="mt-1.5 max-w-md text-sm text-ink-2">
                Select a fracture topic above to inspect its classification, 3D anatomy,
                radiographic limits, and operative triage checklist.
              </p>
            </div>
          )}
        </section>
      </main>

      <OpenFractureModal
        isOpen={isOpenFxModalOpen}
        initialPatientGroup={patientGroup}
        onClose={() => setIsOpenFxModalOpen(false)}
      />
    </div>
  );
}

export default App;
