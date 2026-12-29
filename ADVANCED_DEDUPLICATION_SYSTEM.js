/**
 * Advanced 4-Level Deduplication System for MuscleWiki Integration
 * 
 * This system performs intelligent deduplication with the following hierarchy:
 * Level 1: Exact name match (FR) - highest confidence
 * Level 2: English name match (EN) - secondary source
 * Level 3: Alias match - normalized aliases
 * Level 4: Fuzzy Levenshtein - >85% similarity for edge cases
 * 
 * Smart merge preserves Axia's exercise_id while enriching with external data
 */

const Levenshtein = require('fastest-levenshtein');

class AdvancedDeduplicationSystem {
  constructor() {
    this.axiaExercises = new Map(); // exercise_id -> exercise
    this.deduplicationLog = [];
    this.stats = {
      axiaTotal: 0,
      externalTotal: 0,
      level1Matches: 0,
      level2Matches: 0,
      level3Matches: 0,
      level4Matches: 0,
      totalDuplicates: 0,
      newExercises: 0,
      mergedExercises: 0,
    };
  }

  /**
   * Normalize string for comparison
   * - Remove accents (NFD normalization)
   * - Convert to lowercase
   * - Replace dashes/underscores with spaces
   * - Trim whitespace
   */
  normalize(str) {
    if (!str || typeof str !== 'string') return '';
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove accents
      .toLowerCase()
      .replace(/[-_]+/g, ' ') // Replace dashes/underscores with space
      .trim()
      .replace(/\s+/g, ' '); // Normalize spaces
  }

  /**
   * Level 1: Exact French name match
   */
  findLevel1Match(externalExercise, axiaExercises) {
    const normalizedExternal = this.normalize(externalExercise.name);
    for (const [axiaId, axia] of axiaExercises) {
      if (this.normalize(axia.name) === normalizedExternal) {
        return { match: axia, level: 1, confidence: 100 };
      }
    }
    return null;
  }

  /**
   * Level 2: Exact English name match
   */
  findLevel2Match(externalExercise, axiaExercises) {
    const normalizedExternal = this.normalize(externalExercise.name_en);
    if (!normalizedExternal) return null;

    for (const [axiaId, axia] of axiaExercises) {
      if (axia.name_en && this.normalize(axia.name_en) === normalizedExternal) {
        return { match: axia, level: 2, confidence: 95 };
      }
    }
    return null;
  }

  /**
   * Level 3: Alias match (search in aliases array)
   */
  findLevel3Match(externalExercise, axiaExercises) {
    const externalAliases = (externalExercise.aliases || [])
      .map(a => this.normalize(a));
    
    if (externalAliases.length === 0) return null;

    for (const [axiaId, axia] of axiaExercises) {
      const axiaAliases = (axia.aliases || []).map(a => this.normalize(a));
      
      // Check if any external alias matches any axia alias
      for (const extAlias of externalAliases) {
        if (axiaAliases.includes(extAlias)) {
          return { match: axia, level: 3, confidence: 90, matchedAlias: extAlias };
        }
      }
    }
    return null;
  }

  /**
   * Level 4: Fuzzy Levenshtein match (>85% similarity)
   * Uses fastest-levenshtein for performance
   */
  findLevel4Match(externalExercise, axiaExercises, threshold = 0.85) {
    const externalNorm = this.normalize(externalExercise.name);
    if (externalNorm.length < 3) return null; // Skip very short names

    for (const [axiaId, axia] of axiaExercises) {
      const axiaNorm = this.normalize(axia.name);
      const similarity = this.calculateSimilarity(externalNorm, axiaNorm);
      
      if (similarity >= threshold) {
        return { 
          match: axia, 
          level: 4, 
          confidence: Math.round(similarity * 100),
          similarity 
        };
      }
    }
    return null;
  }

  /**
   * Calculate similarity ratio using Levenshtein distance
   */
  calculateSimilarity(str1, str2) {
    if (!str1 || !str2) return 0;
    if (str1 === str2) return 1;
    
    const maxLen = Math.max(str1.length, str2.length);
    const distance = Levenshtein.distance(str1, str2);
    return 1 - (distance / maxLen);
  }

  /**
   * Smart merge: combine external exercise data with existing Axia exercise
   * Preserves Axia's exercise_id, enriches with external data
   */
  smartMerge(axiaExercise, externalExercise, matchLevel) {
    return {
      exercise_id: axiaExercise.exercise_id, // PRESERVE AXIA ID
      name: axiaExercise.name, // Keep French name
      name_en: externalExercise.name_en || axiaExercise.name_en || null,
      aliases: this.mergeAliases(axiaExercise.aliases, externalExercise.aliases),
      muscle_group: axiaExercise.muscle_group || externalExercise.muscle_group,
      equipment: externalExercise.equipment || axiaExercise.equipment,
      difficulty: externalExercise.difficulty || axiaExercise.difficulty,
      gif_url: axiaExercise.gif_url, // Keep Axia GIF (usually better)
      musclewiki_url: externalExercise.musclewiki_url || axiaExercise.musclewiki_url || null,
      source: 'axia_enriched', // Mark as merged
      external_id: externalExercise.external_id,
      
      // Preserve Axia-specific fields
      popularite: axiaExercise.popularite,
      description: axiaExercise.description || externalExercise.description,
      steps: axiaExercise.steps || externalExercise.steps,
      tips: axiaExercise.tips || externalExercise.tips,
      muscles_cibles: axiaExercise.muscles_cibles,
      
      // Metadata
      merged_at: new Date().toISOString(),
      merge_level: matchLevel,
    };
  }

  /**
   * Merge aliases intelligently (deduplicate, preserve order)
   */
  mergeAliases(axiaAliases = [], externalAliases = []) {
    const merged = new Set();
    
    [...axiaAliases, ...externalAliases].forEach(alias => {
      if (alias && typeof alias === 'string') {
        merged.add(this.normalize(alias));
      }
    });
    
    return Array.from(merged);
  }

  /**
   * Process external exercises against Axia catalog
   * Returns: { merged, newExercises, duplicates }
   */
  deduplicate(axiaExercises, externalExercises) {
    this.axiaExercises = new Map(
      axiaExercises.map(e => [e.exercise_id, e])
    );
    this.stats.axiaTotal = axiaExercises.length;
    this.stats.externalTotal = externalExercises.length;

    const merged = [];
    const newExercises = [];
    const duplicates = [];
    const processed = new Set();

    for (const extExercise of externalExercises) {
      // Try deduplication in order: Level 1 → Level 2 → Level 3 → Level 4
      let matchResult = this.findLevel1Match(extExercise, this.axiaExercises);
      if (!matchResult) matchResult = this.findLevel2Match(extExercise, this.axiaExercises);
      if (!matchResult) matchResult = this.findLevel3Match(extExercise, this.axiaExercises);
      if (!matchResult) matchResult = this.findLevel4Match(extExercise, this.axiaExercises);

      if (matchResult) {
        const axiaId = matchResult.match.exercise_id;
        
        if (!processed.has(axiaId)) {
          // First match for this Axia exercise
          const mergedExercise = this.smartMerge(
            matchResult.match, 
            extExercise, 
            matchResult.level
          );
          merged.push(mergedExercise);
          this.stats[`level${matchResult.level}Matches`]++;
          this.stats.mergedExercises++;
          processed.add(axiaId);
          
          this.deduplicationLog.push({
            type: 'merged',
            level: matchResult.level,
            confidence: matchResult.confidence,
            axia: { id: matchResult.match.exercise_id, name: matchResult.match.name },
            external: { name: extExercise.name, name_en: extExercise.name_en },
          });
        } else {
          // Subsequent matches for same Axia exercise = duplicates
          duplicates.push({
            external: extExercise,
            duplicateOf: matchResult.match.name,
            level: matchResult.level,
            confidence: matchResult.confidence,
          });
          this.stats.totalDuplicates++;
          
          this.deduplicationLog.push({
            type: 'ignored_duplicate',
            level: matchResult.level,
            confidence: matchResult.confidence,
            axia: { id: matchResult.match.exercise_id, name: matchResult.match.name },
            external: { name: extExercise.name, name_en: extExercise.name_en },
          });
        }
      } else {
        // No match found = new exercise
        newExercises.push({
          ...extExercise,
          source: 'external',
          merged_at: new Date().toISOString(),
        });
        this.stats.newExercises++;
        
        this.deduplicationLog.push({
          type: 'new',
          external: { name: extExercise.name, name_en: extExercise.name_en },
        });
      }
    }

    return { merged, newExercises, duplicates };
  }

  /**
   * Generate comprehensive report
   */
  generateReport() {
    return {
      timestamp: new Date().toISOString(),
      summary: {
        axiaExercisesStart: this.stats.axiaTotal,
        externalExercises: this.stats.externalTotal,
        mergedExercises: this.stats.mergedExercises,
        newExercisesFound: this.stats.newExercises,
        duplicatesIgnored: this.stats.totalDuplicates,
        finalTotal: this.stats.axiaTotal + this.stats.newExercises,
      },
      deduplicationBreakdown: {
        level1_exact_fr: this.stats.level1Matches,
        level2_exact_en: this.stats.level2Matches,
        level3_alias_match: this.stats.level3Matches,
        level4_fuzzy_levenshtein: this.stats.level4Matches,
        total_duplicates: this.stats.totalDuplicates,
      },
      quality_metrics: {
        deduplication_rate: (
          (this.stats.totalDuplicates / this.stats.externalTotal * 100).toFixed(2) + '%'
        ),
        new_exercise_rate: (
          (this.stats.newExercises / this.stats.externalTotal * 100).toFixed(2) + '%'
        ),
        merge_rate: (
          (this.stats.mergedExercises / this.stats.externalTotal * 100).toFixed(2) + '%'
        ),
      },
      sample_merges: this.deduplicationLog
        .filter(e => e.type === 'merged')
        .slice(0, 10),
    };
  }

  /**
   * Export SQL for verification (count duplicates = should be 0)
   */
  exportVerificationSQL(tableName = 'exercises') {
    return `
-- Verification query to ensure NO duplicates remain
-- This should return 0 rows if deduplication was successful

SELECT 
  name,
  COUNT(*) as count
FROM ${tableName}
GROUP BY name
HAVING COUNT(*) > 1
ORDER BY count DESC;

-- Count exercises by source
SELECT 
  source,
  COUNT(*) as count
FROM ${tableName}
GROUP BY source
ORDER BY source;

-- Check for NULL exercise_id (should be 0)
SELECT COUNT(*) as null_ids
FROM ${tableName}
WHERE exercise_id IS NULL;
    `;
  }
}

module.exports = AdvancedDeduplicationSystem;
