-- ════════════════════════════════════════════════════════════════════════════════
-- MUSCLEWIKI INTEGRATION - VERIFICATION SUITE
-- 
-- This suite provides comprehensive queries to verify data integrity after migration
-- Expected: All verification queries should return 0 rows or expected counts
-- ════════════════════════════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════════════════════════
-- VERIFICATION 1: NO DUPLICATE EXERCISE NAMES
-- ═══════════════════════════════════════════════════════════════════════════════
-- Expected Result: 0 rows (no duplicates should exist)

SELECT 
  name,
  COUNT(*) as duplicate_count,
  ARRAY_AGG(exercise_id) as affected_ids
FROM exercises
GROUP BY name
HAVING COUNT(*) > 1
ORDER BY duplicate_count DESC;

-- If you see rows above: ⚠️ DEDUPLICATION FAILED
-- Action: Check the merge logs and manually resolve duplicates


-- ═══════════════════════════════════════════════════════════════════════════════
-- VERIFICATION 2: ALL EXERCISES HAVE VALID exercise_id
-- ═══════════════════════════════════════════════════════════════════════════════
-- Expected Result: 0 rows (no NULL ids)

SELECT COUNT(*) as exercises_with_null_id
FROM exercises
WHERE exercise_id IS NULL
  OR exercise_id = '';

-- If count > 0: ⚠️ CONSTRAINT VIOLATION
-- Action: Ensure all exercises have a valid exercise_id


-- ═══════════════════════════════════════════════════════════════════════════════
-- VERIFICATION 3: SOURCE DISTRIBUTION
-- ═══════════════════════════════════════════════════════════════════════════════
-- Shows how exercises are categorized by source

SELECT 
  source,
  COUNT(*) as count,
  ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM exercises), 2) as percentage
FROM exercises
GROUP BY source
ORDER BY count DESC;

-- Expected breakdown:
-- • 'axia' or 'axia_enriched': 30-50 exercises (original Axia exercises)
-- • 'external': 850-870 exercises (new from free-exercise-db)
-- • NULL: 0 (all should have a source)


-- ═══════════════════════════════════════════════════════════════════════════════
-- VERIFICATION 4: MUSCLEWIKI VIDEO COVERAGE
-- ═══════════════════════════════════════════════════════════════════════════════
-- Shows MuscleWiki link coverage

SELECT 
  COUNT(*) as total_exercises,
  COUNT(CASE WHEN musclewiki_url IS NOT NULL THEN 1 END) as with_musclewiki_url,
  COUNT(CASE WHEN musclewiki_url IS NOT NULL THEN 1 END) * 100.0 / COUNT(*) as coverage_percentage
FROM exercises;

-- Expected:
-- • with_musclewiki_url: 30-50 (popular exercises)
-- • coverage_percentage: ~3-5%


-- ═══════════════════════════════════════════════════════════════════════════════
-- VERIFICATION 5: BILINGUAL DATA COMPLETENESS
-- ═══════════════════════════════════════════════════════════════════════════════
-- Check name_en and aliases population

SELECT 
  COUNT(*) as total,
  COUNT(CASE WHEN name_en IS NOT NULL THEN 1 END) as with_english_name,
  COUNT(CASE WHEN aliases IS NOT NULL AND array_length(aliases, 1) > 0 THEN 1 END) as with_aliases,
  COUNT(CASE WHEN equipment IS NOT NULL THEN 1 END) as with_equipment,
  COUNT(CASE WHEN difficulty IS NOT NULL THEN 1 END) as with_difficulty
FROM exercises;

-- Expected:
-- • with_english_name: 850+ (most exercises have English names)
-- • with_aliases: 800+ (most have search aliases)
-- • with_equipment: 850+ (most categorized)
-- • with_difficulty: 800+ (most have difficulty level)


-- ═══════════════════════════════════════════════════════════════════════════════
-- VERIFICATION 6: SAMPLE OF ENRICHED EXERCISES
-- ═══════════════════════════════════════════════════════════════════════════════
-- Look at exercises that were merged/enriched

SELECT 
  exercise_id,
  name,
  name_en,
  equipment,
  difficulty,
  source,
  CASE WHEN musclewiki_url IS NOT NULL THEN '✓ Video' ELSE '- No video' END as has_video
FROM exercises
WHERE source LIKE '%enriched%' OR name_en IS NOT NULL
LIMIT 20;

-- Expected: Bilingual names, equipment, difficulty, and some with MuscleWiki URLs


-- ═══════════════════════════════════════════════════════════════════════════════
-- VERIFICATION 7: MUSCLEWIKI URL SAMPLE & VALIDATION
-- ═══════════════════════════════════════════════════════════════════════════════
-- Show some MuscleWiki URLs for manual verification

SELECT 
  name,
  name_en,
  musclewiki_url
FROM exercises
WHERE musclewiki_url IS NOT NULL
LIMIT 10;

-- ⚠️ MANUAL STEP: Click on 5-10 of these URLs to verify they:
-- • Load successfully (HTTP 200)
-- • Are not 404 errors
-- • Match the exercise name


-- ═══════════════════════════════════════════════════════════════════════════════
-- VERIFICATION 8: AXIA ORIGINAL EXERCISES PRESERVED
-- ═══════════════════════════════════════════════════════════════════════════════
-- Ensure core Axia exercises still exist with their IDs

SELECT 
  exercise_id,
  name,
  name_en,
  source,
  COALESCE(popularite, 0) as popularite,
  CASE WHEN musclewiki_url IS NOT NULL THEN 'Yes' ELSE 'No' END as has_video
FROM exercises
WHERE source LIKE 'axia%'
ORDER BY name;

-- Expected: Core exercises like Bench Press, Squat, Deadlift, Pull Ups, etc.
-- All should have their original exercise_id UNCHANGED


-- ═══════════════════════════════════════════════════════════════════════════════
-- VERIFICATION 9: NO MISSING COLUMNS
-- ═══════════════════════════════════════════════════════════════════════════════
-- Verify all required columns exist

SELECT 
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_name = 'exercises'
  AND column_name IN ('name_en', 'aliases', 'equipment', 'difficulty', 'musclewiki_url', 'source', 'external_id')
ORDER BY column_name;

-- Expected: 7 rows, all columns present with correct data types


-- ═══════════════════════════════════════════════════════════════════════════════
-- VERIFICATION 10: EQUIPMENT & DIFFICULTY DISTRIBUTION
-- ═══════════════════════════════════════════════════════════════════════════════
-- Check data distribution for filtering

SELECT 
  'Equipment' as category,
  equipment as value,
  COUNT(*) as count
FROM exercises
WHERE equipment IS NOT NULL
GROUP BY equipment
ORDER BY count DESC
LIMIT 10

UNION ALL

SELECT 
  'Difficulty' as category,
  difficulty as value,
  COUNT(*) as count
FROM exercises
WHERE difficulty IS NOT NULL
GROUP BY difficulty
ORDER BY count DESC;

-- Expected:
-- Equipment: barbell, dumbbell, machine, cable, body, etc.
-- Difficulty: beginner, intermediate, advanced, etc.


-- ═══════════════════════════════════════════════════════════════════════════════
-- FINAL VERDICT QUERY
-- ═══════════════════════════════════════════════════════════════════════════════
-- Run this to get a final pass/fail on critical checks

SELECT 
  'No Duplicates' as check_name,
  CASE WHEN (SELECT COUNT(*) FROM exercises GROUP BY name HAVING COUNT(*) > 1 LIMIT 1) IS NULL 
    THEN '✅ PASS' ELSE '❌ FAIL' END as status
UNION ALL
SELECT 
  'No NULL exercise_id',
  CASE WHEN (SELECT COUNT(*) FROM exercises WHERE exercise_id IS NULL) = 0 
    THEN '✅ PASS' ELSE '❌ FAIL' END
UNION ALL
SELECT 
  'All 7 Columns Exist',
  CASE WHEN (SELECT COUNT(*) FROM information_schema.columns 
    WHERE table_name = 'exercises' 
    AND column_name IN ('name_en', 'aliases', 'equipment', 'difficulty', 'musclewiki_url', 'source', 'external_id')) = 7
    THEN '✅ PASS' ELSE '❌ FAIL' END
UNION ALL
SELECT 
  'Has MuscleWiki URLs',
  CASE WHEN (SELECT COUNT(*) FROM exercises WHERE musclewiki_url IS NOT NULL) >= 20
    THEN '✅ PASS' ELSE '⚠️ WARNING' END
UNION ALL
SELECT 
  'Exercise Count > 800',
  CASE WHEN (SELECT COUNT(*) FROM exercises) >= 800
    THEN '✅ PASS' ELSE '⚠️ WARNING' END;

-- ═══════════════════════════════════════════════════════════════════════════════
-- If all checks show ✅ PASS, the migration was SUCCESSFUL!
-- ═══════════════════════════════════════════════════════════════════════════════
