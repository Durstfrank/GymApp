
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
    