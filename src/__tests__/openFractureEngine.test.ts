import { describe, expect, it } from 'vitest';
import {
  GUSTILO_GRADES,
  clampWeightKg,
  evaluateOpenFracturePlan,
  evaluateTetanusProphylaxis,
  type OpenFractureInput,
} from '../utils/openFractureEngine';

const BASE_ADULT: OpenFractureInput = {
  grade: 'I',
  patientGroup: 'adult',
  weightKg: 75,
  pediatricUnder7: false,
  severeBetaLactamAllergy: false,
  mrsaRisk: false,
  contamination: 'standard',
  tetanusHistory: 'complete-ge5yr',
};

describe('openFractureEngine', () => {
  it('defines all five Gustilo-Anderson grades with progressive 3L / 6L / 9L irrigation volumes', () => {
    expect(GUSTILO_GRADES.map((g) => g.grade)).toEqual(['I', 'II', 'IIIA', 'IIIB', 'IIIC']);
    expect(GUSTILO_GRADES.map((g) => g.irrigationLiters)).toEqual([3, 6, 9, 9, 9]);
  });

  it('recommends standard Adult Cefazolin 2 g for Type I/II under 120 kg and 3 g at >= 120 kg', () => {
    const std = evaluateOpenFracturePlan({ ...BASE_ADULT, grade: 'II', weightKg: 80 });
    expect(std.effectiveGrade).toBe('II');
    expect(std.primaryRegimen).toHaveLength(1);
    expect(std.primaryRegimen[0].drug).toBe('Cefazolin');
    expect(std.primaryRegimen[0].dose).toBe('2 g');
    expect(std.irrigationLiters).toBe(6);

    const justBelow = evaluateOpenFracturePlan({ ...BASE_ADULT, grade: 'II', weightKg: 119 });
    expect(justBelow.primaryRegimen[0].dose).toBe('2 g');

    const unroundedBelow120 = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'II',
      weightKg: 119.96,
    });
    expect(unroundedBelow120.primaryRegimen[0].dose).toBe('2 g');

    const exact120 = evaluateOpenFracturePlan({ ...BASE_ADULT, grade: 'II', weightKg: 120 });
    expect(exact120.primaryRegimen[0].dose).toBe('3 g');

    const heavy = evaluateOpenFracturePlan({ ...BASE_ADULT, grade: 'II', weightKg: 125 });
    expect(heavy.primaryRegimen[0].dose).toBe('3 g');
  });

  it('adds weight-based Gentamicin for Adult Type III and triggers STAT vascular alert on IIIC', () => {
    const typeIIIC = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'IIIC',
      weightKg: 80,
    });
    expect(typeIIIC.vascularStatAlert).toBe(true);
    expect(typeIIIC.irrigationLiters).toBe(9);
    expect(typeIIIC.primaryRegimen.map((r) => r.drug)).toEqual(['Cefazolin', 'Gentamicin']);
    expect(typeIIIC.primaryRegimen[1].dose).toMatch(/\b400 mg\b/);
  });

  it('auto-upgrades Type I/II with soil/farmyard contamination to Type III coverage plus anaerobe adjunct', () => {
    const farm = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'I',
      contamination: 'soil-farm',
    });
    expect(farm.selectedGrade).toBe('I');
    expect(farm.effectiveGrade).toBe('IIIA');
    expect(farm.autoUpgradeReason).toBeTruthy();
    expect(farm.primaryRegimen.some((r) => r.drug === 'Gentamicin')).toBe(true);
    expect(farm.adjunctRegimen.some((r) => r.role === 'Anaerobe')).toBe(true);
  });

  it('avoids beta-lactams when severe beta-lactam allergy is checked', () => {
    const allergicTypeIII = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'IIIB',
      severeBetaLactamAllergy: true,
      contamination: 'soil-farm',
    });
    const allDrugs = [...allergicTypeIII.primaryRegimen, ...allergicTypeIII.adjunctRegimen].map(
      (r) => r.drug,
    );
    expect(allDrugs).not.toContain('Cefazolin');
    expect(allDrugs.some((d) => d.includes('Penicillin'))).toBe(false);
    expect(allDrugs).toContain('Vancomycin');
    expect(allDrugs).toContain('Gentamicin');
    expect(allDrugs).toContain('Metronidazole');
  });

  it('calculates pediatric weight-based doses and enforces single-dose maximum caps', () => {
    const child20 = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'IIIA',
      patientGroup: 'pediatric',
      weightKg: 20,
      mrsaRisk: true,
    });
    expect(child20.primaryRegimen.find((r) => r.drug === 'Cefazolin')?.dose).toMatch(/\b600 mg\b/);
    expect(child20.primaryRegimen.find((r) => r.drug === 'Vancomycin')?.dose).toMatch(/\b300 mg\b/);
    expect(child20.primaryRegimen.find((r) => r.drug === 'Gentamicin')?.dose).toMatch(/\b50 mg\b/);

    const teen80 = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'I',
      patientGroup: 'pediatric',
      weightKg: 80,
      mrsaRisk: true,
    });
    expect(teen80.primaryRegimen.find((r) => r.drug === 'Cefazolin')?.dose).toMatch(/\b2 g\b/);
    expect(teen80.primaryRegimen.find((r) => r.drug === 'Vancomycin')?.dose).toMatch(/\b1 g\b/);

    const teen90Allergy = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'I',
      patientGroup: 'pediatric',
      weightKg: 90,
      severeBetaLactamAllergy: true,
      mrsaRisk: false,
    });
    expect(teen90Allergy.clampedWeightKg).toBe(90);
    expect(teen90Allergy.primaryRegimen.find((r) => r.drug === 'Clindamycin')?.dose).toMatch(
      /\b900 mg\b/,
    );

    const infant4Allergy = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'I',
      patientGroup: 'pediatric',
      weightKg: 4,
      severeBetaLactamAllergy: true,
      mrsaRisk: false,
    });
    expect(infant4Allergy.primaryRegimen.find((r) => r.drug === 'Clindamycin')?.dose).toMatch(
      /\b40 mg\b/,
    );

    const infantFractional = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'I',
      patientGroup: 'pediatric',
      weightKg: 4.5,
      severeBetaLactamAllergy: true,
      mrsaRisk: false,
    });
    expect(infantFractional.clampedWeightKg).toBe(4.5);
    expect(infantFractional.primaryRegimen.find((r) => r.drug === 'Clindamycin')?.dose).toMatch(
      /\b45 mg\b/,
    );
  });

  it('adds organism-specific coverage for freshwater and saltwater contamination', () => {
    const fresh = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'II',
      contamination: 'freshwater',
    });
    expect(fresh.adjunctRegimen.some((r) => r.drug === 'Ciprofloxacin')).toBe(true);

    const salt = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'II',
      contamination: 'saltwater',
    });
    expect(salt.adjunctRegimen.map((r) => r.drug)).toEqual(['Doxycycline', 'Ceftazidime']);

    const saltAllergyAdult = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'II',
      contamination: 'saltwater',
      severeBetaLactamAllergy: true,
    });
    expect(saltAllergyAdult.adjunctRegimen.map((r) => r.drug)).toEqual([
      'Doxycycline',
      'Ciprofloxacin',
    ]);
    expect(saltAllergyAdult.adjunctRegimen.some((r) => r.drug === 'Ceftazidime')).toBe(false);

    const saltAllergyPeds = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'I',
      patientGroup: 'pediatric',
      weightKg: 25,
      contamination: 'saltwater',
      severeBetaLactamAllergy: true,
    });
    expect(saltAllergyPeds.primaryRegimen.map((r) => r.drug)).toEqual(['Clindamycin']);
    expect(saltAllergyPeds.adjunctRegimen.map((r) => r.drug)).toEqual([
      'Doxycycline',
      'Ciprofloxacin',
    ]);
    expect(saltAllergyPeds.adjunctRegimen.some((r) => r.drug === 'Ceftazidime')).toBe(false);
    expect(saltAllergyPeds.alternativeRegimenNote).not.toContain('Cefazolin');
  });

  it('uses consistent piperacillin-component capping for pediatric Type III Pip-Tazo alternative', () => {
    const teen = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'IIIA',
      patientGroup: 'pediatric',
      weightKg: 60,
    });
    expect(teen.alternativeRegimenNote).toContain('4 g pip component');
    expect(teen.alternativeRegimenNote).toContain('max 4 g pip / 4.5 g total');
  });

  it('adds obesity AdjBW caveat for adult Type III Gentamicin > 100 kg', () => {
    const heavy = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'IIIA',
      weightKg: 160,
    });
    const gent = heavy.primaryRegimen.find((r) => r.drug === 'Gentamicin');
    expect(gent?.note).toContain('AdjBW');
    expect(gent?.note).toContain('TBW > 100 kg');
  });

  it('retains Vancomycin/MRSA coverage in adult and pediatric Type III alternatives when mrsaRisk is true', () => {
    const adultMrsa = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'IIIA',
      mrsaRisk: true,
    });
    expect(adultMrsa.alternativeRegimenNote).toContain('keep Vancomycin');
    expect(adultMrsa.alternativeRegimenNote).toContain('neither covers MRSA alone');

    const pedsMrsa = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'IIIA',
      patientGroup: 'pediatric',
      weightKg: 30,
      mrsaRisk: true,
    });
    expect(pedsMrsa.alternativeRegimenNote).toContain('keep Vancomycin');
    expect(pedsMrsa.alternativeRegimenNote).toContain('neither covers MRSA alone');
  });

  it('omits Metronidazole on pediatric soil contamination when Clindamycin is active, keeps it with Vancomycin', () => {
    const withClinda = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'I',
      patientGroup: 'pediatric',
      weightKg: 25,
      contamination: 'soil-farm',
      severeBetaLactamAllergy: true,
      mrsaRisk: false,
    });
    expect(withClinda.primaryRegimen.some((r) => r.drug === 'Clindamycin')).toBe(true);
    expect(withClinda.adjunctRegimen.some((r) => r.drug === 'Metronidazole')).toBe(false);

    const withVanc = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'I',
      patientGroup: 'pediatric',
      weightKg: 25,
      contamination: 'soil-farm',
      severeBetaLactamAllergy: true,
      mrsaRisk: true,
    });
    expect(withVanc.primaryRegimen.some((r) => r.drug === 'Vancomycin')).toBe(true);
    expect(withVanc.adjunctRegimen.some((r) => r.drug === 'Metronidazole')).toBe(true);
  });

  it('evaluates CDC tetanus prophylaxis including HIV/severe immunodeficiency TIG override', () => {
    const unknownPedsUnder7 = evaluateTetanusProphylaxis('unknown-or-lt3', 'pediatric', true);
    expect(unknownPedsUnder7.vaccine).toContain('DTaP');
    expect(unknownPedsUnder7.tig).toContain('250 units');

    const boosterAdult = evaluateTetanusProphylaxis('complete-ge5yr', 'adult', false);
    expect(boosterAdult.vaccine).toContain('Tdap');
    expect(boosterAdult.tig).toBe('Not indicated');

    const upToDate = evaluateTetanusProphylaxis('complete-lt5yr', 'adult', false);
    expect(upToDate.statusTone).toBe('nonop');
    expect(upToDate.vaccine).toContain('Not indicated');

    const immunoUpToDate = evaluateTetanusProphylaxis('complete-lt5yr', 'adult', false, true);
    expect(immunoUpToDate.statusTone).toBe('op');
    expect(immunoUpToDate.tig).toContain('250 units');
    expect(immunoUpToDate.vaccine).toContain('Not indicated');

    const immunoGe5yr = evaluateTetanusProphylaxis('complete-ge5yr', 'adult', false, true);
    expect(immunoGe5yr.statusTone).toBe('op');
    expect(immunoGe5yr.vaccine).toContain('Tdap');
    expect(immunoGe5yr.tig).toContain('250 units');
  });

  it('clamps out-of-range weights safely', () => {
    expect(clampWeightKg(0, 'adult')).toBe(75);
    expect(clampWeightKg(500, 'adult')).toBe(200);
    expect(clampWeightKg(1, 'pediatric')).toBe(4);
  });
});
