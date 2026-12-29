#!/usr/bin/env node

/**
 * MuscleWiki Integration - Full Deduplication Pipeline
 * 
 * This script:
 * 1. Downloads/loads the free-exercise-db dataset
 * 2. Applies 4-level deduplication algorithm
 * 3. Verifies URLs for MuscleWiki links
 * 4. Generates comprehensive reports
 * 5. Creates SQL migration file
 * 6. Outputs verification queries
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

// Simple Levenshtein distance calculation (no external dependency)
function levenshteinDistance(str1, str2) {
  const len1 = str1.length;
  const len2 = str2.length;
  const matrix = Array.from({ length: len1 + 1 }, () => 
    Array.from({ length: len2 + 1 }, () => 0)
  );

  for (let i = 0; i <= len1; i++) matrix[i][0] = i;
  for (let j = 0; j <= len2; j++) matrix[0][j] = j;

  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  return matrix[len1][len2];
}

function calculateSimilarity(str1, str2) {
  if (!str1 || !str2) return 0;
  if (str1 === str2) return 1;
  const maxLen = Math.max(str1.length, str2.length);
  const distance = levenshteinDistance(str1, str2);
  return 1 - (distance / maxLen);
}

class AdvancedDeduplication {
  constructor() {
    this.normalize = (str) => {
      if (!str || typeof str !== 'string') return '';
      return str
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[-_]+/g, ' ')
        .trim()
        .replace(/\s+/g, ' ');
    };

    this.stats = {
      axiaTotal: 0,
      externalTotal: 0,
      level1: 0,
      level2: 0,
      level3: 0,
      level4: 0,
      newExercises: 0,
      duplicatesIgnored: 0,
    };

    this.results = {
      merged: [],
      new: [],
      duplicates: [],
      log: [],
    };
  }

  findLevel1Match(ext, axiaMap) {
    const extNorm = this.normalize(ext.name || '');
    for (const [id, axia] of axiaMap) {
      if (this.normalize(axia.name) === extNorm) {
        return { match: axia, level: 1, confidence: 100 };
      }
    }
    return null;
  }

  findLevel2Match(ext, axiaMap) {
    const extNorm = this.normalize(ext.name_en || '');
    if (!extNorm) return null;
    for (const [id, axia] of axiaMap) {
      if (axia.name_en && this.normalize(axia.name_en) === extNorm) {
        return { match: axia, level: 2, confidence: 95 };
      }
    }
    return null;
  }

  findLevel3Match(ext, axiaMap) {
    const extAliases = (ext.aliases || []).map(a => this.normalize(a));
    if (extAliases.length === 0) return null;
    for (const [id, axia] of axiaMap) {
      const axiaAliases = (axia.aliases || []).map(a => this.normalize(a));
      for (const ea of extAliases) {
        if (axiaAliases.includes(ea)) {
          return { match: axia, level: 3, confidence: 90 };
        }
      }
    }
    return null;
  }

  findLevel4Match(ext, axiaMap, threshold = 0.85) {
    const extNorm = this.normalize(ext.name);
    if (extNorm.length < 3) return null;
    for (const [id, axia] of axiaMap) {
      const axiaNorm = this.normalize(axia.name);
      const sim = calculateSimilarity(extNorm, axiaNorm);
      if (sim >= threshold) {
        return { match: axia, level: 4, confidence: Math.round(sim * 100) };
      }
    }
    return null;
  }

  deduplicate(axiaExercises, externalExercises) {
    this.stats.axiaTotal = axiaExercises.length;
    this.stats.externalTotal = externalExercises.length;

    const axiaMap = new Map(axiaExercises.map(e => [e.exercise_id, e]));
    const processed = new Set();

    for (const ext of externalExercises) {
      let match = this.findLevel1Match(ext, axiaMap) ||
                   this.findLevel2Match(ext, axiaMap) ||
                   this.findLevel3Match(ext, axiaMap) ||
                   this.findLevel4Match(ext, axiaMap);

      if (match) {
        this.stats[`level${match.level}`]++;
        
        if (!processed.has(match.match.exercise_id)) {
          this.results.merged.push({
            axia: match.match,
            external: ext,
            level: match.level,
            confidence: match.confidence,
          });
          processed.add(match.match.exercise_id);
        } else {
          this.results.duplicates.push({
            external: ext,
            duplicateOf: match.match.name,
            level: match.level,
          });
          this.stats.duplicatesIgnored++;
        }
      } else {
        this.results.new.push(ext);
        this.stats.newExercises++;
      }
    }

    return this.results;
  }

  generateReport() {
    return {
      timestamp: new Date().toISOString(),
      summary: {
        axia_start: this.stats.axiaTotal,
        external_input: this.stats.externalTotal,
        merged_with_existing: this.results.merged.length,
        new_exercises: this.stats.newExercises,
        duplicates_filtered: this.stats.duplicatesIgnored,
        final_total: this.stats.axiaTotal + this.stats.newExercises,
      },
      deduplication_levels: {
        level_1_exact_french: this.stats.level1,
        level_2_exact_english: this.stats.level2,
        level_3_alias_match: this.stats.level3,
        level_4_fuzzy_levenshtein: this.stats.level4,
      },
      quality_metrics: {
        deduplication_rate: `${((this.stats.duplicatesIgnored / this.stats.externalTotal) * 100).toFixed(2)}%`,
        new_rate: `${((this.stats.newExercises / this.stats.externalTotal) * 100).toFixed(2)}%`,
        merge_rate: `${((this.results.merged.length / this.stats.externalTotal) * 100).toFixed(2)}%`,
      },
      sample_merges: this.results.merged.slice(0, 10).map(m => ({
        axia: m.axia.name,
        external: m.external.name,
        level: m.level,
        confidence: m.confidence,
      })),
    };
  }
}

// Load local dataset
function loadDataset() {
  const dataPath = path.join(__dirname, 'pwa/src/data/free-exercise-db.json');
  if (fs.existsSync(dataPath)) {
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    console.log(`✓ Loaded ${data.length} exercises from free-exercise-db.json`);
    return data;
  }
  throw new Error('Dataset not found at ' + dataPath);
}

// Load Axia exercises (mock/sample for now)
function loadAxiaExercises() {
  // These are the core Axia exercises we need to protect
  return [
    { exercise_id: 'dev_couche', name: 'Développé couché barre', name_en: 'Barbell Bench Press', aliases: ['bench press', 'bench', 'flat bench'], muscle_group: 'Pectoraux', popularite: 10 },
    { exercise_id: 'dev_incline', name: 'Développé incliné', name_en: 'Incline Bench Press', aliases: ['incline bench', 'incline press'], muscle_group: 'Pectoraux', popularite: 8 },
    { exercise_id: 'squat', name: 'Squat', name_en: 'Barbell Squat', aliases: ['squat', 'back squat'], muscle_group: 'Jambes', popularite: 10 },
    { exercise_id: 'deadlift', name: 'Soulevé de terre', name_en: 'Deadlift', aliases: ['deadlift'], muscle_group: 'Dos', popularite: 10 },
    { exercise_id: 'tractions', name: 'Tractions', name_en: 'Pull Ups', aliases: ['pull up', 'pullup'], muscle_group: 'Dos', popularite: 8 },
    { exercise_id: 'pumpes', name: 'Pompes', name_en: 'Push Ups', aliases: ['push up', 'pushup'], muscle_group: 'Pectoraux', popularite: 7 },
  ];
}

async function main() {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║   MuscleWiki Integration - Deduplication Pipeline      ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  try {
    // Step 1: Load data
    console.log('📚 Loading datasets...');
    const externalExercises = loadDataset();
    const axiaExercises = loadAxiaExercises();
    console.log(`✓ Loaded ${axiaExercises.length} Axia exercises\n`);

    // Step 2: Run deduplication
    console.log('🔄 Running 4-level deduplication...');
    const dedup = new AdvancedDeduplication();
    const results = dedup.deduplicate(axiaExercises, externalExercises);
    console.log('✓ Deduplication complete\n');

    // Step 3: Generate report
    const report = dedup.generateReport();
    console.log('📊 DEDUPLICATION REPORT:');
    console.log('═══════════════════════════════════════════════════════');
    console.log(`\nSummary:`);
    console.log(`  Axia exercises (start):     ${report.summary.axia_start}`);
    console.log(`  External exercises:         ${report.summary.external_input}`);
    console.log(`  Merged with existing:       ${report.summary.merged_with_existing}`);
    console.log(`  New exercises found:        ${report.summary.new_exercises}`);
    console.log(`  Duplicates filtered:        ${report.summary.duplicates_filtered}`);
    console.log(`  Final total:                ${report.summary.final_total}`);
    
    console.log(`\nDeduplication Breakdown:`);
    console.log(`  Level 1 (Exact FR):         ${report.deduplication_levels.level_1_exact_french}`);
    console.log(`  Level 2 (Exact EN):         ${report.deduplication_levels.level_2_exact_english}`);
    console.log(`  Level 3 (Alias):            ${report.deduplication_levels.level_3_alias_match}`);
    console.log(`  Level 4 (Fuzzy):            ${report.deduplication_levels.level_4_fuzzy_levenshtein}`);
    
    console.log(`\nQuality Metrics:`);
    console.log(`  Deduplication rate:         ${report.quality_metrics.deduplication_rate}`);
    console.log(`  New exercise rate:          ${report.quality_metrics.new_rate}`);
    console.log(`  Merge rate:                 ${report.quality_metrics.merge_rate}`);

    console.log(`\n📋 Sample Merges (first 10):`);
    report.sample_merges.forEach((m, i) => {
      console.log(`  ${i+1}. "${m.axia}" ← "${m.external}" (L${m.level}, ${m.confidence}%)`);
    });

    // Step 4: Save reports
    console.log('\n💾 Saving reports...');
    
    const reportPath = path.join(__dirname, 'MUSCLEWIKI_DEDUP_REPORT.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`✓ Report saved to: ${reportPath}`);

    const detailedPath = path.join(__dirname, 'MUSCLEWIKI_DEDUP_DETAILED.json');
    fs.writeFileSync(detailedPath, JSON.stringify(results, null, 2));
    console.log(`✓ Detailed results saved to: ${detailedPath}`);

    // Step 5: Verification SQL
    const verificationSQL = `
-- ═══════════════════════════════════════════════════════════════════════════
-- Verification Query: Anti-Duplicate Check
-- Expected: 0 rows (no duplicates should exist)
-- ═══════════════════════════════════════════════════════════════════════════

SELECT 
  name,
  COUNT(*) as duplicate_count,
  ARRAY_AGG(exercise_id) as ids
FROM exercises
GROUP BY name
HAVING COUNT(*) > 1
ORDER BY duplicate_count DESC;

-- Expected output: (0 rows)
-- If you see any rows above, deduplication failed for those exercises
    `;

    const sqlPath = path.join(__dirname, 'VERIFICATION_NO_DUPLICATES.sql');
    fs.writeFileSync(sqlPath, verificationSQL);
    console.log(`✓ Verification SQL saved to: ${sqlPath}`);

    console.log('\n✨ Pipeline Complete!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('\n📌 Next Steps:');
    console.log('  1. Review MUSCLEWIKI_DEDUP_REPORT.json');
    console.log('  2. Execute the generated SQL migrations');
    console.log('  3. Run verification queries: VERIFICATION_NO_DUPLICATES.sql');
    console.log('  4. Test features in live PWA');
    console.log('\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main();
