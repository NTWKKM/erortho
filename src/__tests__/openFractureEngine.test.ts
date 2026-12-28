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
    expect(typeIIIC.primaryRegimen[1].dose).toContain('400 mg');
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
    expect(child20.primaryRegimen.find((r) => r.drug === 'Cefazolin')?.dose).toContain('600 mg');
    expect(child20.primaryRegimen.find((r) => r.drug === 'Vancomycin')?.dose).toContain('300 mg');
    expect(child20.primaryRegimen.find((r) => r.drug === 'Gentamicin')?.dose).toContain('50 mg');

    const teen80 = evaluateOpenFracturePlan({
      ...BASE_ADULT,
      grade: 'I',
      patientGroup: 'pediatric',
      weightKg: 80,
      mrsaRisk: true,
    });
    expect(teen80.primaryRegimen.find((r) => r.drug === 'Cefazolin')?.dose).toContain('2 g');
    expect(teen80.primaryRegimen.find((r) => r.drug === 'Vancomycin')?.dose).toContain('1 g');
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
  });

  it('evaluates CDC tetanus prophylaxis for tetanus-prone wounds across adult and pediatric <7 yrs', () => {
    const unknownPedsUnder7 = evaluateTetanusProphylaxis('unknown-or-lt3', 'pediatric', true);
    expect(unknownPedsUnder7.vaccine).toContain('DTaP');
    expect(unknownPedsUnder7.tig).toContain('250 units');

    const boosterAdult = evaluateTetanusProphylaxis('complete-ge5yr', 'adult', false);
    expect(boosterAdult.vaccine).toContain('Tdap');
    expect(boosterAdult.tig).toBe('Not indicated');

    const upToDate = evaluateTetanusProphylaxis('complete-lt5yr', 'adult', false);
    expect(upToDate.statusTone).toBe('nonop');
    expect(upToDate.vaccine).toContain('Not indicated');
  });

  it('clamps out-of-range weights safely', () => {
    expect(clampWeightKg(0, 'adult')).toBe(75);
    expect(clampWeightKg(500, 'adult')).toBe(200);
    expect(clampWeightKg(1, 'pediatric')).toBe(4);
  });
});
