/**
 * Integration utility for free-exercise-db dataset
 * - Loads 897 exercises from free-exercise-db
 * - Deduplicates against existing Axia exercises
 * - Maps fields to Axia schema
 * - Provides tools for adding new exercises
 */

import freeExerciseDbRaw from '../data/free-exercise-db.json';

// Map free-exercise-db field names to Axia schema
const mapFreeExerciseDbExercise = (exercise) => ({
  name: exercise.name,
  name_en: exercise.name, // Already in English
  equipment: exercise.equipment || 'unknown',
  muscle_group: mapMuscleGroup(exercise.primaryMuscles?.[0] || 'unknown'),
  difficulty: exercise.level || 'beginner',
  description: exercise.instructions?.[0] || undefined,
  aliases: extractAliases(exercise.name),
  source: 'free-exercise-db',
  external_id: exercise.id,
  // musclewiki_url will be populated separately for popular exercises
});

// Map free-exercise-db muscle names to Axia muscle groups
const mapMuscleGroup = (muscleType) => {
  const muscleMap = {
    'chest': 'Pectoraux',
    'back': 'Dos',
    'shoulders': 'Épaules',
    'biceps': 'Biceps',
    'triceps': 'Triceps',
    'forearms': 'Avant-bras',
    'legs': 'Jambes',
    'quadriceps': 'Jambes',
    'hamstrings': 'Jambes',
    'calves': 'Mollets',
    'glutes': 'Fessiers',
    'abdominals': 'Abdos',
    'adductors': 'Jambes',
    'abductors': 'Fessiers',
    'cardio': 'Cardio',
    'stretching': 'Étirement',
  };
  
  const normalized = (muscleType || '').toLowerCase().replace(/\s+/g, '');
  for (const [key, value] of Object.entries(muscleMap)) {
    if (normalized.includes(key.toLowerCase())) {
      return value;
    }
  }
  return 'Cardio'; // Default fallback
};

// Extract common aliases/abbreviations
const extractAliases = (name) => {
  const aliases = [];
  const lower = name.toLowerCase();
  
  // Add simplified versions
  if (lower.includes('barbell')) aliases.push('barbell');
  if (lower.includes('dumbbell')) aliases.push('dumbbell', 'db');
  if (lower.includes('machine')) aliases.push('machine');
  if (lower.includes('cable')) aliases.push('cable');
  
  return aliases.length ? aliases : [name.toLowerCase()];
};

// Normalize text for deduplication comparison
const normalizeForComparison = (text) => {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .replace(/[^a-z0-9]+/g, ' ') // Keep only alphanumeric and spaces
    .trim();
};

// Check if exercise already exists in Axia catalog
export const isDuplicateExercise = (freeDbExercise, axiaExercises) => {
  const freeNormalized = normalizeForComparison(freeDbExercise.name);
  
  return axiaExercises.some((axiaExercise) => {
    const axiaNormalized = normalizeForComparison(axiaExercise.name);
    // Exact match or very similar (> 85% similar)
    return freeNormalized === axiaNormalized || 
           similarityScore(freeNormalized, axiaNormalized) > 0.85;
  });
};

// Simple similarity score (Levenshtein-like, simplified)
const similarityScore = (str1, str2) => {
  const maxLength = Math.max(str1.length, str2.length);
  if (maxLength === 0) return 1;
  
  let matches = 0;
  for (let i = 0; i < Math.min(str1.length, str2.length); i++) {
    if (str1[i] === str2[i]) matches++;
  }
  return matches / maxLength;
};

// Load and filter free-exercise-db
export const loadFreeExerciseDb = (axiaExercises = []) => {
  if (!Array.isArray(freeExerciseDbRaw)) {
    console.warn('free-exercise-db data is not an array');
    return [];
  }

  const newExercises = [];
  const duplicates = [];

  freeExerciseDbRaw.forEach((exercise) => {
    if (isDuplicateExercise(exercise, axiaExercises)) {
      duplicates.push(exercise.name);
    } else {
      newExercises.push(mapFreeExerciseDbExercise(exercise));
    }
  });

  return {
    newExercises,
    duplicates,
    stats: {
      totalInFreeDb: freeExerciseDbRaw.length,
      newExercises: newExercises.length,
      duplicates: duplicates.length,
    },
  };
};

// Get popular exercise mappings for MuscleWiki links
export const getPopularExerciseMappings = () => {
  return [
    // { axiaNormalized: 'developed couche barre', muscleWikiUrl: '...' }
    // These are manually curated for the top 30-50 popular exercises
  ];
};

// Export raw data for reference
export { freeExerciseDbRaw };
