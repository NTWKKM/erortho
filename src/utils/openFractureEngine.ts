import type { PatientGroup } from '../types/fracture';

export type GustiloGrade = 'I' | 'II' | 'IIIA' | 'IIIB' | 'IIIC';

export type ContaminationType = 'standard' | 'soil-farm' | 'freshwater' | 'saltwater';

export type TetanusHistory = 'unknown-or-lt3' | 'complete-ge5yr' | 'complete-lt5yr';

export interface GustiloGradeSpec {
  grade: GustiloGrade;
  label: string;
  shortTitle: string;
  woundSize: string;
  energyLevel: string;
  softTissue: string;
  contamination: string;
  fracturePattern: string;
  infectionRate: string;
  irrigationLiters: number;
  antibioticDuration: string;
  adultDefaultSummary: string;
  coverageAndDisposition: string;
  severityTone: 'nonop' | 'relative' | 'op';
  teachingPearls: string[];
}

export interface OpenFractureInput {
  grade: GustiloGrade;
  patientGroup: PatientGroup;
  weightKg: number;
  pediatricUnder7: boolean;
  severeBetaLactamAllergy: boolean;
  mrsaRisk: boolean;
  severelyImmunocompromised?: boolean;
  contamination: ContaminationType;
  tetanusHistory: TetanusHistory;
}

export interface AntibioticOrder {
  id: string;
  drug: string;
  dose: string;
  routeAndInterval: string;
  role: 'Gram+' | 'Gram-' | 'Anaerobe' | 'MRSA' | 'Aquatic';
  note?: string;
}

export interface TetanusRecommendation {
  statusTone: 'op' | 'relative' | 'nonop';
  headline: string;
  vaccine: string;
  tig: string;
  administrationNote: string;
}

export interface OpenFracturePlan {
  selectedGrade: GustiloGrade;
  effectiveGrade: GustiloGrade;
  autoUpgradeReason: string | null;
  gradeSpec: GustiloGradeSpec;
  targetTimeWindow: string;
  duration: string;
  irrigationLiters: number;
  clampedWeightKg: number;
  primaryRegimen: AntibioticOrder[];
  adjunctRegimen: AntibioticOrder[];
  alternativeRegimenNote: string;
  tetanus: TetanusRecommendation;
  erBedsideSteps: string[];
  vascularStatAlert: boolean;
}

export const GUSTILO_GRADES: readonly GustiloGradeSpec[] = [
  {
    grade: 'I',
    label: 'Type I',
    shortTitle: 'Clean, < 1 cm',
    woundSize: '< 1 cm (often inside-out poke hole)',
    energyLevel: 'Low energy',
    softTissue: 'Minimal soft-tissue damage; no crushing or stripping',
    contamination: 'Clean',
    fracturePattern: 'Simple transverse or short oblique; minimal comminution',
    infectionRate: '0–2%',
    irrigationLiters: 3,
    antibioticDuration: '24 hours after wound closure',
    adultDefaultSummary: 'Cefazolin 2 g IV q8h (3 g if ≥120 kg)',
    coverageAndDisposition: 'Urgent I&D + primary closure typically feasible',
    severityTone: 'nonop',
    teachingPearls: [
      'Final Gustilo-Anderson grade is determined in the OR after surgical debridement, not solely by ER skin wound size.',
      'Give first IV antibiotic dose within 60 minutes of ED arrival — the single strongest modifiable factor against deep infection.',
    ],
  },
  {
    grade: 'II',
    label: 'Type II',
    shortTitle: 'Moderate, 1–10 cm',
    woundSize: '1–10 cm',
    energyLevel: 'Moderate energy',
    softTissue: 'Moderate laceration without extensive flaps, avulsion, or periosteal stripping',
    contamination: 'Moderate',
    fracturePattern: 'Moderate comminution without severe segmental bone loss',
    infectionRate: '2–7%',
    irrigationLiters: 6,
    antibioticDuration: '24 hours after wound closure',
    adultDefaultSummary: 'Cefazolin 2 g IV q8h (3 g if ≥120 kg)',
    coverageAndDisposition: 'Urgent I&D + primary or delayed primary closure',
    severityTone: 'relative',
    teachingPearls: [
      'Avoid repeated bedside wound uncovering; inspect once, photograph with ruler, and dress with sterile saline-soaked gauze.',
      'Upgrade to Type III coverage if high-energy mechanism, segmental fracture, or farmyard/soil contamination is present.',
    ],
  },
  {
    grade: 'IIIA',
    label: 'Type IIIA',
    shortTitle: 'High energy, adequate coverage',
    woundSize: '> 10 cm (or any size with high energy / segmental / GSW / farmyard)',
    energyLevel: 'High energy',
    softTissue: 'Extensive soft-tissue damage/flaps, but adequate tissue remains to cover bone',
    contamination: 'High / severe',
    fracturePattern: 'Segmental, severely comminuted, or high-velocity gunshot fracture',
    infectionRate: '7–10%',
    irrigationLiters: 9,
    antibioticDuration: '48–72 h post-injury OR 24 h post-soft-tissue coverage, whichever occurs first',
    adultDefaultSummary: 'Cefazolin + Gentamicin (or Ceftriaxone / Pip-Tazo)',
    coverageAndDisposition: 'Urgent I&D, temporary stabilization/fixation, local closure without flap',
    severityTone: 'op',
    teachingPearls: [
      'Any segmental open fracture, high-velocity GSW, or farmyard injury is automatically Type III regardless of skin wound size.',
      'Add Gram-negative coverage (Gentamicin, Ceftriaxone, or Piperacillin-Tazobactam) in addition to Gram-positive coverage.',
    ],
  },
  {
    grade: 'IIIB',
    label: 'Type IIIB',
    shortTitle: 'Exposed bone, flap needed',
    woundSize: '> 10 cm with extensive soft-tissue loss',
    energyLevel: 'High energy',
    softTissue: 'Extensive periosteal stripping and exposed bone requiring rotational or free flap',
    contamination: 'Massive contamination',
    fracturePattern: 'Severe comminution / bone loss',
    infectionRate: '10–50%',
    irrigationLiters: 9,
    antibioticDuration: '48–72 h post-injury OR 24 h post-soft-tissue coverage, whichever occurs first',
    adultDefaultSummary: 'Cefazolin + Gentamicin (or Pip-Tazo) + Orthoplastics',
    coverageAndDisposition: 'Staged I&D, negative-pressure/bead pouch, definitive flap coverage within 7 days',
    severityTone: 'op',
    teachingPearls: [
      'Early combined orthopedic + plastic surgery (orthoplastics) planning reduces flap failure and chronic osteomyelitis.',
      'Aim for definitive soft-tissue flap coverage within 5–7 days once the wound bed is clean and viable.',
    ],
  },
  {
    grade: 'IIIC',
    label: 'Type IIIC',
    shortTitle: 'Arterial injury needing repair',
    woundSize: 'Any wound size',
    energyLevel: 'High energy / limb-threatening',
    softTissue: 'Major arterial disruption requiring vascular repair to preserve limb viability',
    contamination: 'Variable to massive',
    fracturePattern: 'Any fracture pattern associated with ischemic limb',
    infectionRate: '25–50% (amputation 25–50%)',
    irrigationLiters: 9,
    antibioticDuration: '48–72 h post-injury OR 24 h post-soft-tissue coverage, whichever occurs first',
    adultDefaultSummary: 'Cefazolin + Gentamicin (or Pip-Tazo) + STAT Vascular',
    coverageAndDisposition: 'EMERGENT Vascular + Ortho OR (< 6 h warm ischemia); temporary shunt + ex-fix',
    severityTone: 'op',
    teachingPearls: [
      'Warm ischemia > 6 hours dramatically elevates myonecrosis and amputation risk; mobilize vascular surgery immediately.',
      'Temporary intravascular shunting followed by rapid external fixation restores perfusion before definitive vascular grafting.',
    ],
  },
] as const;

export const CONTAMINATION_META: Record<
  ContaminationType,
  { label: string; organisms: string; clinicalTrigger: string }
> = {
  standard: {
    label: 'Standard',
    organisms: 'Staph. aureus, Strep. spp. (+ Gram-negatives in Type III)',
    clinicalTrigger: 'Typical street, fall, or indoor trauma without soil/aquatic exposure',
  },
  'soil-farm': {
    label: 'Soil / Farm',
    organisms: 'Clostridium perfringens & other anaerobes',
    clinicalTrigger: 'Barnyard, agricultural machinery, heavy soil, or fecal contamination',
  },
  freshwater: {
    label: 'Freshwater',
    organisms: 'Aeromonas hydrophila, Pseudomonas aeruginosa',
    clinicalTrigger: 'Lake, river, pond, ditch, or freshwater exposure',
  },
  saltwater: {
    label: 'Saltwater',
    organisms: 'Vibrio vulnificus, Vibrio parahaemolyticus',
    clinicalTrigger: 'Ocean, brackish estuary, or coastal marine exposure',
  },
};

export const TETANUS_OPTIONS: readonly {
  id: TetanusHistory;
  label: string;
  shortLabel: string;
}[] = [
  {
    id: 'unknown-or-lt3',
    label: '< 3 doses or unknown immunization history',
    shortLabel: '< 3 doses / Unknown',
  },
  {
    id: 'complete-ge5yr',
    label: '≥ 3 doses, last booster ≥ 5 years ago',
    shortLabel: '≥ 3 doses, ≥ 5 yrs',
  },
  {
    id: 'complete-lt5yr',
    label: '≥ 3 doses, last booster < 5 years ago',
    shortLabel: '≥ 3 doses, < 5 yrs',
  },
] as const;

export function getGustiloGradeSpec(grade: GustiloGrade): GustiloGradeSpec {
  return GUSTILO_GRADES.find((g) => g.grade === grade) ?? GUSTILO_GRADES[0];
}

function clampRawWeightKg(weightKg: number, patientGroup: PatientGroup): number {
  const fallback = patientGroup === 'adult' ? 75 : 25;
  if (!Number.isFinite(weightKg) || weightKg <= 0) return fallback;
  return patientGroup === 'adult'
    ? Math.max(35, Math.min(200, weightKg))
    : Math.max(4, Math.min(200, weightKg));
}

export function clampWeightKg(weightKg: number, patientGroup: PatientGroup): number {
  const clamped = clampRawWeightKg(weightKg, patientGroup);
  return Math.round(clamped * 10) / 10;
}

function roundToNearest(value: number, step: number): number {
  return Math.max(step, Math.round(value / step) * step);
}

function roundPediatricMg(rawMg: number, standardStep: number): number {
  const step = rawMg < 25 ? 1 : rawMg < 100 ? Math.min(standardStep, 5) : standardStep;
  return roundToNearest(rawMg, step);
}

function formatMgOrG(mg: number): string {
  if (mg >= 1000 && mg % 1000 === 0) {
    return `${mg / 1000} g`;
  }
  if (mg >= 1000 && mg % 250 === 0) {
    return `${(mg / 1000).toFixed(mg % 500 === 0 ? 1 : 2)} g`;
  }
  return `${mg.toLocaleString('en-US')} mg`;
}

export function evaluateTetanusProphylaxis(
  history: TetanusHistory,
  patientGroup: PatientGroup,
  pediatricUnder7: boolean,
  severelyImmunocompromised = false,
): TetanusRecommendation {
  const vaccineName =
    patientGroup === 'pediatric' && pediatricUnder7 ? 'DTaP (0.5 mL IM)' : 'Tdap (0.5 mL IM)';

  if (history === 'unknown-or-lt3') {
    return {
      statusTone: 'op',
      headline: `Give ${vaccineName} + TIG 250 units IM`,
      vaccine: vaccineName,
      tig: 'TIG 250 units IM (human tetanus immune globulin)',
      administrationNote:
        'Open fractures are tetanus-prone wounds. Administer vaccine and TIG via separate syringes at separate anatomical sites (e.g., contralateral deltoids).',
    };
  }

  if (severelyImmunocompromised) {
    const needsBooster = history === 'complete-ge5yr';
    return {
      statusTone: 'op',
      headline: needsBooster
        ? `Give ${vaccineName} + TIG 250 units IM (immunocompromised)`
        : 'Give TIG 250 units IM (immunocompromised)',
      vaccine: needsBooster ? vaccineName : 'Not indicated (up to date)',
      tig: 'TIG 250 units IM (HIV / severe immunodeficiency override)',
      administrationNote:
        'Per CDC guidelines, patients with HIV or severe immunodeficiency should receive TIG for all dirty/major wounds (including open fractures) regardless of prior vaccination history.',
    };
  }

  if (history === 'complete-ge5yr') {
    return {
      statusTone: 'relative',
      headline: `Give ${vaccineName} booster (No TIG)`,
      vaccine: vaccineName,
      tig: 'Not indicated',
      administrationNote:
        'For tetanus-prone wounds, booster threshold is 5 years (not 10 years). TIG is unnecessary when ≥ 3 primary doses are documented in immunocompetent patients.',
    };
  }

  return {
    statusTone: 'nonop',
    headline: 'No vaccine or TIG needed',
    vaccine: 'Not indicated (up to date)',
    tig: 'Not indicated',
    administrationNote:
      'Patient has documented ≥ 3 doses with a booster within the past 5 years; protective immunity is adequate for this tetanus-prone open fracture (assuming immunocompetent).',
  };
}

export function evaluateOpenFracturePlan(input: OpenFractureInput): OpenFracturePlan {
  const rawWeight = clampRawWeightKg(input.weightKg, input.patientGroup);
  const weight = clampWeightKg(input.weightKg, input.patientGroup);
  const isAdult = input.patientGroup === 'adult';

  // Farmyard / soil contamination automatically mandates Type III-level antibiotic coverage
  const shouldUpgradeForSoil =
    input.contamination === 'soil-farm' && (input.grade === 'I' || input.grade === 'II');

  const effectiveGrade: GustiloGrade = shouldUpgradeForSoil ? 'IIIA' : input.grade;
  const autoUpgradeReason = shouldUpgradeForSoil
    ? 'Farmyard / heavy soil contamination automatically upgrades antibiotic coverage to Gustilo Type III regardless of wound size.'
    : null;

  const gradeSpec = getGustiloGradeSpec(effectiveGrade);
  const isTypeIII =
    effectiveGrade === 'IIIA' || effectiveGrade === 'IIIB' || effectiveGrade === 'IIIC';

  const primaryRegimen: AntibioticOrder[] = [];
  const adjunctRegimen: AntibioticOrder[] = [];

  if (isAdult) {
    // 1. Gram-positive backbone
    if (input.severeBetaLactamAllergy) {
      if (input.mrsaRisk || isTypeIII) {
        const vancMg = Math.min(2000, roundToNearest(weight * 15, 250));
        primaryRegimen.push({
          id: 'adult-vanc-allergy',
          drug: 'Vancomycin',
          dose: `${formatMgOrG(vancMg)} (15–20 mg/kg)`,
          routeAndInterval: 'IV q8–12h',
          role: input.mrsaRisk ? 'MRSA' : 'Gram+',
          note: 'Beta-lactam allergy alternative; infuse over ≥60–90 min and monitor trough/AUC.',
        });
      } else {
        primaryRegimen.push({
          id: 'adult-clinda-allergy',
          drug: 'Clindamycin',
          dose: '900 mg',
          routeAndInterval: 'IV q8h',
          role: 'Gram+',
          note: 'Severe beta-lactam allergy alternative for Type I/II; also provides anaerobic coverage.',
        });
      }
    } else {
      const isHighWeightCefazolin = rawWeight >= 120;
      const cefazolinDose = isHighWeightCefazolin ? '3 g' : '2 g';
      primaryRegimen.push({
        id: 'adult-cefazolin',
        drug: 'Cefazolin',
        dose: cefazolinDose,
        routeAndInterval: 'IV q8h',
        role: 'Gram+',
        note: isHighWeightCefazolin
          ? 'Weight ≥ 120 kg: escalated from 2 g to 3 g IV q8h for adequate bone/tissue levels.'
          : 'First-line Gram-positive prophylaxis (escalate to 3 g if weight ≥ 120 kg).',
      });

      if (input.mrsaRisk) {
        const vancMg = Math.min(2000, roundToNearest(weight * 15, 250));
        primaryRegimen.push({
          id: 'adult-vanc-mrsa',
          drug: 'Vancomycin',
          dose: `${formatMgOrG(vancMg)} (15–20 mg/kg)`,
          routeAndInterval: 'IV q8–12h',
          role: 'MRSA',
          note: 'Added for known MRSA colonization, prior MRSA infection, or high-risk healthcare exposure.',
        });
      }
    }

    // 2. Gram-negative coverage for Type III
    if (isTypeIII) {
      const gentMg = roundToNearest(weight * 5, 20);
      const obesityCaveat =
        rawWeight > 100
          ? ' Obesity caution (TBW > 100 kg): confirm adjusted body weight (AdjBW) dosing per pharmacy/ID protocol when TBW > 120% IBW.'
          : '';
      if (input.severeBetaLactamAllergy) {
        primaryRegimen.push({
          id: 'adult-gent-allergy',
          drug: 'Gentamicin',
          dose: `${formatMgOrG(gentMg)} (5 mg/kg)`,
          routeAndInterval: 'IV q24h',
          role: 'Gram-',
          note: `Extended-interval once-daily dosing (use Aztreonam 2 g IV q8h or Levofloxacin 750 mg IV q24h if CKD/elderly).${obesityCaveat}`,
        });
      } else {
        primaryRegimen.push({
          id: 'adult-gent',
          drug: 'Gentamicin',
          dose: `${formatMgOrG(gentMg)} (5 mg/kg)`,
          routeAndInterval: 'IV q24h',
          role: 'Gram-',
          note: `Traditional Type III Gram-negative partner; check baseline creatinine (avoid in AKI/CKD).${obesityCaveat}`,
        });
      }
    }

    // 3. Contamination adjuncts
    if (input.contamination === 'soil-farm') {
      if (input.severeBetaLactamAllergy) {
        adjunctRegimen.push({
          id: 'adult-metro-soil',
          drug: 'Metronidazole',
          dose: '500 mg',
          routeAndInterval: 'IV q8h',
          role: 'Anaerobe',
          note: 'Clostridium perfringens / anaerobic coverage for beta-lactam allergic patients (omit if Clindamycin already given).',
        });
      } else {
        adjunctRegimen.push({
          id: 'adult-peng-soil',
          drug: 'Penicillin G (or Metronidazole)',
          dose: '4 million units (or 500 mg)',
          routeAndInterval: 'IV q4h (Metro: q8h)',
          role: 'Anaerobe',
          note: 'Mandatory anti-clostridial coverage for barnyard/soil wounds. Alternatively, Piperacillin-Tazobactam 4.5 g IV q6h covers Gram+, Gram-, and anaerobes.',
        });
      }
    } else if (input.contamination === 'freshwater') {
      adjunctRegimen.push({
        id: 'adult-cipro-fresh',
        drug: 'Ciprofloxacin',
        dose: '400 mg',
        routeAndInterval: 'IV q12h',
        role: 'Aquatic',
        note: 'Covers Aeromonas hydrophila and Pseudomonas aeruginosa (alternative: Ceftazidime 2 g IV q8h or Cefepime 2 g IV q8h if non-allergic).',
      });
    } else if (input.contamination === 'saltwater') {
      adjunctRegimen.push({
        id: 'adult-doxy-salt',
        drug: 'Doxycycline',
        dose: '100 mg',
        routeAndInterval: 'IV q12h',
        role: 'Aquatic',
        note: 'Essential Vibrio vulnificus coverage for marine/brackish open fractures.',
      });
      if (input.severeBetaLactamAllergy) {
        adjunctRegimen.push({
          id: 'adult-cipro-salt-allergy',
          drug: 'Ciprofloxacin',
          dose: '400 mg',
          routeAndInterval: 'IV q12h',
          role: 'Aquatic',
          note: 'Dual Gram-negative/Vibrio partner in beta-lactam allergy.',
        });
      } else {
        adjunctRegimen.push({
          id: 'adult-ceftaz-salt',
          drug: 'Ceftazidime',
          dose: '2 g',
          routeAndInterval: 'IV q8h',
          role: 'Aquatic',
          note: 'Pairs with Doxycycline for severe marine/Vibrio wounds (can replace Gentamicin for Gram-negative coverage).',
        });
      }
    }
  } else {
    // PEDIATRIC weight-based dosing with strict adult single-dose caps
    if (input.severeBetaLactamAllergy) {
      if (input.mrsaRisk) {
        const vancMg = Math.min(1000, roundPediatricMg(weight * 15, 25));
        primaryRegimen.push({
          id: 'peds-vanc-allergy',
          drug: 'Vancomycin',
          dose: `${formatMgOrG(vancMg)} (15 mg/kg)`,
          routeAndInterval: 'IV q6–8h',
          role: 'MRSA',
          note: 'Max 1 g/dose; beta-lactam allergy + MRSA coverage.',
        });
      } else {
        const clindaMg = Math.min(900, roundPediatricMg(weight * 10, 25));
        primaryRegimen.push({
          id: 'peds-clinda-allergy',
          drug: 'Clindamycin',
          dose: `${formatMgOrG(clindaMg)} (10 mg/kg)`,
          routeAndInterval: 'IV q8h',
          role: 'Gram+',
          note: 'Max 900 mg/dose; beta-lactam allergy alternative (also covers anaerobes).',
        });
      }
    } else {
      const cefMg = Math.min(2000, roundPediatricMg(weight * 30, 50));
      primaryRegimen.push({
        id: 'peds-cefazolin',
        drug: 'Cefazolin',
        dose: `${formatMgOrG(cefMg)} (30 mg/kg)`,
        routeAndInterval: 'IV q8h',
        role: 'Gram+',
        note: '25–30 mg/kg/dose (max 2 g/dose). First-line pediatric open fracture prophylaxis.',
      });

      if (input.mrsaRisk) {
        const vancMg = Math.min(1000, roundPediatricMg(weight * 15, 25));
        primaryRegimen.push({
          id: 'peds-vanc-mrsa',
          drug: 'Vancomycin',
          dose: `${formatMgOrG(vancMg)} (15 mg/kg)`,
          routeAndInterval: 'IV q6–8h',
          role: 'MRSA',
          note: 'Max 1 g/dose; added for MRSA risk/colonization.',
        });
      }
    }

    if (isTypeIII) {
      const gentMg = roundPediatricMg(weight * 2.5, 5);
      primaryRegimen.push({
        id: 'peds-gent',
        drug: 'Gentamicin',
        dose: `${formatMgOrG(gentMg)} (2.5 mg/kg)`,
        routeAndInterval: 'IV q8h',
        role: 'Gram-',
        note: 'Alternative: 5–7.5 mg/kg IV q24h per pediatric pharmacy protocol (or Ceftriaxone 50 mg/kg q24h if non-allergic).',
      });
    }

    if (input.contamination === 'soil-farm') {
      if (input.severeBetaLactamAllergy) {
        const hasClindamycin = primaryRegimen.some((r) => r.drug === 'Clindamycin');
        if (!hasClindamycin) {
          const metroMg = Math.min(500, roundPediatricMg(weight * 10, 25));
          adjunctRegimen.push({
            id: 'peds-metro-soil',
            drug: 'Metronidazole',
            dose: `${formatMgOrG(metroMg)} (10 mg/kg)`,
            routeAndInterval: 'IV q8h',
            role: 'Anaerobe',
            note: 'Max 500 mg/dose; anaerobic/Clostridia coverage when Vancomycin is used instead of Clindamycin.',
          });
        }
      } else {
        const penUnits = Math.min(4_000_000, roundToNearest(weight * 50_000, 50_000));
        const metroMg = Math.min(500, roundPediatricMg(weight * 10, 25));
        adjunctRegimen.push({
          id: 'peds-peng-soil',
          drug: 'Penicillin G (or Metronidazole)',
          dose: `${(penUnits / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M units (or ${formatMgOrG(metroMg)})`,
          routeAndInterval: 'IV q4–6h (Metro: q8h)',
          role: 'Anaerobe',
          note: '50,000 units/kg Pen G (max 4M units) or 10 mg/kg Metronidazole (max 500 mg) for Clostridium coverage.',
        });
      }
    } else if (input.contamination === 'freshwater') {
      if (input.severeBetaLactamAllergy) {
        const ciproMg = Math.min(400, roundPediatricMg(weight * 10, 25));
        adjunctRegimen.push({
          id: 'peds-cipro-fresh',
          drug: 'Ciprofloxacin',
          dose: `${formatMgOrG(ciproMg)} (10 mg/kg)`,
          routeAndInterval: 'IV q12h',
          role: 'Aquatic',
          note: 'Max 400 mg/dose; reserved for severe beta-lactam allergy in freshwater Aeromonas exposure.',
        });
      } else {
        const ceftazMg = Math.min(2000, roundPediatricMg(weight * 50, 50));
        adjunctRegimen.push({
          id: 'peds-ceftaz-fresh',
          drug: 'Ceftazidime (or Cefepime)',
          dose: `${formatMgOrG(ceftazMg)} (50 mg/kg)`,
          routeAndInterval: 'IV q8h',
          role: 'Aquatic',
          note: 'Max 2 g/dose; preferred pediatric Aeromonas/Pseudomonas coverage avoiding routine fluoroquinolones.',
        });
      }
    } else if (input.contamination === 'saltwater') {
      const doxyMg = Math.min(100, roundPediatricMg(weight * 2.2, 5));
      adjunctRegimen.push({
        id: 'peds-doxy-salt',
        drug: 'Doxycycline',
        dose: `${formatMgOrG(doxyMg)} (2.2 mg/kg)`,
        routeAndInterval: 'IV q12h',
        role: 'Aquatic',
        note: 'Max 100 mg/dose; AAP supports short courses (< 21 d) in all ages for serious Vibrio infection.',
      });
      if (input.severeBetaLactamAllergy) {
        const ciproMg = Math.min(400, roundPediatricMg(weight * 10, 25));
        adjunctRegimen.push({
          id: 'peds-cipro-salt-allergy',
          drug: 'Ciprofloxacin',
          dose: `${formatMgOrG(ciproMg)} (10 mg/kg)`,
          routeAndInterval: 'IV q12h',
          role: 'Aquatic',
          note: 'Max 400 mg/dose; dual Gram-negative/Vibrio partner in severe beta-lactam allergy.',
        });
      } else {
        const ceftazMg = Math.min(2000, roundPediatricMg(weight * 50, 50));
        adjunctRegimen.push({
          id: 'peds-ceftaz-salt',
          drug: 'Ceftazidime',
          dose: `${formatMgOrG(ceftazMg)} (50 mg/kg)`,
          routeAndInterval: 'IV q8h',
          role: 'Aquatic',
          note: 'Max 2 g/dose; synergistic marine Vibrio + Gram-negative partner.',
        });
      }
    }
  }

  const alternativeRegimenNote = isTypeIII
    ? isAdult
      ? input.severeBetaLactamAllergy
        ? 'Renal-sparing Type III alternative in beta-lactam allergy: Vancomycin + Aztreonam 2 g IV q8h (or Levofloxacin 750 mg IV q24h).'
        : input.mrsaRisk
          ? 'Renal-sparing Type III alternatives with MRSA risk: keep Vancomycin + add Ceftriaxone 2 g IV q24h OR Piperacillin-Tazobactam 4.5 g IV q6–8h (Pip-Tazo also covers soil anaerobes; neither covers MRSA alone).'
          : 'Modern single-agent renal-sparing Type III alternatives: Ceftriaxone 2 g IV q24h OR Piperacillin-Tazobactam 4.5 g IV q6–8h (Pip-Tazo also covers soil anaerobes).'
      : input.severeBetaLactamAllergy
        ? 'Renal-sparing pediatric Type III alternative in beta-lactam allergy: Vancomycin + Aztreonam 30 mg/kg IV q8h (max 2 g).'
        : input.mrsaRisk
          ? `Pediatric Type III alternatives with MRSA risk: keep Vancomycin + add Piperacillin-Tazobactam ${formatMgOrG(Math.min(4000, roundToNearest(weight * 100, 100)))} pip component (100 mg/kg pip, max 4 g pip / 4.5 g total) IV q6–8h or Ceftriaxone ${formatMgOrG(Math.min(2000, roundToNearest(weight * 50, 50)))} IV q24h (neither covers MRSA alone).`
          : `Single-agent pediatric Type III alternative: Piperacillin-Tazobactam ${formatMgOrG(Math.min(4000, roundToNearest(weight * 100, 100)))} pip component (100 mg/kg pip, max 4 g pip / 4.5 g total) IV q6–8h or Ceftriaxone ${formatMgOrG(Math.min(2000, roundToNearest(weight * 50, 50)))} IV q24h.`
    : isAdult
      ? 'Confirm exact institutional antibiogram; avoid delaying the first IV dose while awaiting radiographs or orthopedic arrival.'
      : input.severeBetaLactamAllergy
        ? 'Pediatric Type I open fractures selected for non-operative ER washout still require the selected immediate non-beta-lactam IV antibiotic and orthopedic confirmation.'
        : 'Pediatric Type I open fractures selected for non-operative ER washout still require immediate IV Cefazolin and orthopedic confirmation.';

  const erBedsideSteps: string[] = [
    'Administer first IV antibiotic dose immediately (target < 60 minutes from arrival) and verify tetanus status.',
    'Perform neurovascular exam (pulses, Doppler/ABI if asymmetric, motor/sensory) before and after gross realignment.',
    'Remove gross visible debris only, photograph wound once with ruler, and cover with sterile saline-soaked gauze — do NOT repeatedly uncover or probe in ED.',
    `Plan formal OR irrigation & debridement with low-pressure normal saline (~${gradeSpec.irrigationLiters} L; FLOW trial: normal saline without soap or antibiotic additives).`,
    effectiveGrade === 'IIIC'
      ? 'ACTIVATE STAT VASCULAR + ORTHOPEDIC SURGERY (< 6 h warm ischemia window); keep NPO, type & crossmatch, and prepare for emergent shunt + external fixation.'
      : 'Splint in functional alignment, keep NPO, order analgesia/pre-op labs, and obtain urgent orthopedic surgery consultation.',
  ];

  return {
    selectedGrade: input.grade,
    effectiveGrade,
    autoUpgradeReason,
    gradeSpec,
    targetTimeWindow: '< 1 hour from ED arrival',
    duration: gradeSpec.antibioticDuration,
    irrigationLiters: gradeSpec.irrigationLiters,
    clampedWeightKg: weight,
    primaryRegimen,
    adjunctRegimen,
    alternativeRegimenNote,
    tetanus: evaluateTetanusProphylaxis(
      input.tetanusHistory,
      input.patientGroup,
      input.pediatricUnder7,
      input.severelyImmunocompromised ?? false,
    ),
    erBedsideSteps,
    vascularStatAlert: effectiveGrade === 'IIIC',
  };
}
