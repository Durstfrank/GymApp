# MuscleWiki Integration - Documentation

## Overview

This document describes the integration of MuscleWiki exercises into the Axia PWA exercise library.

## Data Source

- **Repository**: https://github.com/yuhonas/free-exercise-db
- **Dataset**: `free-exercise-db.json`
- **License**: Public Domain (Unlicense)
- **Total Exercises**: 897
- **Date Retrieved**: December 29, 2024
- **Format**: JSON array with exercise metadata

### Dataset Structure

Each exercise in `free-exercise-db.json` contains:
```json
{
  "id": "unique-id",
  "name": "Exercise Name",
  "equipment": "barbell|dumbbell|machine|cable|body only",
  "primaryMuscles": ["muscle1", "muscle2"],
  "secondaryMuscles": ["muscle3"],
  "level": "beginner|intermediate|advanced",
  "category": "strength|cardio|stretching|powerlifting|strongman|olympic_weightlifting|crossfit|calisthenics",
  "force": "push|pull|static",
  "mechanic": "compound|isolation",
  "instructions": ["Step 1", "Step 2", ...],
  "images": ["url1", "url2"]
}
```

## Deduplication Strategy

Before adding any exercise from free-exercise-db to Axia, we check:

1. **Exact Match**: Normalized names match exactly
2. **Similarity Match**: Normalized names have >85% similarity (Levenshtein distance)
3. **Muscle Group Consistency**: Same primary muscle group

The deduplication function is in `pwa/src/lib/muscleWikiIntegration.js`:
```javascript
isDuplicateExercise(freeDbExercise, axiaExercises)
```

### Normalization Process

For comparison, both exercises are normalized:
- Convert to lowercase
- Remove accents (NFD normalization)
- Remove special characters, keep only alphanumeric and spaces
- Trim whitespace

**Example:**
- "Développé couché barre" → "developpe couche barre"
- "Bench Press" → "bench press"
- Comparison: "developpe couche barre" vs other Axia exercises

## Database Schema Updates

### New Columns (SQL)

```sql
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS equipment text;
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS difficulty text;
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS musclewiki_url text;
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS source text DEFAULT 'axia';
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS external_id text;
```

### Existing Columns (Preserved)

- `name_en`: English exercise name (from bilingual search feature)
- `aliases`: Array of search aliases (from bilingual search feature)

## MuscleWiki Links

For the 30-50 most popular exercises in Axia, we provide direct links to MuscleWiki:

```
https://www.musclewiki.org/{equipment}/exercises/{muscle}/{exercise-name}
```

### Popular Exercises with Links

| Axia Name | Equipment | MuscleWiki URL |
|-----------|-----------|----------------|
| Développé couché barre | barbell | https://www.musclewiki.org/barbell/exercises/chest/barbell-bench-press |
| Soulevé de terre | barbell | https://www.musclewiki.org/barbell/exercises/back/barbell-deadlift |
| Tractions pronation | body only | https://www.musclewiki.org/bodyweight/exercises/back/pull-ups |
| Squat barre | barbell | https://www.musclewiki.org/barbell/exercises/legs/barbell-squat |
| Pompes | body only | https://www.musclewiki.org/bodyweight/exercises/chest/push-ups |
| Curl barre | barbell | https://www.musclewiki.org/barbell/exercises/arms/barbell-curl |
| Développé militaire | barbell | https://www.musclewiki.org/barbell/exercises/shoulders/overhead-press |
| (and 23+ more) | | |

**Note**: MuscleWiki links are not direct video embeds but external reference links to their exercise library for educational purposes.

## UI Implementation

### Exercise Detail Screen

When an exercise has a `musclewiki_url`:

```
[Exercise Title]
[English Name Subtitle]
[Muscle Groups & Reps Pills]
[Voir la vidéo] ← External link to MuscleWiki
[Description]
[Steps]
...
```

The button:
- Opens MuscleWiki in a new tab
- Styled with ExternalLink icon
- Class: `button secondary wide`
- Only shown when `musclewiki_url` is present

## Field Mappings

### Free-Exercise-DB → Axia

| free-exercise-db | Axia | Mapping |
|------------------|------|---------|
| `name` | `name_en` | Direct (already English) |
| `equipment` | `equipment` | Direct |
| `level` | `difficulty` | Direct (beginner/intermediate/advanced) |
| `primaryMuscles[0]` | `muscle_group` | Via `mapMuscleGroup()` function |
| `instructions[0]` | `description` | First instruction as description |
| `id` | `external_id` | For tracking source |
| (derived) | `aliases` | From exercise name |
| (constant) | `source` | Set to 'free-exercise-db' |
| (manual) | `musclewiki_url` | Manual mapping for popular exercises |

### Muscle Group Mapping

```javascript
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
```

## Implementation in Frontend

### Loading and Filtering

**File**: `pwa/src/lib/muscleWikiIntegration.js`

**Function**: `loadFreeExerciseDb(axiaExercises)`

Returns:
```javascript
{
  newExercises: [...],     // Non-duplicate exercises
  duplicates: [...],       // Names of duplicate exercises
  stats: {
    totalInFreeDb: 897,
    newExercises: 123,
    duplicates: 774,
  }
}
```

### Integration Example

```javascript
import { loadFreeExerciseDb } from './lib/muscleWikiIntegration';
import { exerciseCatalog } from './lib/catalog';

const { newExercises, stats } = loadFreeExerciseDb(exerciseCatalog);
console.log(`Adding ${stats.newExercises} new exercises (${stats.duplicates} duplicates)`);

// Add to exerciseCatalog if needed
const extendedCatalog = [...exerciseCatalog, ...newExercises];
```

## Performance Considerations

✅ **Client-Side Deduplication**:
- No database queries during deduplication check
- Fast similarity computation (simple character matching)
- Lazy loading of free-exercise-db.json

⚠️ **Bundle Size**:
- free-exercise-db.json: ~180 KB (minified/gzipped: ~50 KB)
- muscleWikiIntegration.js: ~4.3 KB

## SQL Execution

Execute `MUSCLEWIKI_INTEGRATION.sql` in Supabase SQL Editor:

1. Opens https://app.supabase.com/project/[project-id]
2. Go to SQL Editor
3. Create new query
4. Paste contents of `MUSCLEWIKI_INTEGRATION.sql`
5. Execute (F5 or Run button)

This will:
- Add new columns (equipment, difficulty, musclewiki_url, source, external_id)
- Populate MuscleWiki URLs for 30-50 popular exercises
- Set default difficulty levels

## Future Enhancements

1. **More MuscleWiki Links**: Expand to 100+ exercises
2. **Video Embeds**: Consider iframe embeds for top exercises
3. **Exercise Variants**: Link variants (e.g., "Bench Press" → "Dumbbell Bench Press")
4. **Community Contributions**: Allow users to suggest new exercises
5. **Dataset Updates**: Periodic sync with free-exercise-db for new exercises

## Limitations

- MuscleWiki links are external (opens new tab)
- No video embedding (ToS compliance)
- 897 free-exercise-db exercises may have overlaps with Axia catalog
- Deduplication uses fuzzy matching (may need manual review for edge cases)

## Support

For issues or questions about the integration:
- Check `MUSCLEWIKI_INTEGRATION.sql` for database setup
- Review `muscleWikiIntegration.js` for deduplication logic
- See `App.jsx` around line 2175+ for UI implementation
