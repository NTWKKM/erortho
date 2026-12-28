// @ts-expect-error @types/node is not installed in this browser-focused tsconfig
import fs from 'node:fs';
// @ts-expect-error @types/node is not installed in this browser-focused tsconfig
import path from 'node:path';
// @ts-expect-error @types/node is not installed in this browser-focused tsconfig
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { FRACTURE_TOPICS, getFractureById } from '../data/index';
import { getSubtypeXrays } from '../data/xrays/index';
import { ALL_FRACTURE_IDS, type XraySource } from '../types/fracture';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const COMPONENTS_DIR = path.resolve(__dirname, '../components');
const PUBLIC_DIR = path.resolve(__dirname, '../../public');
const VALID_XRAY_SOURCES = new Set<XraySource>([
  'OrthoBullets',
  'Wikimedia Commons',
  'Radiopaedia',
]);

function readDirTsxConcat(subdir: string): string {
  const dirPath = path.join(COMPONENTS_DIR, subdir);
  const files = (fs.readdirSync(dirPath) as string[]).filter((file: string) =>
    file.endsWith('.tsx'),
  );
  return files
    .map((file: string) => fs.readFileSync(path.join(dirPath, file), 'utf8') as string)
    .join('\n');
}

function isNonEmptyString(value: unknown): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

describe('FRACTURE_TOPICS data integrity', () => {
  it('contains all 29 ALL_FRACTURE_IDS with no duplicates and no missing IDs', () => {
    expect(ALL_FRACTURE_IDS).toHaveLength(29);
    expect(FRACTURE_TOPICS).toHaveLength(ALL_FRACTURE_IDS.length);

    const ids = FRACTURE_TOPICS.map((topic) => topic.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);

    for (const expectedId of ALL_FRACTURE_IDS) {
      expect(uniqueIds.has(expectedId), `Missing topic ID: ${expectedId}`).toBe(true);
      expect(getFractureById(expectedId)?.id).toBe(expectedId);
    }

    const expectedSet = new Set<string>(ALL_FRACTURE_IDS);
    for (const actualId of ids) {
      expect(expectedSet.has(actualId), `Unexpected topic ID: ${actualId}`).toBe(true);
    }
  });

  it('has 19 adult topics and 10 pediatric topics', () => {
    const adultCount = FRACTURE_TOPICS.filter((t) => t.patientGroup === 'adult').length;
    const pedsCount = FRACTURE_TOPICS.filter((t) => t.patientGroup === 'pediatric').length;

    expect(adultCount).toBe(19);
    expect(pedsCount).toBe(10);
  });

  it('ensures every topic has complete required clinical metadata and content', () => {
    for (const topic of FRACTURE_TOPICS) {
      const ctx = `[${topic.id}]`;

      expect(isNonEmptyString(topic.name), `${ctx} name`).toBe(true);
      expect(isNonEmptyString(topic.region), `${ctx} region`).toBe(true);
      expect(isNonEmptyString(topic.summary), `${ctx} summary`).toBe(true);
      expect(isNonEmptyString(topic.epidemiology), `${ctx} epidemiology`).toBe(true);
      expect(isNonEmptyString(topic.classificationSystem), `${ctx} classificationSystem`).toBe(
        true,
      );

      expect(
        topic.orthobulletsUrl.startsWith('https://www.orthobullets.com/'),
        `${ctx} invalid orthobulletsUrl: ${topic.orthobulletsUrl}`,
      ).toBe(true);

      // Subtypes (>= 3, each complete)
      expect(topic.subtypes.length, `${ctx} subtypes length`).toBeGreaterThanOrEqual(3);
      for (const subtype of topic.subtypes) {
        expect(isNonEmptyString(subtype.name), `${ctx} subtype ${subtype.id} name`).toBe(true);
        expect(
          isNonEmptyString(subtype.shortLabel),
          `${ctx} subtype ${subtype.id} shortLabel`,
        ).toBe(true);
        expect(
          isNonEmptyString(subtype.description),
          `${ctx} subtype ${subtype.id} description`,
        ).toBe(true);
        expect(
          subtype.keyFeatures.length,
          `${ctx} subtype ${subtype.id} keyFeatures`,
        ).toBeGreaterThan(0);
      }

      // Imaging
      expect(topic.imaging.standardViews.length, `${ctx} imaging.standardViews`).toBeGreaterThan(0);
      expect(
        topic.imaging.radiographicParameters.length,
        `${ctx} imaging.radiographicParameters`,
      ).toBeGreaterThan(0);

      // Red flags
      expect(topic.redFlags.urgentConsult.length, `${ctx} redFlags.urgentConsult`).toBeGreaterThan(
        0,
      );
      expect(
        topic.redFlags.neurovascularExam.length,
        `${ctx} redFlags.neurovascularExam`,
      ).toBeGreaterThan(0);

      // Decision criteria (non-empty, >= 1 operative and >= 1 non-op-favored)
      expect(topic.decisionCriteria.length, `${ctx} decisionCriteria`).toBeGreaterThan(0);
      const hasOp = topic.decisionCriteria.some(
        (c) => c.category === 'absolute-op' || c.category === 'relative-op',
      );
      const hasNonOp = topic.decisionCriteria.some((c) => c.category === 'non-op-favored');
      expect(hasOp, `${ctx} needs >=1 absolute-op or relative-op criterion`).toBe(true);
      expect(hasNonOp, `${ctx} needs >=1 non-op-favored criterion`).toBe(true);

      // Indications
      expect(topic.indications.nonOperative.length, `${ctx} indications.nonOperative`).toBeGreaterThan(
        0,
      );
      expect(
        topic.indications.operativeAbsolute.length,
        `${ctx} indications.operativeAbsolute`,
      ).toBeGreaterThan(0);

      // Management
      expect(topic.management.erInitial.length, `${ctx} management.erInitial`).toBeGreaterThan(0);
      expect(
        topic.management.nonOperativeProtocol.length,
        `${ctx} management.nonOperativeProtocol`,
      ).toBeGreaterThan(0);
      expect(
        topic.management.operativeOptions.length,
        `${ctx} management.operativeOptions`,
      ).toBeGreaterThan(0);
      expect(
        topic.management.complications.length,
        `${ctx} management.complications`,
      ).toBeGreaterThan(0);
    }
  });

  it('ensures every ALL_FRACTURE_ID is referenced in skeleton SVG components', () => {
    const skeletonSource = readDirTsxConcat('skeleton');
    for (const id of ALL_FRACTURE_IDS) {
      expect(
        skeletonSource.includes(`'${id}'`) || skeletonSource.includes(`"${id}"`),
        `Fracture ID '${id}' is missing from src/components/skeleton/`,
      ).toBe(true);
    }
  });

  it('ensures every ALL_FRACTURE_ID is handled in fracture diagram components', () => {
    const diagramsSource = readDirTsxConcat('diagrams');
    for (const id of ALL_FRACTURE_IDS) {
      expect(
        diagramsSource.includes(`'${id}'`) || diagramsSource.includes(`"${id}"`),
        `Fracture ID '${id}' is missing from src/components/diagrams/`,
      ).toBe(true);
    }
  });

  it('ensures every subtype across all 29 topics has >= 1 valid X-ray image on disk', () => {
    let subtypeCount = 0;
    let totalImages = 0;

    for (const topic of FRACTURE_TOPICS) {
      for (const subtype of topic.subtypes) {
        subtypeCount += 1;
        const xrays = getSubtypeXrays(subtype.id);
        expect(
          xrays.length,
          `[${topic.id} / ${subtype.id}] expected >= 1 XrayImage`,
        ).toBeGreaterThanOrEqual(1);

        for (const xray of xrays) {
          totalImages += 1;
          const ctx = `[${topic.id} / ${subtype.id} -> ${xray.src}]`;

          expect(xray.src.startsWith('/xrays/'), `${ctx} src must start with /xrays/`).toBe(true);
          expect(xray.src.endsWith('.webp'), `${ctx} src must end with .webp`).toBe(true);

          const filePath = path.join(PUBLIC_DIR, xray.src.replace(/^\/+/, ''));
          expect(fs.existsSync(filePath), `${ctx} file missing on disk: ${filePath}`).toBe(true);

          const stat = fs.statSync(filePath) as { size: number };
          expect(stat.size, `${ctx} file size must be > 2048 bytes`).toBeGreaterThan(2048);

          const header = fs.readFileSync(filePath) as { subarray: (s: number, e: number) => { toString: (enc: string) => string } };
          expect(header.subarray(0, 4).toString('ascii'), `${ctx} missing RIFF header`).toBe('RIFF');
          expect(header.subarray(8, 12).toString('ascii'), `${ctx} missing WEBP signature`).toBe(
            'WEBP',
          );

          expect(isNonEmptyString(xray.alt), `${ctx} alt must be non-empty`).toBe(true);
          expect(isNonEmptyString(xray.caption), `${ctx} caption must be non-empty`).toBe(true);
          expect(
            VALID_XRAY_SOURCES.has(xray.source),
            `${ctx} invalid source: ${xray.source}`,
          ).toBe(true);
          expect(
            isNonEmptyString(xray.sourceUrl) && /^https?:\/\//.test(xray.sourceUrl),
            `${ctx} invalid sourceUrl: ${xray.sourceUrl}`,
          ).toBe(true);
        }
      }
    }

    expect(subtypeCount).toBe(133);
    expect(totalImages).toBeGreaterThanOrEqual(133);
  });
});
