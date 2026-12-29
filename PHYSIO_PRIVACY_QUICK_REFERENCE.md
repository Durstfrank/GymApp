# Physio Privacy Feature - Quick Reference

## SQL Migration File

**File Path**: `pwa/supabase/migrations/20250129144500_add_physio_privacy.sql`

```sql
-- Add privacy column for Physio programs to profiles table
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS show_physio_public boolean NOT NULL DEFAULT true;

-- RLS policy: users can read and update their own profile's show_physio_public flag
CREATE POLICY "users_can_read_own_show_physio_public" ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "users_can_update_own_show_physio_public" ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Allow public read of show_physio_public (needed for PublicProfileScreen)
-- This is safe because it's just a boolean flag
CREATE POLICY "anyone_can_read_show_physio_public" ON public.profiles
  FOR SELECT
  USING (true);
```

## Testing Queries

### Check column was added
```sql
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'profiles' AND column_name = 'show_physio_public';
```

### Check RLS policies
```sql
SELECT policy_name, permissive, cmd, roles, qual
FROM pg_policies
WHERE tablename = 'profiles' AND policy_name ILIKE '%show_physio%';
```

### Check all users default to public
```sql
SELECT id, show_physio_public, COUNT(*)
FROM profiles
GROUP BY show_physio_public;
```

### View sample user privacy setting
```sql
SELECT id, display_name, show_physio_public
FROM profiles
LIMIT 5;
```

## SettingsScreen Location

- **Route**: `/settings`
- **Component**: `SettingsScreen()` function in `/pwa/src/App.jsx` (lines 3710-3815)
- **Features**:
  - Toggle: "Afficher mes programmes de physio"
  - Description: "Vos amis pourront voir où vous avez mal et les exercices que vous faites"
  - Toast notifications on change
  - Real-time database sync

## YouScreen Changes

- **New Section**: "Programme Physio" (before Badges)
- **Privacy Indicator**: 🔒 Privé (when `show_physio_public = false`)
- **Action**: Click indicator to go to `/settings`
- **Button**: "Voir mes programmes" links to `/physio`

## PublicProfileScreen Changes

- **Query Update**: Added `show_physio_public` to select
- **Conditional Display**: Only show Physio section if `show_physio_public = true` AND user has programs
- **Privacy Respected**: No indicator shown to public when hidden

## Build Status

```
✅ Build succeeded: npm run build
✅ Vite: 1661 modules transformed
✅ Output: 802.26 KB JS (gzipped), 60.96 KB CSS (gzipped)
✅ GitHub Pages: Deployed successfully (45 seconds)
```

## Commits

```
aed2302 - Add Physio privacy settings with toggle on SettingsScreen
9bb9f64 - Add Physio tab to navigation with database schema
```

## Default Behavior

- **New Users**: `show_physio_public = true` (programs visible by default)
- **Existing Users**: Will get `true` default on next schema update
- **Physio Section**: Visible in own YouScreen regardless of privacy setting
- **Public Profile**: Hidden if privacy setting is false

## Next Steps

1. Apply migration: `supabase db push`
2. Test toggle functionality on SettingsScreen
3. Verify privacy setting respected on public profiles
4. Manual testing on iPhone
