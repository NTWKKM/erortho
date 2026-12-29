import { Bone, Moon, Sun, Syringe } from 'lucide-react';
import type { FractureId, FractureTopic, PatientGroup } from '../types/fracture';
import { TopicNavBar } from './TopicNavBar';

interface HeaderProps {
  topics: FractureTopic[];
  patientGroup: PatientGroup;
  selectedId: FractureId;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenOpenFxGuide: () => void;
  onChangePatientGroup: (group: PatientGroup) => void;
  onSelectFracture: (id: FractureId) => void;
}

export function Header({
  topics,
  patientGroup,
  selectedId,
  isDark,
  onToggleTheme,
  onOpenOpenFxGuide,
  onChangePatientGroup,
  onSelectFracture,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper">
      <div className="mx-auto flex h-13 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Wordmark + Topic Picker */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 items-center gap-2">
            <Bone className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <h1 className="hidden whitespace-nowrap text-sm font-medium tracking-tight text-ink sm:block">
              ER Ortho
            </h1>
          </div>

          <span className="hidden h-4 w-px shrink-0 bg-rule sm:block" aria-hidden="true" />

          <TopicNavBar
            topics={topics}
            patientGroup={patientGroup}
            selectedId={selectedId}
            onChangePatientGroup={onChangePatientGroup}
            onSelectFracture={onSelectFracture}
          />
        </div>

        {/* Right: Quiet Utilities */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenOpenFxGuide}
            data-testid="open-fx-guide-button"
            aria-label="Open Gustilo-Anderson Open Fracture Guide"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-2.5 text-xs font-medium text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink"
          >
            <Syringe className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
            <span>Open Fx</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light clinical mode' : 'Switch to PACS dark mode'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
