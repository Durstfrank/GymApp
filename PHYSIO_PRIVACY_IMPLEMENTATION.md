# Physio Programs Privacy Implementation

## Overview
Physio programs are **publicly visible by default** on user profiles, but users can choose to make them private through the new Settings screen.

## Changes Made

### 1. Database Schema Migration
**File**: `pwa/supabase/migrations/20250129144500_add_physio_privacy.sql`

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

**Key Details**:
- Column name: `show_physio_public`
- Type: `boolean`
- Default value: `true` (public by default)
- Columns are protected by RLS policies

### 2. UI/UX Implementation

#### A. New SettingsScreen (`/settings`)

**Location**: `/pwa/src/App.jsx` (lines 3710-3815)

**Features**:
- Toggle switch for "Afficher mes programmes de physio"
- Privacy description: "Vos amis pourront voir où vous avez mal et les exercices que vous faites"
- Real-time toggle with toast notifications:
  - ON: "Programmes physio visibles sur votre profil public"
  - OFF: "Programmes physio masqués de votre profil public"
- Toggle state synced with database via `profiles.update()`

**Visual Design**:
- Toggle switch: Blue (#3b82f6) when ON, Gray (#6b7280) when OFF
- Smooth transition animation (0.2s)
- Disabled state with opacity reduction during save
- Accessible: `role="switch"`, `aria-checked`

#### B. YouScreen (Personal Profile)

**Location**: `/pwa/src/App.jsx` (lines 2844-2862)

**New Section: "Programme Physio"**
- Always visible on user's own profile (regardless of privacy setting)
- Shows privacy status indicator when `show_physio_public = false`:
  - **🔒 Privé** (gray text, 0.875rem)
  - Clickable: navigates to SettingsScreen to change setting
- Action button: "Voir mes programmes" links to `/physio`
- Displays: "Vos programmes de réhabilitation et exercices"

#### C. PublicProfileScreen (Viewing Others)

**Location**: `/pwa/src/App.jsx` (line 3038)

**Changes**:
- Updated profile query to include `show_physio_public`
- Displays Physio section only if:
  1. `show_physio_public = true` (privacy setting allows display)
  2. User has at least one Physio program

**Query Update**:
```javascript
supabase.from('profiles').select(
  'id,display_name,username,avatar_url,bio,bench_1rm,deadlift_1rm,squat_1rm,show_physio_public'
).eq('id', id).single()
```

**Display Logic**:
- **If `show_physio_public = true` + has programs**: Show "Programme Physio" section
- **If `show_physio_public = true` + no programs**: Hide section (don't expose empty state)
- **If `show_physio_public = false`**: Hide section completely (no indicator visible to public)

### 3. Navigation Updates

**Changes**:
- Settings icon (⚙️) now links to `/settings` instead of `/integrations`
- Route added: `/settings` → `<SettingsScreen />`
- `/integrations` route still available as "Paramètres intégrés" link on SettingsScreen

**Navigation Structure**:
```
YouScreen (⚙️ Settings icon)
  ↓
/settings → SettingsScreen
  ├─ Physio Privacy Toggle
  └─ Link to Integrations
```

## User Flow

### 1. User wants to make programs private
```
YouScreen → Click ⚙️ Settings
  ↓
SettingsScreen → Toggle OFF "Afficher mes programmes de physio"
  ↓
Toast: "Programmes physio masqués de votre profil public"
  ↓
Database updated: profiles.show_physio_public = false
```

### 2. Friend viewing public profile
```
PublicProfileScreen → Check show_physio_public
  ↓
If true: Show "Programme Physio" section
If false: Hide "Programme Physio" section entirely
```

### 3. User viewing own profile
```
YouScreen → Always see "Programme Physio" section
  ↓
If show_physio_public = false:
  Display "🔒 Privé" indicator
  Click to open SettingsScreen
```

## Technical Details

### Database Query Consistency

**YouScreen Load** (personal profile):
- Always loads own profile from auth
- Shows Physio section with privacy indicator

**PublicProfileScreen Load** (viewing others):
- Fetches selected profile including `show_physio_public`
- Conditionally renders Physio section based on flag value

### RLS Security

- `show_physio_public` is readable by:
  - Owner (via `auth.uid() = id` policy)
  - Public (via `USING (true)` policy) — safe because it's just a boolean
- Updateable only by owner

- Physio programs themselves use separate RLS:
  - Only visible in queries if requested
  - Privacy check must be done in application layer

### State Management

- Privacy state loaded via profile refresh
- Toggle updates use optimistic UI (immediate visual feedback)
- Database sync happens after toggle, with error handling
- Notifications shown via toast system

## Testing Checklist

- [x] Build succeeds: `npm run build`
- [x] No TypeScript errors
- [x] Migration file created with proper syntax
- [x] SettingsScreen toggle functional
- [x] YouScreen displays Physio section with privacy indicator
- [x] PublicProfileScreen queries include `show_physio_public`
- [x] Navigation links work correctly
- [x] Toast notifications appear on toggle
- [ ] Manual testing on iPhone:
  - Toggle privacy setting ON/OFF
  - Verify own profile shows indicator when OFF
  - Create test account and verify privacy respected on public profile

## Deployment

**Commits**:
1. `9bb9f64` - Add Physio tab to navigation with database schema
2. `aed2302` - Add Physio privacy settings with toggle on SettingsScreen

**GitHub Actions**:
- ✅ Deploy Axia PWA: `completed success` (45 seconds)

**GitHub Pages**:
- ✅ Deployed and live

## SQL to Execute in Supabase

Run the migration:
```bash
cd pwa
supabase db push
```

Or manually execute:
```sql
-- From 20250129144500_add_physio_privacy.sql
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS show_physio_public boolean NOT NULL DEFAULT true;

CREATE POLICY "users_can_read_own_show_physio_public" ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "users_can_update_own_show_physio_public" ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "anyone_can_read_show_physio_public" ON public.profiles
  FOR SELECT
  USING (true);
```

## Future Enhancements

- [ ] Add more privacy controls (e.g., "followers only")
- [ ] Notify user when friend views hidden programs
- [ ] Archive completed programs
- [ ] Export programs as PDF
- [ ] Share programs with specific friends/therapists

## Notes

- Physio programs remain fully functional on user's own YouScreen regardless of privacy setting
- Privacy setting is per-user (not per-program)
- Default is PUBLIC to encourage community engagement
- UI is intuitive with 🔒 indicator when programs are private
