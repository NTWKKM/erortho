import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplets,
  RotateCcw,
  ShieldAlert,
  Syringe,
  Table2,
  X,
} from 'lucide-react';
import type { PatientGroup } from '../types/fracture';
import {
  CONTAMINATION_META,
  GUSTILO_GRADES,
  TETANUS_OPTIONS,
  evaluateOpenFracturePlan,
  type AntibioticOrder,
  type ContaminationType,
  type GustiloGrade,
  type TetanusHistory,
} from '../utils/openFractureEngine';

interface OpenFractureModalProps {
  isOpen: boolean;
  initialPatientGroup: PatientGroup;
  onClose: () => void;
}

type ModalTab = 'builder' | 'compare';

const ADULT_WEIGHT_PRESETS = [70, 90, 125] as const;
const PEDS_WEIGHT_PRESETS = [15, 25, 45] as const;

const CONTAMINATION_LIST: readonly ContaminationType[] = [
  'standard',
  'soil-farm',
  'freshwater',
  'saltwater',
];

const SEVERITY_BADGE: Record<'nonop' | 'relative' | 'op', string> = {
  nonop: 'border-status-nonop/40 bg-status-nonop-bg text-status-nonop',
  relative: 'border-status-relative/40 bg-status-relative-bg text-status-relative',
  op: 'border-status-op/40 bg-status-op-bg text-status-op',
};

const ROLE_BADGE: Record<AntibioticOrder['role'], string> = {
  'Gram+': 'border-accent/40 bg-accent-soft text-accent',
  'Gram-': 'border-status-relative/40 bg-status-relative-bg text-status-relative',
  MRSA: 'border-status-op/40 bg-status-op-bg text-status-op',
  Anaerobe: 'border-status-op/40 bg-status-op-bg text-status-op',
  Aquatic: 'border-tone-physis/45 bg-tone-physis-bg text-tone-physis',
};

export function OpenFractureModal({
  isOpen,
  initialPatientGroup,
  onClose,
}: OpenFractureModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('builder');
  const [grade, setGrade] = useState<GustiloGrade>('I');
  const [patientGroup, setPatientGroup] = useState<PatientGroup>(initialPatientGroup);
  const [weightInput, setWeightInput] = useState<string>(
    initialPatientGroup === 'adult' ? '75' : '25',
  );
  const [pediatricUnder7, setPediatricUnder7] = useState<boolean>(false);
  const [severeBetaLactamAllergy, setSevereBetaLactamAllergy] = useState<boolean>(false);
  const [mrsaRisk, setMrsaRisk] = useState<boolean>(false);
  const [severelyImmunocompromised, setSeverelyImmunocompromised] = useState<boolean>(false);
  const [contamination, setContamination] = useState<ContaminationType>('standard');
  const [tetanusHistory, setTetanusHistory] = useState<TetanusHistory>('complete-ge5yr');
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const gradeButtonRefs = useRef<Partial<Record<GustiloGrade, HTMLButtonElement | null>>>({});

  // Sync cohort when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setPatientGroup(initialPatientGroup);
    setWeightInput(initialPatientGroup === 'adult' ? '75' : '25');
    if (initialPatientGroup === 'adult') setPediatricUnder7(false);
  }, [isOpen, initialPatientGroup]);

  // Close on Escape, trap focus inside dialog, restore focus on close, and lock body scroll
  useEffect(() => {
    if (!isOpen) return;
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const FOCUSABLE_SELECTOR =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const focusFirst = () => {
      const container = dialogRef.current;
      if (!container) return;
      const focusables = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        container.focus();
      }
    };
    const rafId = window.requestAnimationFrame(focusFirst);

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (e.shiftKey) {
          if (active === first || !dialogRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (openerRef.current && document.contains(openerRef.current)) {
        openerRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  const trimmedWeight = weightInput.trim();
  const parsedWeight = trimmedWeight === '' ? NaN : Number(trimmedWeight);
  const isWeightInvalid = !Number.isFinite(parsedWeight) || parsedWeight <= 0;
  const effectiveWeightKg = isWeightInvalid ? (patientGroup === 'adult' ? 75 : 25) : parsedWeight;

  const plan = useMemo(
    () =>
      evaluateOpenFracturePlan({
        grade,
        patientGroup,
        weightKg: effectiveWeightKg,
        pediatricUnder7,
        severeBetaLactamAllergy,
        mrsaRisk,
        severelyImmunocompromised,
        contamination,
        tetanusHistory,
      }),
    [
      grade,
      patientGroup,
      effectiveWeightKg,
      pediatricUnder7,
      severeBetaLactamAllergy,
      mrsaRisk,
      severelyImmunocompromised,
      contamination,
      tetanusHistory,
    ],
  );

  if (!isOpen) return null;

  function handleSwitchPatientGroup(next: PatientGroup) {
    setPatientGroup(next);
    setWeightInput(next === 'adult' ? '75' : '25');
    if (next === 'adult') setPediatricUnder7(false);
  }

  function handleReset() {
    setGrade('I');
    setPatientGroup(initialPatientGroup);
    setWeightInput(initialPatientGroup === 'adult' ? '75' : '25');
    setPediatricUnder7(false);
    setSevereBetaLactamAllergy(false);
    setMrsaRisk(false);
    setSeverelyImmunocompromised(false);
    setContamination('standard');
    setTetanusHistory('complete-ge5yr');
  }

  const weightPresets = patientGroup === 'adult' ? ADULT_WEIGHT_PRESETS : PEDS_WEIGHT_PRESETS;
  const tetanusToneClass = SEVERITY_BADGE[plan.tetanus.statusTone];

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="open-fx-modal-title"
      data-testid="open-fracture-modal"
      tabIndex={-1}
      className="fixed inset-0 z-50 flex items-center justify-center bg-pacs-bg/75 p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-card border border-rule-2 bg-paper text-ink">
        {/* Sticky Modal Masthead */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-paper-2 px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control border border-status-op/40 bg-status-op-bg text-status-op">
              <Syringe className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="open-fx-modal-title"
                className="truncate text-base font-medium tracking-tight text-ink sm:text-lg"
              >
                Gustilo-Anderson Open Fracture Guide
              </h2>
              <p className="truncate text-xs text-muted">
                Classification, IV antibiotic dosing (&lt; 1 h), irrigation &amp; tetanus prophylaxis
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* View Switcher */}
            <div
              role="tablist"
              aria-label="Open fracture guide view"
              className="inline-flex items-center rounded-control border border-rule bg-paper-3 p-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'builder'}
                onClick={() => setActiveTab('builder')}
                className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-control px-2.5 text-xs font-medium transition-colors ${
                  activeTab === 'builder'
                    ? 'bg-paper-2 text-ink'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Syringe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Regimen builder</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'compare'}
                onClick={() => setActiveTab('compare')}
                className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-control px-2.5 text-xs font-medium transition-colors ${
                  activeTab === 'compare'
                    ? 'bg-paper-2 text-ink'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Table2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Compare I to IIIC</span>
              </button>
            </div>

            {activeTab === 'builder' && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset open fracture calculator"
                className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-control border border-rule bg-paper px-2.5 text-xs font-medium text-ink-2 transition-colors hover:border-rule-2 hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close open fracture guide"
              className="inline-flex h-8 w-8 items-center justify-center rounded-control border border-rule bg-paper text-ink-2 transition-colors hover:border-accent hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          {activeTab === 'builder' ? (
            <div className="grid items-start gap-6 lg:grid-cols-12">
              {/* LEFT COLUMN: Interactive Clinical Parameters */}
              <div className="space-y-5 lg:col-span-5">
                {/* 1. Gustilo-Anderson Grade */}
                <section className="space-y-2.5 border-t border-rule pt-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-medium text-ink">1. Gustilo-Anderson Grade</h3>
                    <span className="text-xs text-muted">Finalized at OR debridement</span>
                  </div>

                  <div
                    role="group"
                    aria-label="Gustilo-Anderson grade"
                    className="grid grid-cols-2 gap-1.5 sm:grid-cols-5 lg:grid-cols-3"
                  >
                    {GUSTILO_GRADES.map((g) => {
                      const active = grade === g.grade;
                      return (
                        <button
                          ref={(el) => {
                            gradeButtonRefs.current[g.grade] = el;
                          }}
                          key={g.grade}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setGrade(g.grade)}
                          className={`flex flex-col items-start rounded-control border px-2.5 py-2 text-left transition-colors ${
                            active
                              ? 'border-accent bg-accent-soft text-accent'
                              : 'border-rule bg-paper text-ink hover:border-rule-2'
                          }`}
                        >
                          <span className="text-xs font-semibold leading-none">{g.label}</span>
                          <span className="mt-1 line-clamp-1 text-[11px] leading-tight text-muted">
                            {g.shortTitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Grade Criteria Snapshot */}
                  <div className="space-y-1.5 border-t border-rule pt-3 text-xs">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-medium text-ink">{plan.gradeSpec.label} criteria</span>
                      <span
                        className={`num rounded-control border px-1.5 py-0.5 text-[11px] font-medium ${SEVERITY_BADGE[plan.gradeSpec.severityTone]}`}
                      >
                        Infection {plan.gradeSpec.infectionRate}
                      </span>
                    </div>
                    <p className="leading-relaxed text-ink-2">
                      <span className="font-medium text-ink">Wound: </span>
                      {plan.gradeSpec.woundSize}
                    </p>
                    <p className="leading-relaxed text-ink-2">
                      <span className="font-medium text-ink">Soft tissue: </span>
                      {plan.gradeSpec.softTissue}
                    </p>
                  </div>
                </section>

                {/* 2. Patient Cohort & Weight */}
                <section className="space-y-3 border-t border-rule pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-medium text-ink">2. Patient &amp; Weight</h3>
                    <div
                      role="group"
                      aria-label="Open fracture patient cohort"
                      className="inline-flex items-center rounded-control border border-rule bg-paper-3 p-0.5"
                    >
                      <button
                        type="button"
                        aria-pressed={patientGroup === 'adult'}
                        onClick={() => handleSwitchPatientGroup('adult')}
                        className={`rounded-control px-2.5 py-1 text-xs font-medium transition-colors ${
                          patientGroup === 'adult'
                            ? 'bg-paper-2 text-ink'
                            : 'text-muted hover:text-ink'
                        }`}
                      >
                        Adult
                      </button>
                      <button
                        type="button"
                        aria-pressed={patientGroup === 'pediatric'}
                        onClick={() => handleSwitchPatientGroup('pediatric')}
                        className={`rounded-control px-2.5 py-1 text-xs font-medium transition-colors ${
                          patientGroup === 'pediatric'
                            ? 'bg-paper-2 text-ink'
                            : 'text-muted hover:text-ink'
                        }`}
                      >
                        Pediatric
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-2 text-xs font-medium text-ink-2">
                      <span>Weight</span>
                      <div className="relative flex items-center">
                        <input
                          type="number"
                          inputMode="decimal"
                          step="any"
                          min={patientGroup === 'adult' ? 35 : 4}
                          max={200}
                          value={weightInput}
                          onChange={(e) => setWeightInput(e.target.value)}
                          aria-label="Patient body weight in kilograms"
                          aria-invalid={isWeightInvalid}
                          className={`num h-8 w-20 rounded-control border bg-paper px-2.5 pr-7 text-sm font-medium text-ink focus:border-accent focus:outline-none ${
                            isWeightInvalid ? 'border-status-op' : 'border-rule'
                          }`}
                        />
                        <span className="pointer-events-none absolute right-2 text-xs text-muted">
                          kg
                        </span>
                      </div>
                    </label>

                    <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Weight presets">
                      {weightPresets.map((w) => {
                        const isPreset = !isWeightInvalid && plan.clampedWeightKg === w;
                        return (
                          <button
                            key={w}
                            type="button"
                            onClick={() => setWeightInput(String(w))}
                            className={`num h-8 rounded-control border px-2 text-xs font-medium transition-colors ${
                              isPreset
                                ? 'border-accent bg-accent-soft text-accent'
                                : 'border-rule bg-paper text-ink-2 hover:border-rule-2 hover:text-ink'
                            }`}
                          >
                            {w} kg
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {isWeightInvalid && (
                    <p role="alert" className="text-xs font-medium text-status-op">
                      Enter a valid positive weight in kg to calculate patient-specific IV antibiotic
                      doses.
                    </p>
                  )}

                  {patientGroup === 'pediatric' && (
                    <label className="flex cursor-pointer items-center gap-2.5 border-t border-rule pt-2.5 text-xs text-ink">
                      <input
                        type="checkbox"
                        checked={pediatricUnder7}
                        onChange={(e) => setPediatricUnder7(e.target.checked)}
                        className="h-4 w-4 rounded-control accent-accent"
                      />
                      <span>Child &lt; 7 years old (use DTaP instead of Tdap)</span>
                    </label>
                  )}
                </section>

                {/* 3. Modifiers & Contamination */}
                <section className="space-y-3 border-t border-rule pt-3">
                  <h3 className="text-sm font-medium text-ink">
                    3. Allergy, MRSA &amp; Contamination
                  </h3>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <label
                      className={`flex cursor-pointer items-center gap-2.5 rounded-control border px-3 py-2 text-xs font-medium transition-colors ${
                        severeBetaLactamAllergy
                          ? 'border-status-op/45 bg-status-op-bg text-status-op'
                          : 'border-rule bg-paper text-ink hover:border-rule-2'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={severeBetaLactamAllergy}
                        onChange={(e) => setSevereBetaLactamAllergy(e.target.checked)}
                        className="h-4 w-4 shrink-0 rounded-control accent-status-op"
                      />
                      <span>Severe beta-lactam allergy</span>
                    </label>

                    <label
                      className={`flex cursor-pointer items-center gap-2.5 rounded-control border px-3 py-2 text-xs font-medium transition-colors ${
                        mrsaRisk
                          ? 'border-status-relative/45 bg-status-relative-bg text-status-relative'
                          : 'border-rule bg-paper text-ink hover:border-rule-2'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={mrsaRisk}
                        onChange={(e) => setMrsaRisk(e.target.checked)}
                        className="h-4 w-4 shrink-0 rounded-control accent-status-relative"
                      />
                      <span>MRSA risk / colonized</span>
                    </label>
                  </div>

                  <label
                    className={`flex cursor-pointer items-center gap-2.5 rounded-control border px-3 py-2 text-xs font-medium transition-colors ${
                      severelyImmunocompromised
                        ? 'border-status-op/45 bg-status-op-bg text-status-op'
                        : 'border-rule bg-paper text-ink hover:border-rule-2'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={severelyImmunocompromised}
                      onChange={(e) => setSeverelyImmunocompromised(e.target.checked)}
                      className="h-4 w-4 shrink-0 rounded-control accent-status-op"
                    />
                    <span>HIV / severe immunodeficiency (always give TIG)</span>
                  </label>

                  <div className="space-y-1.5 border-t border-rule pt-3">
                    <div className="text-xs font-medium text-muted">Environmental contamination</div>
                    <div
                      role="group"
                      aria-label="Environmental contamination"
                      className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2"
                    >
                      {CONTAMINATION_LIST.map((key) => {
                        const active = contamination === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setContamination(key)}
                            className={`rounded-control border px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                              active
                                ? 'border-accent bg-accent-soft text-accent'
                                : 'border-rule bg-paper text-ink-2 hover:border-rule-2 hover:text-ink'
                            }`}
                          >
                            {CONTAMINATION_META[key].label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-xs leading-snug text-muted">
                      <span className="font-medium text-ink-2">Key organisms: </span>
                      {CONTAMINATION_META[contamination].organisms}
                    </p>
                  </div>
                </section>

                {/* 4. Tetanus Immunization History */}
                <section className="space-y-2.5 border-t border-rule pt-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-medium text-ink">4. Tetanus History</h3>
                    <span className="text-xs text-muted">Tetanus-prone wound (5-yr rule)</span>
                  </div>
                  <div role="group" aria-label="Tetanus vaccination history" className="space-y-1.5">
                    {TETANUS_OPTIONS.map((opt) => {
                      const active = tetanusHistory === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setTetanusHistory(opt.id)}
                          className={`flex w-full items-center justify-between gap-2 rounded-control border px-3 py-2 text-left text-xs font-medium transition-colors ${
                            active
                              ? 'border-accent bg-accent-soft text-accent'
                              : 'border-rule bg-paper text-ink-2 hover:border-rule-2 hover:text-ink'
                          }`}
                        >
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* RIGHT COLUMN: Live Projection-Ready Clinical Plan */}
              <div className="space-y-4 lg:col-span-7">
                {/* Key Clinical Metrics Strip */}
                <div className="grid gap-2.5 sm:grid-cols-3">
                  <div className="border-l-2 border-status-op bg-paper-2 px-3.5 py-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-status-op">
                      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>First IV Abx target</span>
                    </div>
                    <div className="num mt-0.5 text-base font-semibold text-ink">
                      &lt; 60 minutes
                    </div>
                  </div>

                  <div className="border-l-2 border-rule-2 bg-paper-2 px-3.5 py-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
                      <Droplets className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                      <span>OR normal saline</span>
                    </div>
                    <div className="num mt-0.5 text-base font-semibold text-ink">
                      {plan.irrigationLiters} L NS (low-pressure)
                    </div>
                  </div>

                  <div className="border-l-2 border-rule-2 bg-paper-2 px-3.5 py-2.5">
                    <div className="text-[11px] font-medium text-muted">Abx duration</div>
                    <div className="mt-0.5 text-xs font-semibold leading-snug text-ink">
                      {plan.duration}
                    </div>
                  </div>
                </div>

                {/* Auto-Upgrade or Type IIIC Vascular STAT Alerts */}
                {plan.autoUpgradeReason && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 border-l-2 border-status-relative bg-paper-2 px-4 py-3 text-xs leading-relaxed text-ink"
                  >
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-status-relative"
                      aria-hidden="true"
                    />
                    <div>
                      <span className="font-semibold text-status-relative">
                        Auto-upgraded to Type IIIA coverage:{' '}
                      </span>
                      {plan.autoUpgradeReason}
                    </div>
                  </div>
                )}

                {plan.vascularStatAlert && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 border-l-2 border-status-op bg-paper-2 px-4 py-3 text-xs leading-relaxed text-ink"
                  >
                    <AlertOctagon
                      className="mt-0.5 h-4 w-4 shrink-0 text-status-op"
                      aria-hidden="true"
                    />
                    <div>
                      <span className="font-semibold text-status-op">
                        Type IIIC Limb-Threatening Emergency:{' '}
                      </span>
                      Activate STAT Vascular + Orthopedic Surgery immediately. Warm ischemia &gt; 6 h
                      drives amputation risk — prioritize temporary intravascular shunt + rapid
                      external fixation.
                    </div>
                  </div>
                )}

                {/* IV Antibiotic Regimen Card */}
                {isWeightInvalid ? (
                  <section
                    data-testid="open-fx-regimen"
                    role="alert"
                    className="rounded-control border border-status-op/40 bg-status-op-bg px-4 py-4 text-sm text-status-op"
                  >
                    <p className="font-semibold">Patient weight required for dosing</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink">
                      Enter a valid positive body weight (kg) above before generating
                      patient-specific IV antibiotic doses.
                    </p>
                  </section>
                ) : (
                  <section
                    data-testid="open-fx-regimen"
                    className="overflow-hidden border-t border-rule bg-paper-2"
                  >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-3">
                    <div>
                      <h3 className="text-sm font-medium text-ink">
                        IV Antibiotic Regimen: {plan.gradeSpec.label}
                      </h3>
                      <p className="num text-xs text-muted">
                        {patientGroup === 'adult' ? 'Adult' : 'Pediatric'} / {plan.clampedWeightKg}{' '}
                        kg
                        {severeBetaLactamAllergy ? ' / Severe beta-lactam allergy' : ''}
                        {mrsaRisk ? ' / MRSA coverage' : ''}
                      </p>
                    </div>
                    <span
                      className={`rounded-control border px-2 py-0.5 text-xs font-medium ${SEVERITY_BADGE[plan.gradeSpec.severityTone]}`}
                    >
                      {plan.gradeSpec.label}
                    </span>
                  </div>

                  <div className="divide-y divide-rule">
                    {plan.primaryRegimen.map((order) => (
                      <div key={order.id} className="px-4 py-3.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-semibold text-ink">{order.drug}</span>
                            <span
                              className={`rounded-control border px-1.5 py-0.5 text-[11px] font-medium ${ROLE_BADGE[order.role]}`}
                            >
                              {order.role}
                            </span>
                          </div>
                          <div className="num text-sm font-semibold text-accent">
                            {order.dose} · {order.routeAndInterval}
                          </div>
                        </div>
                        {order.note && (
                          <p className="mt-1 text-xs leading-relaxed text-ink-2">{order.note}</p>
                        )}
                      </div>
                    ))}

                    {plan.adjunctRegimen.length > 0 && (
                      <div className="bg-paper-3/45 px-4 py-2 text-[11px] font-medium text-muted">
                        Contamination Adjuncts ({CONTAMINATION_META[contamination].label})
                      </div>
                    )}

                    {plan.adjunctRegimen.map((order) => (
                      <div key={order.id} className="px-4 py-3.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-semibold text-ink">{order.drug}</span>
                            <span
                              className={`rounded-control border px-1.5 py-0.5 text-[11px] font-medium ${ROLE_BADGE[order.role]}`}
                            >
                              {order.role}
                            </span>
                          </div>
                          <div className="num text-sm font-semibold text-accent">
                            {order.dose} · {order.routeAndInterval}
                          </div>
                        </div>
                        {order.note && (
                          <p className="mt-1 text-xs leading-relaxed text-ink-2">{order.note}</p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-rule bg-paper-3/40 px-4 py-2.5 text-xs leading-relaxed text-ink-2">
                    <span className="font-medium text-ink">Clinical alternative: </span>
                    {plan.alternativeRegimenNote}
                  </div>
                </section>
                )}

                {/* Tetanus Prophylaxis Card */}
                <section
                  data-testid="open-fx-tetanus"
                  className="border-t border-rule pt-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {plan.tetanus.statusTone === 'nonop' ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-status-nonop"
                          aria-hidden="true"
                        />
                      ) : (
                        <ShieldAlert
                          className="h-4 w-4 shrink-0 text-status-op"
                          aria-hidden="true"
                        />
                      )}
                      <h3 className="text-sm font-semibold text-ink">
                        Tetanus Prophylaxis (Tetanus-Prone Open Wound)
                      </h3>
                    </div>
                    <span
                      className={`rounded-control border px-2 py-0.5 text-xs font-medium ${tetanusToneClass}`}
                    >
                      {plan.tetanus.headline}
                    </span>
                  </div>

                  <div className="mt-3 grid gap-3 border-t border-rule pt-3 sm:grid-cols-2">
                    <div>
                      <div className="text-[11px] font-medium text-muted">Tetanus vaccine</div>
                      <div className="mt-0.5 text-sm font-medium text-ink">
                        {plan.tetanus.vaccine}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-muted">
                        Tetanus immune globulin (TIG)
                      </div>
                      <div className="mt-0.5 text-sm font-medium text-ink">{plan.tetanus.tig}</div>
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-ink-2">
                    {plan.tetanus.administrationNote}
                  </p>
                </section>

                {/* ER Bedside Protocol & Teaching Pearls */}
                <section className="border-t border-rule pt-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink">
                      ER Bedside Protocol &amp; Disposition
                    </h3>
                    <span className="text-xs text-muted">
                      {plan.gradeSpec.coverageAndDisposition}
                    </span>
                  </div>

                  <ol className="mt-3 space-y-2 border-t border-rule pt-3 text-xs leading-relaxed text-ink">
                    {plan.erBedsideSteps.map((step, idx) => (
                      <li key={step} className="flex gap-2.5">
                        <span className="num shrink-0 font-semibold text-accent">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="min-w-0 flex-1">{step}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-3 border-t border-rule pt-3">
                    <div className="text-xs font-medium text-muted">
                      Teaching pearls ({plan.gradeSpec.label})
                    </div>
                    <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-ink-2">
                      {plan.gradeSpec.teachingPearls.map((pearl) => (
                        <li key={pearl} className="border-l border-rule-2 pl-2.5">
                          {pearl}
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              </div>
            </div>
          ) : (
            /* COMPARE GRADES (I to IIIC) TEACHING MATRIX */
            <div className="space-y-5" data-testid="open-fx-compare-table">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-ink">
                    Gustilo-Anderson Classification Comparison (Types I to IIIC)
                  </h3>
                  <p className="text-xs text-muted">
                    Select any grade row to open its weight-based dosing calculator in the Regimen
                    Builder.
                  </p>
                </div>
                <span className="text-xs font-medium text-status-op">
                  Give first IV antibiotic dose &lt; 60 min from arrival
                </span>
              </div>

              <div className="overflow-x-auto border-t border-rule bg-paper-2">
                <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-rule bg-paper-3/65 text-[11px] font-medium text-muted">
                      <th className="px-3.5 py-2.5">Grade</th>
                      <th className="px-3.5 py-2.5">Wound &amp; Energy</th>
                      <th className="px-3.5 py-2.5">Soft Tissue &amp; Contamination</th>
                      <th className="px-3.5 py-2.5">Infection</th>
                      <th className="px-3.5 py-2.5">Adult IV Abx &amp; Duration</th>
                      <th className="px-3.5 py-2.5">NS / Coverage</th>
                      <th className="px-3.5 py-2.5 text-right">Calc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {GUSTILO_GRADES.map((g) => (
                      <tr
                        key={g.grade}
                        className="align-top transition-colors hover:bg-paper-3/45"
                      >
                        <td className="px-3.5 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex rounded-control border px-2 py-0.5 text-xs font-semibold ${SEVERITY_BADGE[g.severityTone]}`}
                          >
                            {g.label}
                          </span>
                        </td>
                        <td className="px-3.5 py-3">
                          <div className="font-medium text-ink">{g.woundSize}</div>
                          <div className="mt-0.5 text-muted">{g.energyLevel}</div>
                        </td>
                        <td className="px-3.5 py-3">
                          <div className="text-ink">{g.softTissue}</div>
                          <div className="mt-0.5 text-muted">{g.contamination}</div>
                        </td>
                        <td className="num px-3.5 py-3 whitespace-nowrap font-medium text-ink">
                          {g.infectionRate}
                        </td>
                        <td className="px-3.5 py-3">
                          <div className="font-medium text-ink">{g.adultDefaultSummary}</div>
                          <div className="mt-0.5 text-muted">{g.antibioticDuration}</div>
                        </td>
                        <td className="px-3.5 py-3">
                          <div className="num font-medium text-accent">
                            {g.irrigationLiters} L NS
                          </div>
                          <div className="mt-0.5 text-ink-2">{g.coverageAndDisposition}</div>
                        </td>
                        <td className="px-3.5 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setGrade(g.grade);
                              setActiveTab('builder');
                              window.requestAnimationFrame(() => {
                                gradeButtonRefs.current[g.grade]?.focus();
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-control border border-rule-2 bg-paper px-2 py-1 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                          >
                            <span>Dose</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Bottom 2-column Teaching Reference Strips */}
              <div className="grid gap-4 lg:grid-cols-2">
                <section className="border-t border-rule pt-3">
                  <h4 className="text-sm font-semibold text-ink">
                    CDC Tetanus Prophylaxis — Open Fracture (Tetanus-Prone)
                  </h4>
                  <div className="mt-3 divide-y divide-rule text-xs">
                    <div className="grid grid-cols-12 gap-2 pb-2 font-medium text-muted">
                      <span className="col-span-5">Immunization history</span>
                      <span className="col-span-4">Vaccine</span>
                      <span className="col-span-3">TIG (250 U IM)</span>
                    </div>
                    <div className="grid grid-cols-12 gap-2 py-2 text-ink">
                      <span className="col-span-5">&lt; 3 doses or unknown</span>
                      <span className="col-span-4 font-semibold text-status-op">
                        Yes (Tdap / DTaP &lt;7y)
                      </span>
                      <span className="col-span-3 font-semibold text-status-op">Yes (250 U)</span>
                    </div>
                    <div className="grid grid-cols-12 gap-2 py-2 text-ink">
                      <span className="col-span-5">≥ 3 doses, ≥ 5 yrs ago</span>
                      <span className="col-span-4 font-semibold text-status-relative">
                        Yes (Booster)
                      </span>
                      <span className="col-span-3 text-muted">
                        No <span className="text-status-op">(Yes if HIV/immunocomp.)</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-12 gap-2 pt-2 text-ink">
                      <span className="col-span-5">≥ 3 doses, &lt; 5 yrs ago</span>
                      <span className="col-span-4 text-status-nonop">No</span>
                      <span className="col-span-3 text-muted">
                        No <span className="text-status-op">(Yes if HIV/immunocomp.)</span>
                      </span>
                    </div>
                  </div>
                </section>

                <section className="border-t border-rule pt-3">
                  <h4 className="text-sm font-semibold text-ink">
                    Special Contamination Pathogens &amp; Coverage
                  </h4>
                  <div className="mt-3 divide-y divide-rule text-xs">
                    <div className="py-2 first:pt-0">
                      <span className="font-semibold text-ink">Soil / Farmyard (Auto Type III): </span>
                      <span className="text-ink-2">
                        Clostridium perfringens — add Penicillin G 4M U IV q4h or Metronidazole 500
                        mg IV q8h (or Pip-Tazo 4.5 g q6h).
                      </span>
                    </div>
                    <div className="py-2">
                      <span className="font-semibold text-ink">Freshwater: </span>
                      <span className="text-ink-2">
                        Aeromonas / Pseudomonas — add Ciprofloxacin 400 mg IV q12h (peds:
                        Ceftazidime or Cefepime 50 mg/kg q8h).
                      </span>
                    </div>
                    <div className="pt-2">
                      <span className="font-semibold text-ink">Saltwater / Brackish: </span>
                      <span className="text-ink-2">
                        Vibrio vulnificus — add Doxycycline 100 mg IV q12h + Ceftazidime 2 g IV q8h
                        (peds: Doxy 2.2 mg/kg + Ceftazidime 50 mg/kg).
                      </span>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>

        {/* Clean Reference Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-paper-2 px-5 py-2.5 text-[11px] text-muted">
          <span>
            Clinical reference aligned with EAST, AAOS, FLOW Trial, OrthoBullets &amp; CDC/ACIP
            guidelines. Verify institutional antibiogram &amp; renal dosing.
          </span>
          <span className="num shrink-0">Zero-PHI · Offline reference</span>
        </footer>
      </div>
    </div>
  );
}
