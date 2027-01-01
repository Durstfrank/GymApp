import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink as RouterNavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Activity, ArrowLeft, ArrowUpRight, Bell, Camera, Check, ChevronDown, ChevronRight, CircleHelp,
  Clock3, Dumbbell, Flame, Folder, FolderPlus, Grid3x3, Heart, ImagePlus, LogOut, MapPin,
  GripVertical, MessageCircle, MessageSquare, MoreHorizontal, Pencil, Plus, Search, Send, Settings, Share2,
  Shield, Sparkles, Timer, Trash2, UserPlus, Users, X, Zap, BarChart3, Play, RefreshCw, Trophy, ExternalLink,
} from 'lucide-react';
import { supabase } from './lib/supabase';
import { useAuthStore } from './lib/authStore';
import { asUuidOrNull } from './lib/ids';
import { estimatedOneRm, formatRelativeDate, getLastExerciseSession, recommendationForSet, referenceForSet, resetWorkoutExercise, resolveWorkoutSet, toggleWorkoutSet, workoutRecommendation } from './lib/strength';
import { elapsedWorkoutSeconds, formatWorkoutTime, latestSessionId, nextSession, renameSession, startWorkoutExercises, withSessionIds, workoutTemplateExercises } from './lib/programSessions';
import { ProgramSessionList } from './components/ProgramSessionList';
import { CurrentTraining } from './components/CurrentTraining';
import { isStoredMedia, MEDIA_URL_REFRESH_MS, resolveMediaUrl, uploadMedia } from './lib/media';
import { cursorFilter, mergeMessagePages } from './lib/pagination';
import { PostSocialProvider, usePostSocial } from './lib/postSocial';
import { MentionInput, SocialText } from './lib/SocialText';
import { activeStoryGroups, workoutStreak } from './lib/social';
import { Icon, SvgSprite } from './components/SvgIcons';
import { MuscleMap } from './components/MuscleMap';
import { exerciseCatalog, muscleGroups, normalizeText, searchBilingualExercise } from './lib/catalog';
import { exerciseSetCount, getExerciseDetails } from './lib/exerciseDetails';
import { programs } from './data/programs';
import { PhysioScreen, PhysioZonesScreen, PhysioSubzonesScreen } from './lib/PhysioScreens';

const blankError = (error) => error?.message || 'Une erreur est survenue.';
const postColumns = 'id,user_id,caption,photo_url,selfie_url,music_title,music_artist,likes_count,comments_count,created_at';
const exerciseFamilies = {
  Push: ['Pectoraux', 'Triceps', 'Épaules'],
  Pull: ['Dos', 'Biceps', 'Épaules'],
  Legs: ['Jambes', 'Fessiers', 'Mollets'],
  Core: ['Abdos'],
  'Étirement / Mobilité': ['Étirement'],
  Cardio: ['Cardio'],
};
const customProgramsStorageKey = (userId) => `axia-custom-programs:${userId}`;
const customProgramCategoriesStorageKey = (userId) => `axia-program-categories:${userId}`;
const programSessionOverridesKey = (userId) => `axia-program-session-overrides:${userId}`;
const activeProgramStorageKey = (userId) => `axia-active-program:${userId}`;
const activeWorkoutStorageKey = (userId) => `axia-active-workout:${userId}`;
const exerciseReferencesStorageKey = (userId) => `axia-exercise-references:${userId}`;
const customProgramTypes = [
  { id: 'force', label: 'Force', category: 'force', sets: 5, reps: '5', rest_seconds: 180 },
  { id: 'endurance', label: 'Endurance', category: 'endurance', sets: 3, reps: '15-20', rest_seconds: 45 },
  { id: 'hypertrophie', label: 'Hypertrophie', category: 'hypertrophie', sets: 3, reps: '8-12', rest_seconds: 90 },
  { id: 'full-body', label: 'Full Body', category: 'populaire', sets: 3, reps: '8-12', rest_seconds: 90 },
  { id: 'cardio-musculation', label: 'Cardio / Musculation', category: 'endurance', sets: 3, reps: '15-20', rest_seconds: 45 },
  { id: 'pliometrie', label: 'Pliométrie', category: 'pliometrie', sets: 3, reps: '8-10', rest_seconds: 90 },
  { id: 'populaire', label: 'Autre / Populaire', category: 'populaire', sets: 3, reps: '10', rest_seconds: 60 },
];
const popularExerciseNames = [
  'Développé couché barre', 'Squat barre', 'Soulevé de terre', 'Tractions pronation',
  'Développé militaire', 'Rowing barre', 'Presse à cuisses', 'Pompes',
  'Développé incliné haltères', 'Hip thrust', 'Élévations latérales',
  'Curl barre EZ', 'Planche', 'Soulevé de terre roumain', 'Course sur tapis',
  'Rameur', 'Burpees', 'Corde à sauter', 'Crunch à la poulie',
];
const recommendedExerciseNames = {
  force: ['Squat barre', 'Développé couché barre', 'Soulevé de terre', 'Développé militaire', 'Rowing barre', 'Tractions pronation'],
  endurance: ['Pompes', 'Tractions pronation', 'Planche', 'Planche latérale', 'Burpees', 'Corde à sauter', 'Course sur tapis', 'Vélo stationnaire', 'Rameur', 'Crunch au sol', 'Relevés de jambes suspendu'],
  hypertrophie: ['Développé couché barre', 'Squat barre', 'Soulevé de terre roumain', 'Presse à cuisses', 'Élévations latérales', 'Écarté à la poulie', 'Curl barre EZ', 'Curl haltères alterné', 'Extension triceps à la poulie', 'Leg extension', 'Leg curl assis', 'Hip thrust'],
  pliometrie: ['Burpees', 'Corde à sauter', 'Pompes', 'Fentes marchées', 'Fentes bulgares', 'Step-up', 'Squat barre'],
};
const recommendedExercisesByMuscleGroup = {
  Pectoraux: ['Développé couché barre', 'Développé incliné haltères', 'Pompes', 'Écarté à la poulie'],
  Dos: ['Soulevé de terre', 'Tractions pronation', 'Rowing barre', 'Tirage vertical poitrine'],
  Épaules: ['Développé militaire', 'Élévations latérales', 'Face pull', 'Oiseau avec haltères'],
  Biceps: ['Curl barre EZ', 'Curl haltères alterné', 'Curl marteau'],
  Triceps: ['Extension triceps à la poulie', 'Extension corde au-dessus de la tête', 'Dips triceps'],
  Jambes: ['Squat barre', 'Presse à cuisses', 'Soulevé de terre roumain', 'Fentes marchées'],
  Fessiers: ['Hip thrust', 'Pont fessier', 'Abduction de hanche'],
  Abdos: ['Planche', 'Crunch à la poulie', 'Relevés de jambes suspendu'],
  Mollets: ['Extensions mollets debout', 'Extensions mollets assis'],
  Cardio: ['Course sur tapis', 'Vélo stationnaire', 'Rameur', 'Corde à sauter'],
  Étirement: ['Étirement des ischio-jambiers debout', 'Étirement des quadriceps debout', 'Étirement des fléchisseurs de hanche', 'Étirement des pectoraux au cadre de porte'],
};
const normalizeExerciseName = (name = '') => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const programPopularity = (exercise) => {
  const name = normalizeExerciseName(exercise.name);
  const index = popularExerciseNames.findIndex((popular) => name === normalizeExerciseName(popular));
  return index < 0 ? popularExerciseNames.length + 1 : index;
};
const isRecommendedProgramExercise = (exercise, type, selectedGroups = []) => {
  if (selectedGroups.length) {
    const recommendations = recommendedExercisesByMuscleGroup[exercise.muscle_group] || [];
    return selectedGroups.includes(exercise.muscle_group)
      && recommendations.some((name) => normalizeExerciseName(name) === normalizeExerciseName(exercise.name));
  }
  const name = normalizeExerciseName(exercise.name);
  const recommendations = recommendedExerciseNames[type.category]
    || (type.category === 'populaire' ? popularExerciseNames.slice(0, 12) : []);
  return recommendations.some((recommended) => name === normalizeExerciseName(recommended));
};
const isValidCustomProgram = (program) => Boolean(
  program && program.is_custom === true && typeof program.id === 'string' && typeof program.name === 'string'
  && Array.isArray(program.sessions)
  && program.sessions.every((session) => Array.isArray(session.exercises)
    && session.exercises.every((exercise) => typeof exercise.name === 'string' && exercise.name.length > 0)),
);
function readCustomPrograms(userId) {
  try {
    const stored = localStorage.getItem(customProgramsStorageKey(userId));
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error('La liste des programmes enregistrés est invalide.');
    const valid = parsed.filter(isValidCustomProgram);
    if (valid.length !== parsed.length) console.warn('Des programmes locaux invalides ont été ignorés.');
    return valid.map(withSessionIds);
  } catch (error) {
    console.error('Impossible de charger les programmes personnalisés.', error);
    return [];
  }
}
function readProgramSessionOverrides(userId) {
  try {
    const stored = JSON.parse(localStorage.getItem(programSessionOverridesKey(userId)) || '{}');
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) throw new Error('Données de séances invalides.');
    for (const value of Object.values(stored)) {
      if (!value || !Array.isArray(value.sessions) || value.sessions.some((session) => !session || typeof session.id !== 'string'
        || typeof session.name !== 'string' || !Array.isArray(session.exercises))) throw new Error('Données de séances invalides.');
    }
    return stored;
  } catch (error) {
    console.error('Impossible de charger les séances personnalisées.', error);
    throw error;
  }
}
function readActiveWorkout(userId) {
  const value = localStorage.getItem(activeWorkoutStorageKey(userId));
  if (!value) return null;
  const workout = JSON.parse(value);
  if (!workout || !workout.draftId || !Number.isFinite(workout.startedAt) || !Array.isArray(workout.exercises)) {
    throw new Error('La séance en cours ne peut pas être chargée. Les données existantes ont été conservées.');
  }
  return workout;
}
function saveActiveWorkout(userId, workout) {
  localStorage.setItem(activeWorkoutStorageKey(userId), JSON.stringify(workout));
  saveWorkoutTemplate(userId, workout);
}
function saveWorkoutTemplate(userId, workout) {
  if (!workout.programId || !workout.sessionId) return;
  const exercises = workoutTemplateExercises(workout.exercises);
  if (workout.isCustomProgram) {
    const stored = JSON.parse(localStorage.getItem(customProgramsStorageKey(userId)) || '[]');
    if (!Array.isArray(stored)) throw new Error('Les programmes enregistrés sont invalides.');
    const program = stored.find((item) => item.id === workout.programId);
    if (!program || !Array.isArray(program.sessions)) throw new Error('Le programme de cette séance est introuvable.');
    let found = false;
    const sessions = withSessionIds(program).sessions.map((session) => {
      if (session.id !== workout.sessionId) return session;
      found = true;
      return { ...session, exercises };
    });
    if (!found) throw new Error('Le modèle de cette séance est introuvable.');
    localStorage.setItem(customProgramsStorageKey(userId), JSON.stringify(stored.map((item) => item.id === program.id ? { ...item, sessions } : item)));
  } else {
    const overrides = readProgramSessionOverrides(userId);
    const original = programs.find((program) => program.id === workout.programId);
    const sessions = overrides[workout.programId]?.sessions || (original && withSessionIds(original).sessions);
    if (!sessions?.some((session) => session.id === workout.sessionId)) throw new Error('Le modèle de cette séance est introuvable.');
    overrides[workout.programId] = { ...overrides[workout.programId], sessions: sessions.map((session) => session.id === workout.sessionId ? { ...session, exercises } : session) };
    localStorage.setItem(programSessionOverridesKey(userId), JSON.stringify(overrides));
  }
}
function readCustomProgramCategories(userId) {
  try {
    const stored = localStorage.getItem(customProgramCategoriesStorageKey(userId));
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error('La liste des dossiers enregistrés est invalide.');
    return parsed.filter((category) => (
      category && typeof category.id === 'string' && typeof category.name === 'string' && category.name.trim()
    ));
  } catch (error) {
    console.error('Impossible de charger les dossiers de programmes.', error);
    return [];
  }
}
const timeAgo = (value) => {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (mins < 1) return 'à l’instant';
  if (mins < 60) return `il y a ${mins} min`;
  if (mins < 1440) return `il y a ${Math.floor(mins / 60)} h`;
  return `il y a ${Math.floor(mins / 1440)} j`;
};
const initials = (value) => (value?.trim() || 'Athlète').slice(0, 1).toUpperCase();

function useMediaUrl(src, variant = '') {
  const [media, setMedia] = useState({ src: null, variant: '', url: '', error: '' });
  useEffect(() => {
    let active = true;
    let refreshTimer;
    const resolve = async () => {
      try {
        const url = await resolveMediaUrl(src, variant).catch((error) => {
          if (!variant) throw error;
          return resolveMediaUrl(src);
        });
        if (!active) return;
        setMedia({ src, variant, url, error: '' });
        if (isStoredMedia(src)) refreshTimer = setTimeout(resolve, MEDIA_URL_REFRESH_MS);
      } catch (error) {
        if (active) setMedia({ src, variant, url: '', error: blankError(error) });
      }
    };
    resolve();
    return () => {
      active = false;
      clearTimeout(refreshTimer);
    };
  }, [src, variant]);
  return media.src === src && media.variant === variant ? media : { url: '', error: '' };
}

function useNearViewport(src) {
  const element = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!src || visible || !element.current) return undefined;
    if (typeof IntersectionObserver === 'undefined') { setVisible(true); return undefined; }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: '300px' });
    observer.observe(element.current);
    return () => observer.disconnect();
  }, [src, visible]);
  return { element, visible };
}

function MediaImage({ src, alt = '', ...props }) {
  const [originalSrc, setOriginalSrc] = useState('');
  const { element, visible } = useNearViewport(src);
  const className = props.className?.toLowerCase() || '';
  const variant = className.includes('selfie') || src?.includes('/selfies/') || src?.startsWith('selfies/') ? 'selfies'
    : className.includes('story') || src?.startsWith('stories/') ? 'stories'
      : className.includes('message') || src?.startsWith('messages/') ? 'messages' : 'posts';
  const { url, error } = useMediaUrl(visible ? src : null, originalSrc === src ? '' : variant);
  const [loadedUrl, setLoadedUrl] = useState('');
  const [failedUrl, setFailedUrl] = useState('');
  if (!src) return null;
  if (error || (url && failedUrl === url)) {
    if (props.className?.toLowerCase().includes('selfie')) return null;
    return <span className={`media-error ${props.className || ''}`} role="img" aria-label={`${alt || 'Média'} indisponible`}>Média indisponible</span>;
  }
  if (!url) return <span ref={element} className={`media-pending ${props.className || ''}`} aria-hidden="true" />;
  return <img {...props} className={`${props.className || ''} ${loadedUrl === url ? 'media-loaded' : 'media-loading'}`} src={url} alt={alt} loading="lazy" decoding="async" onLoad={() => setLoadedUrl(url)} onError={() => url.includes('/render/image/sign/') ? setOriginalSrc(src) : setFailedUrl(url)} />;
}

function MediaVideo({ src, ...props }) {
  const { url, error } = useMediaUrl(src);
  if (error) return <span className={`media-error ${props.className || ''}`} role="img" aria-label={`Vidéo : ${error}`}>Vidéo indisponible</span>;
  if (!url) return <span className={`media-pending ${props.className || ''}`} aria-hidden="true" />;
  return <video {...props} src={url} />;
}

function Avatar({ src, name, size = 42 }) {
  const [originalSrc, setOriginalSrc] = useState('');
  const { element, visible } = useNearViewport(src);
  const { url, error } = useMediaUrl(visible ? src : null, originalSrc === src ? '' : 'avatars');
  const [failedUrl, setFailedUrl] = useState('');
  return url && failedUrl !== url
    ? <img className="avatar" style={{ width: size, height: size }} src={url} alt="" loading="lazy" decoding="async" onError={() => url.includes('/render/image/sign/') ? setOriginalSrc(src) : setFailedUrl(url)} />
    : <span ref={element} className="avatar avatar-fallback" style={{ width: size, height: size }} title={error || undefined}>{initials(name)}</span>;
}

function CompressionNotice() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const update = (event) => setCount((current) => Math.max(0, current + event.detail));
    window.addEventListener('axia:compression', update);
    return () => window.removeEventListener('axia:compression', update);
  }, []);
  return count > 0 ? <div className="compression-notice" role="status">Compression...</div> : null;
}

function PhysioZonesScreenWrapper() {
  const { zoneId } = useParams();
  return <PhysioZonesScreen zoneId={zoneId} />;
}

function PhysioSubzonesScreenWrapper() {
  const { subzoneId } = useParams();
  return <PhysioSubzonesScreen subzoneId={subzoneId} />;
}

function SplashScreen() {
  useEffect(() => {
    const timer = setTimeout(() => document.documentElement.classList.add('app-ready'), 1500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="splash" aria-label="Axia">
      <img src={`${import.meta.env.BASE_URL}axia-logo.svg`} alt="" />
      <strong>AXIA</strong>
    </div>
  );
}

function App() {
  const initialize = useAuthStore((state) => state.initialize);
  const ready = useAuthStore((state) => state.ready);
  const session = useAuthStore((state) => state.session);
  const profile = useAuthStore((state) => state.profile);
  const [splash, setSplash] = useState(true);

  useEffect(() => { initialize(); }, [initialize]);
  useEffect(() => {
    if (!session?.user?.id) { clearStoryCache(); feedCache.clear(); feedPending.clear(); }
  }, [session?.user?.id]);
  useEffect(() => {
    const timer = setTimeout(() => setSplash(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (splash || !ready) return <SplashScreen />;
  if (!session) return (
    <Routes>
      <Route path="/reset-password" element={<ResetPasswordScreen />} />
      <Route path="/forgot-password" element={<ForgotPasswordScreen />} />
      <Route path="*" element={<LoginScreen />} />
    </Routes>
  );
  if (!profile) return <SplashScreen />;
  return (
    <><SvgSprite /><PostSocialProvider key={profile.id} userId={profile.id}><div className="app-shell">
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<FeedScreen />} />
          <Route path="train" element={<TrainScreen />} />
          <Route path="workout" element={<WorkoutSessionScreen />} />
          <Route path="exercise" element={<ExerciseDetailScreen />} />
          <Route path="me" element={<YouScreen />} />
          <Route path="u/:id" element={<PublicProfileScreen />} />
          <Route path="follows/:userId/:type" element={<FollowListScreen />} />
          <Route path="member/:username" element={<MentionProfileScreen />} />
          <Route path="tag/:tag" element={<TagScreen />} />
          <Route path="post/:postId" element={<PostScreen />} />
          <Route path="comments/:postId" element={<CommentsScreen />} />
          <Route path="create-post" element={<CreatePostScreen />} />
          <Route path="create-story" element={<CreateStoryScreen />} />
          <Route path="story/:userId" element={<StoryViewerScreen />} />
          <Route path="leaderboard" element={<LeaderboardScreen />} />
          <Route path="notifications" element={<NotificationsScreen />} />
          <Route path="settings" element={<SettingsScreen />} />
          <Route path="integrations" element={<IntegrationsScreen />} />
          <Route path="challenges" element={<ChallengesScreen />} />
          <Route path="contacts" element={<ContactsScreen />} />
          <Route path="inbox" element={<ConversationsScreen />} />
          <Route path="group/:conversationId" element={<GroupConversationScreen />} />
          <Route path="inbox/:userId" element={<ConversationThreadScreen />} />
          <Route path="physio" element={<PhysioScreen />} />
          <Route path="physio/zones/:zoneId" element={<PhysioZonesScreenWrapper />} />
          <Route path="physio/subzones/:subzoneId" element={<PhysioSubzonesScreenWrapper />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </div></PostSocialProvider></>
  );
}

function LoginScreen() {
  const navigate = useNavigate();
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [invite, setInvite] = useState('');
  const [oneRms, setOneRms] = useState({ bench_1rm: '', deadlift_1rm: '', squat_1rm: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (signup) {
        const code = invite.trim().toUpperCase();
        const { data: valid, error: inviteError } = await supabase.rpc('check_invite_code', { p_code: code });
        if (inviteError) throw inviteError;
        if (!valid) throw new Error('Ce code d’invitation est invalide ou déjà utilisé.');
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
            data: {
              invite_code: code,
              display_name: displayName.trim(),
              username: username.trim().toLowerCase(),
              bench_1rm: Number(oneRms.bench_1rm) || 0,
              deadlift_1rm: Number(oneRms.deadlift_1rm) || 0,
              squat_1rm: Number(oneRms.squat_1rm) || 0,
            },
          },
        });
        if (signUpError) throw signUpError;
        if (!data.session) setNotice('Compte créé. Confirmez votre adresse avec le lien reçu par e-mail, puis connectez-vous.');
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });
        if (signInError) throw signInError;
      }
    } catch (submitError) {
      setError(blankError(submitError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="brand-lockup"><img src={`${import.meta.env.BASE_URL}axia-logo.svg`} alt="" /><span>AXIA</span></div>
        <p className="eyebrow">ENTRAÎNEZ-VOUS ENSEMBLE</p>
        <h1>{signup ? 'Rejoindre Axia' : 'Bienvenue'}</h1>
        <p className="muted">{signup ? 'L’accès se fait uniquement avec un code d’invitation.' : 'Connectez-vous avec votre adresse e-mail.'}</p>
        <form onSubmit={submit} className="stack">
          {signup && <>
            <label>Nom affiché<input required value={displayName} onChange={(event) => setDisplayName(event.target.value)} autoComplete="name" /></label>
            <label>Nom d’utilisateur<input required value={username} onChange={(event) => setUsername(event.target.value)} autoCapitalize="none" /></label>
            <label>Code d’invitation<input required value={invite} onChange={(event) => setInvite(event.target.value.toUpperCase())} placeholder="AXIA-XXXX-XXXX" autoCapitalize="characters" /></label>
            <div className="one-rm-grid">
              {[
                ['bench_1rm', 'Bench (lbs)'],
                ['deadlift_1rm', 'Deadlift (lbs)'],
                ['squat_1rm', 'Squat (lbs)'],
              ].map(([field, label]) => (
                <label key={field}>{label}<input type="number" min="0" step="2.5" value={oneRms[field]} onChange={(event) => setOneRms((current) => ({ ...current, [field]: event.target.value }))} placeholder="0" /></label>
              ))}
            </div>
          </>}
          <label>Adresse e-mail<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <div>
            <label>Mot de passe<input required type="password" minLength={8} autoComplete={signup ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            {!signup && <button type="button" className="link-button" style={{ fontSize: '0.9em', textAlign: 'right', width: '100%', marginTop: '0.5rem', color: '#1e6fff' }} onClick={() => navigate('/forgot-password')}>Mot de passe oublié ?</button>}
          </div>
          {error && <p className="error">{error}</p>}
          {notice && <p className="success">{notice}</p>}
          <button className="button primary wide" disabled={busy}>{busy ? 'Un instant…' : signup ? 'Créer mon compte' : 'Se connecter'}</button>
        </form>
        <button className="link-button" onClick={() => { setSignup(!signup); setError(''); setNotice(''); }}>
          {signup ? 'Déjà membre ? Se connecter' : 'Vous avez un code ? Créer un compte'}
        </button>
      </div>
    </main>
  );
}

function PwaInstallBanner({ prompt, onDismiss, onInstalled }) {
  const [installing, setInstalling] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    const checkIos = () => {
      const userAgent = window.navigator.userAgent.toLowerCase();
      return /iphone|ipad|ipod/.test(userAgent) && /safari/.test(userAgent);
    };
    setIsIos(checkIos());
  }, []);

  const handleInstall = async () => {
    if (!prompt) return;
    setInstalling(true);
    try {
      prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === 'accepted') {
        localStorage.setItem('axia_pwa_installed', 'true');
        onInstalled?.();
      } else {
        onDismiss?.();
      }
    } catch (err) {
      console.error('Installation error:', err);
      onDismiss?.();
    } finally {
      setInstalling(false);
    }
  };

  if (isIos) {
    return (
      <div style={{
        backgroundColor: '#1e3350',
        borderBottom: '1px solid #1e6fff',
        padding: '1rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '0.95em',
        gap: '1rem',
      }}>
        <div>
          <strong>Installer Axia</strong>
          <p style={{ fontSize: '0.85em', color: '#aaa', margin: '0.25rem 0 0 0' }}>
            Appuyez sur Partager → Sur l'écran d'accueil
          </p>
        </div>
        <button
          onClick={onDismiss}
          style={{
            background: 'none',
            border: 'none',
            color: '#1e6fff',
            cursor: 'pointer',
            fontSize: '1.2em',
            padding: '0 0.5rem',
          }}
        >
          ✕
        </button>
      </div>
    );
  }

  return (
    <div style={{
      backgroundColor: '#1e3350',
      borderBottom: '1px solid #1e6fff',
      padding: '1rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '1rem',
    }}>
      <div>
        <strong>Installer Axia sur votre téléphone</strong>
        <p style={{ fontSize: '0.9em', color: '#aaa', margin: '0.25rem 0 0 0' }}>
          Accédez à l'app comme une vraie application
        </p>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          onClick={handleInstall}
          disabled={installing}
          style={{
            backgroundColor: '#1e6fff',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            padding: '0.6rem 1rem',
            cursor: 'pointer',
            fontSize: '0.9em',
            fontWeight: 500,
          }}
        >
          {installing ? 'Installation…' : 'Installer'}
        </button>
        <button
          onClick={onDismiss}
          style={{
            background: 'none',
            border: 'none',
            color: '#1e6fff',
            cursor: 'pointer',
            fontSize: '1.2em',
            padding: '0 0.5rem',
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}

function Layout() {
  const profile = useAuthStore((state) => state.profile);
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [appInstalled, setAppInstalled] = useState(false);
  const pullStartY = useRef(0);
  const pullStartX = useRef(0);
  const pullTracking = useRef(false);
  const pullDistanceRef = useRef(0);
  const lastPresence = useRef(null);
  const [pullDistance, setPullDistance] = useState(0);
  const [pullRefreshing, setPullRefreshing] = useState(false);
  const [pullError, setPullError] = useState('');
  const pullThreshold = 88;
  const isPullableRoute = location.pathname === '/'
    || location.pathname === '/train'
    || location.pathname === '/inbox'
    || location.pathname === '/me'
    || location.pathname.startsWith('/u/');
  const handleTouchStart = (event) => {
    if (!isPullableRoute || pullRefreshing || window.scrollY > 1 || event.touches.length !== 1) return;
    pullStartY.current = event.touches[0].clientY;
    pullStartX.current = event.touches[0].clientX;
    pullDistanceRef.current = 0;
    pullTracking.current = true;
  };
  const handleTouchMove = (event) => {
    if (!pullTracking.current || pullRefreshing) return;
    const distance = event.touches[0].clientY - pullStartY.current;
    if (Math.abs(event.touches[0].clientX - pullStartX.current) > Math.max(12, Math.abs(distance))) {
      pullTracking.current = false;
      pullDistanceRef.current = 0;
      setPullDistance(0);
      return;
    }
    if (distance <= 0) {
      pullDistanceRef.current = 0;
      setPullDistance(0);
      return;
    }
    pullDistanceRef.current = Math.min(112, distance);
    setPullDistance(pullDistanceRef.current);
  };
  const handleTouchEnd = async () => {
    if (!pullTracking.current) return;
    pullTracking.current = false;
    if (pullDistanceRef.current >= pullThreshold && isPullableRoute) {
      setPullRefreshing(true);
      setPullDistance(pullThreshold);
      setPullError('');
      const tasks = [];
      window.dispatchEvent(new CustomEvent('axia:pull-refresh', { detail: { tasks } }));
      try {
        const results = await Promise.allSettled(tasks);
        const failed = results.find((result) => result.status === 'rejected');
        if (failed) throw failed.reason;
      } catch (error) {
        setPullError(`Actualisation impossible : ${blankError(error)}`);
      } finally {
        setPullRefreshing(false);
        setPullDistance(0);
      }
    } else {
      setPullDistance(0);
    }
  };
  const handleTouchCancel = () => {
    pullTracking.current = false;
    pullDistanceRef.current = 0;
    setPullDistance(0);
  };
  useEffect(() => {
    if (!profile?.id) return undefined;
    let active = true;
    const loadUnread = () => supabase.from('notifications').select('id', { count: 'exact', head: true })
      .eq('user_id', profile.id).eq('read', false)
      .then(({ count, error }) => { if (active && !error) setUnread(count || 0); });
    loadUnread();
    const channel = supabase.channel(`notifications-unread:${profile.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${profile.id}` }, loadUnread).subscribe();
    const timer = window.setInterval(() => { if (!document.hidden) loadUnread(); }, 120000);
    window.addEventListener('axia:notifications-read', loadUnread);
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('axia:notifications-read', loadUnread); supabase.removeChannel(channel); };
  }, [profile?.id]);
  useEffect(() => {
    if (!profile?.id) return undefined;
    let active = true;
    const loadUnread = async () => {
      const { count, error } = await supabase.from('messages').select('id', { count: 'exact', head: true })
        .eq('recipient_id', profile.id).is('read_at', null);
      if (error) {
        if (active) setPullError(`Messages non lus : ${blankError(error)}`);
      } else if (active) setUnreadMessages(count || 0);
    };
    loadUnread();
    const channel = supabase.channel(`messages-unread:${profile.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `recipient_id=eq.${profile.id}` }, loadUnread).subscribe();
    const timer = window.setInterval(() => { if (!document.hidden) loadUnread(); }, 120000);
    window.addEventListener('axia:messages-read', loadUnread);
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('axia:messages-read', loadUnread); supabase.removeChannel(channel); };
  }, [profile?.id]);
  const isWorkoutRoute = location.pathname === '/workout';
  
  useEffect(() => {
    const isAlreadyInstalled = () => {
      if (window.matchMedia('(display-mode: standalone)').matches) return true;
      if (window.navigator.standalone === true) return true;
      if (localStorage.getItem('axia_pwa_installed') === 'true') return true;
      return false;
    };

    const checkBannerDismissed = () => localStorage.getItem('axia_install_banner_dismissed') === 'true';

    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      if (!isAlreadyInstalled() && !checkBannerDismissed()) {
        setInstallPrompt(event);
        setShowInstallBanner(true);
      }
    };

    const handleAppInstalled = () => {
      localStorage.setItem('axia_pwa_installed', 'true');
      setAppInstalled(true);
      setShowInstallBanner(false);
      setInstallPrompt(null);
    };

    if (isAlreadyInstalled()) {
      setAppInstalled(true);
      setShowInstallBanner(false);
    } else if (!checkBannerDismissed()) {
      setShowInstallBanner(true);
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (!profile?.id) return undefined;
    const updatePresence = async () => {
      const status = document.hidden ? 'offline' : isWorkoutRoute ? 'workout' : 'online';
      const previous = lastPresence.current;
      if (previous?.userId === profile.id && previous.status === status && Date.now() - previous.at < 5000) return;
      const sent = { userId: profile.id, status, at: Date.now() };
      lastPresence.current = sent;
      const { error } = await supabase.from('user_presence').upsert({
        user_id: profile.id,
        status,
        last_seen: new Date().toISOString(),
      });
      if (error) {
        if (lastPresence.current === sent) lastPresence.current = null;
        setPullError(`Statut de présence : ${blankError(error)}`);
      }
    };
    updatePresence();
    const timer = window.setInterval(() => { if (!document.hidden) updatePresence(); }, 60000);
    document.addEventListener('visibilitychange', updatePresence);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', updatePresence); };
  }, [profile?.id, isWorkoutRoute]);

  return (
    <>
      {showInstallBanner && !appInstalled && <PwaInstallBanner prompt={installPrompt} onDismiss={() => { localStorage.setItem('axia_install_banner_dismissed', 'true'); setShowInstallBanner(false); }} onInstalled={() => { setAppInstalled(true); setShowInstallBanner(false); }} />}
      <header className="topbar">
        <div className="topbar-actions topbar-left">
          <button className="icon-button" aria-label="Rechercher" onClick={() => {
            if (location.pathname === '/') window.dispatchEvent(new Event('axia:focus-search'));
            else navigate('/?focus=search');
          }}><Search size={20} /></button>
          <Link className="icon-button" to="/create-post" aria-label="Créer une publication"><Plus size={21} /></Link>
        </div>
        <Link to="/" className="brand-lockup"><img src={`${import.meta.env.BASE_URL}axia-mark.svg`} alt="" /><span>Axia</span></Link>
        <div className="topbar-actions topbar-right">
          <Link className="icon-button" to="/inbox" aria-label="Messages"><MessageSquare size={20} /></Link>
          <Link className="icon-button" to="/notifications" aria-label="Notifications"><Bell size={20} />{unread > 0 && <i className="notification-dot" />}</Link>
        </div>
      </header>
      {isPullableRoute && <div className={`pull-refresh-indicator ${pullDistance > 0 || pullRefreshing ? 'visible' : ''} ${pullDistance >= pullThreshold ? 'ready' : ''}`} style={{ transform: `translate(-50%, ${pullRefreshing ? 76 : Math.max(0, pullDistance - 36)}px)` }} aria-live="polite">
        {pullRefreshing ? <RefreshCw className="pull-spinner" size={21} /> : <RefreshCw style={{ transform: `rotate(${pullDistance * 3}deg)` }} size={21} />}
      </div>}
      <CompressionNotice />
      <main className="content" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} onTouchCancel={handleTouchCancel}><ErrorMessage>{pullError}</ErrorMessage><RoutesOutlet /></main>
      <nav className="bottom-nav">
        <NavLink to="/" icon={<Activity />} label="Accueil" />
        <NavLink to="/train" icon={<Dumbbell />} label="Train" />
        <NavLink to="/physio" icon={<Heart />} label="Physio" />
        <NavLink to="/inbox" icon={<span className="nav-message-icon"><MessageCircle />{unreadMessages > 0 && <span className="message-count">{unreadMessages > 9 ? '9+' : unreadMessages}</span>}</span>} label="Messages" />
        <NavLink to="/me" icon={<Avatar src={profile?.avatar_url} name={profile?.display_name || profile?.username} size={29} />} label="Vous" />
      </nav>
    </>
  );
}

function RoutesOutlet() {
  return <Outlet />;
}

function NavLink({ to, icon, label }) {
  return <RouterNavLink to={to} end={to === '/'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>{icon}<span>{label}</span></RouterNavLink>;
}

function PageTitle({ children, detail, action }) {
  return <div className="page-title"><div><h1>{children}</h1>{detail && <p className="muted">{detail}</p>}</div>{action}</div>;
}

function Card({ children, className = '', ...props }) {
  return <section {...props} className={`card ${className}`}>{children}</section>;
}

function ErrorMessage({ children }) {
  return children ? <p className="error" role="alert">{children}</p> : null;
}

function Empty({ children }) {
  return <div className="empty"><CircleHelp size={25} /><p>{children}</p></div>;
}

function LoadingSkeleton() {
  return <div className="skeleton-list" role="status" aria-label="Chargement"><div className="skeleton skeleton-heading" /><div className="skeleton skeleton-card" /><div className="skeleton skeleton-card" /></div>;
}

function SortableExercises({ items, onChange, children }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const ids = items.map((item) => item.name);
  return <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={({ active, over }) => {
    if (over && active.id !== over.id) onChange((current) => arrayMove(current, ids.indexOf(active.id), ids.indexOf(over.id)));
  }}><SortableContext items={ids} strategy={verticalListSortingStrategy}>{items.map((item, index) => (
    <SortableExercise key={item.name} id={item.name}>{children(item, index)}</SortableExercise>
  ))}</SortableContext></DndContext>;
}

function SortableExercise({ id, children }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition } = useSortable({ id });
  return <div ref={setNodeRef} className="sortable-exercise" style={{ transform: CSS.Transform.toString(transform), transition }}>
    <button type="button" ref={setActivatorNodeRef} className="drag-handle" aria-label={`Déplacer ${id}`} {...attributes} {...listeners}><GripVertical size={19} /></button>
    <div className="sortable-content">{children}</div>
  </div>;
}

let storyCache = { owner: null, groups: null, loadedAt: 0, pending: null };
function clearStoryCache() {
  storyCache = { owner: null, groups: null, loadedAt: 0, pending: null };
}

function StoryBar() {
  const navigate = useNavigate();
  const profile = useAuthStore((state) => state.profile);
  const [stories, setStories] = useState(() => storyCache.owner === profile?.id && storyCache.groups
    ? activeStoryGroups(storyCache.groups) : []);
  const [error, setError] = useState('');
  const loadStories = useCallback(async (force = false) => {
    const owner = profile?.id;
    if (!owner) return;
    if (storyCache.owner !== owner) storyCache = { owner, groups: null, loadedAt: 0, pending: null };
    if (!force && storyCache.groups && Date.now() - storyCache.loadedAt < 120000) {
      setStories(activeStoryGroups(storyCache.groups));
      return;
    }
    let request = !force && storyCache.pending;
    if (!request) {
      request = (async () => {
        const { data, error } = await supabase.from('stories').select('user_id,expires_at')
          .gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }).limit(200);
        if (error) throw error;
        const ids = [...new Set((data || []).map((story) => story.user_id))];
        const profiles = ids.length ? await supabase.from('profiles').select('id,display_name,username,avatar_url').in('id', ids) : { data: [] };
        if (profiles.error) throw profiles.error;
        const byId = new Map((profiles.data || []).map((item) => [item.id, item]));
        const grouped = new Map();
        (data || []).forEach((story) => {
          const rows = grouped.get(story.user_id) || [];
          rows.push(story);
          grouped.set(story.user_id, rows);
        });
        return [...grouped].map(([userId, userStories]) => ({ userId, profile: byId.get(userId), stories: userStories })).filter((group) => group.profile);
      })();
      storyCache.pending = request;
    }
    try {
      const groups = await request;
      if (storyCache.owner === owner && storyCache.pending === request) {
        storyCache.groups = groups;
        storyCache.loadedAt = Date.now();
        setStories(activeStoryGroups(groups));
        setError('');
      }
    } finally {
      if (storyCache.owner === owner && storyCache.pending === request) storyCache.pending = null;
    }
  }, [profile?.id]);
  useEffect(() => {
    loadStories().catch((loadError) => setError(blankError(loadError)));
    const refresh = (event) => event.detail.tasks.push(loadStories(true));
    window.addEventListener('axia:pull-refresh', refresh);
    return () => window.removeEventListener('axia:pull-refresh', refresh);
  }, [loadStories]);
  useEffect(() => {
    const expires = stories.flatMap((group) => group.stories.map((story) => Date.parse(story.expires_at))).filter(Number.isFinite);
    if (!expires.length) return undefined;
    const timer = setTimeout(() => setStories((current) => activeStoryGroups(current)), Math.max(0, Math.min(...expires) - Date.now() + 1));
    return () => clearTimeout(timer);
  }, [stories]);

  return (
    <div className="story-bar">
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {(() => {
        const ownStory = stories.find((group) => group.userId === profile?.id);
        return (
          <div className="story-item">
            <button className="story-item-main" onClick={() => navigate(ownStory ? `/story/${profile.id}` : '/create-story')}>
              <span className={`story-ring ${ownStory ? '' : 'empty-ring'}`}><Avatar src={profile?.avatar_url} name={profile?.display_name} size={48} /></span>
              <span>Votre story</span>
            </button>
            <button className="story-add-button" aria-label="Ajouter une story" onClick={() => navigate('/create-story')}><Plus size={15} /></button>
          </div>
        );
      })()}
      {stories.filter((group) => group.userId !== profile?.id).map((group) => (
        <button key={group.userId} className="story-item" onClick={() => navigate(`/story/${group.userId}`)}>
          <span className="story-ring"><Avatar src={group.profile.avatar_url} name={group.profile.display_name} size={48} /></span>
          <span>{group.userId === profile?.id ? 'Votre story' : group.profile.display_name || group.profile.username}</span>
        </button>
      ))}
    </div>
  );
}

const feedCache = new Map();
const feedPending = new Map();

function FeedScreen() {
  const profile = useAuthStore((state) => state.profile);
  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);
  const cachedFeed = feedCache.get(profile.id);
  const [posts, setPosts] = useState(cachedFeed?.posts || []);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(!cachedFeed);
  const [hasLoaded, setHasLoaded] = useState(Boolean(cachedFeed));
  const [loadingMore, setLoadingMore] = useState(false);
  const [cursor, setCursor] = useState(cachedFeed?.cursor || null);
  const [hasMore, setHasMore] = useState(cachedFeed?.hasMore || false);
  useEffect(() => {
    const focusSearch = () => searchRef.current?.focus();
    window.addEventListener('axia:focus-search', focusSearch);
    if (new URLSearchParams(location.search).get('focus') === 'search') {
      focusSearch();
      navigate('/', { replace: true });
    }
    return () => window.removeEventListener('axia:focus-search', focusSearch);
  }, [location.search, navigate]);
  const load = useCallback(async (pageCursor = null) => {
    if (!pageCursor && feedPending.has(profile.id)) return feedPending.get(profile.id);
    const request = (async () => {
      let query = supabase.from('posts')
        .select(postColumns)
        .order('created_at', { ascending: false }).order('id', { ascending: false }).limit(10);
      if (pageCursor) query = query.or(cursorFilter(pageCursor));
      const { data, error: feedError } = await query;
      if (feedError) throw feedError;
      return addPostAuthors(data || []);
    })();
    if (!pageCursor) feedPending.set(profile.id, request);
    try { return await request; }
    finally { if (feedPending.get(profile.id) === request) feedPending.delete(profile.id); }
  }, [profile.id]);
  useEffect(() => {
    if (feedCache.has(profile.id)) return undefined;
    let active = true;
    setLoading(true);
    setError('');
    load().then((items) => {
      if (active) {
        setPosts(items);
        setCursor(items.at(-1) || null);
        setHasMore(items.length === 10);
        setHasLoaded(true);
        setLoading(false);
      }
    }).catch((loadError) => {
      if (active) {
        setError(blankError(loadError));
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, [load, profile.id]);
  useEffect(() => {
    if (!loading && hasLoaded) feedCache.set(profile.id, { posts, cursor, hasMore });
  }, [profile.id, posts, cursor, hasMore, loading, hasLoaded]);
  useEffect(() => {
    const refresh = (event) => {
      setLoading(true);
      setError('');
      event.detail.tasks.push(load().then((items) => {
        setPosts(items);
        setCursor(items.at(-1) || null);
        setHasMore(items.length === 10);
        setHasLoaded(true);
      }).finally(() => setLoading(false)));
    };
    window.addEventListener('axia:pull-refresh', refresh);
    return () => window.removeEventListener('axia:pull-refresh', refresh);
  }, [load]);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      if (query.trim().length < 2) { setResults([]); return; }
      const pattern = `%${query.trim().replace(/[%_,]/g, '')}%`;
      const { data, error: searchError } = await supabase.from('profiles')
        .select('id,display_name,username,avatar_url').or(`display_name.ilike.${pattern},username.ilike.${pattern}`).limit(10);
      if (!active) return;
      if (searchError) setError(blankError(searchError));
      else setResults((data || []).filter((row) => row.id !== profile?.id));
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [query, profile?.id]);

  const deletePost = async (post) => {
    const { data: deletedPost, error: deleteError } = await supabase.from('posts')
      .delete().eq('id', post.id).eq('user_id', profile.id).select('id').maybeSingle();
    if (deleteError) throw deleteError;
    if (deletedPost?.id !== post.id) throw new Error('La publication n’a pas été supprimée. Vérifiez la permission RLS posts_delete_own.');
    setPosts((current) => current.filter((item) => item.id !== post.id));
  };

  const loadMore = async () => {
    setLoadingMore(true);
    setError('');
    try {
      const items = await load(cursor);
      setPosts((current) => [...current, ...items.filter((item) => !current.some((post) => post.id === item.id))]);
      setCursor(items.at(-1) || cursor);
      setHasMore(items.length === 10);
    } catch (loadError) { setError(blankError(loadError)); }
    finally { setLoadingMore(false); }
  };

  return (
    <div className="feed-layout">
      <section className="feed-main">
        <StoryBar />
        <label className="search-field"><Search size={19} /><input ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher des personnes" /></label>
        {results.length > 0 && <Card className="search-results">{results.map((person) => <Link key={person.id} to={`/u/${person.id}`}><Avatar src={person.avatar_url} name={person.display_name} size={34} /><span><b>{person.display_name || person.username}</b><small>@{person.username}</small></span><ChevronRight size={17} /></Link>)}</Card>}
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {loading ? <LoadingSkeleton /> : posts.length ? posts.map((post) => (
          <PostCard key={post.id} post={post} currentUserId={profile.id} onDelete={deletePost} />
        )) : <Empty>Aucune publication pour le moment.</Empty>}
        {!loading && hasMore && <button className="button secondary" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Chargement…' : 'Charger plus'}</button>}
      </section>
      <aside className="feed-side">
        <Card><p className="eyebrow">AXIA CLUB</p><h3>L’effort est meilleur ensemble.</h3><p className="muted">Retrouve tes amis, partage ta progression et garde le rythme.</p><Link className="button secondary wide" to="/leaderboard">Voir le classement</Link></Card>
        <Card><h3>Ta progression</h3><p className="muted">Bench <b>{profile?.bench_1rm || '—'} lbs</b></p><p className="muted">Deadlift <b>{profile?.deadlift_1rm || '—'} lbs</b></p><p className="muted">Squat <b>{profile?.squat_1rm || '—'} lbs</b></p><Link to="/me">Voir mon profil <ArrowUpRight size={15} /></Link></Card>
      </aside>
    </div>
  );
}

function PostCard({ post, showActions = true, currentUserId, onDelete }) {
  const [error, setError] = useState('');
  const [heartAnimation, setHeartAnimation] = useState(0);
  const { entry, react, retry } = usePostSocial(post.id);
  const lastTap = useRef(0);
  const lastDoubleTap = useRef(0);
  const likePhoto = () => {
    if (!showActions || !entry?.loaded || entry.loading || entry.reacting || Date.now() - lastDoubleTap.current < 400) return;
    lastDoubleTap.current = Date.now();
    setHeartAnimation((value) => value + 1);
    if (!entry.reaction) react(post.id, '❤️');
  };
  const share = async () => {
    try {
      const url = `${window.location.origin}${import.meta.env.BASE_URL}post/${post.id}`;
      if (navigator.share) await navigator.share({ title: 'Axia', text: post.caption || 'Ma séance sur Axia', url });
      else await navigator.clipboard.writeText(url);
    } catch (shareError) {
      if (shareError.name !== 'AbortError') setError(blankError(shareError));
    }
  };
  return (
    <Card className="post-card" id={`post-${post.id}`}>
      <header className="post-header">
        <Link to={`/u/${post.user_id}`} className="identity"><Avatar src={post.avatar_url} name={post.display_name || post.username} /><span><b>{post.display_name || post.username || 'Athlète'}</b><small>@{post.username} · {timeAgo(post.created_at)}</small></span></Link>
        <PostOptions post={post} currentUserId={currentUserId} onDelete={onDelete} />
      </header>
      {(post.photo_url || post.selfie_url) && <div className="post-photo-wrap" onDoubleClick={likePhoto} onTouchEnd={() => {
        const now = Date.now();
        if (now - lastTap.current < 300) likePhoto();
        lastTap.current = now;
      }}>
        <MediaImage className="post-photo" src={post.photo_url || post.selfie_url} alt="Publication Axia" />
        {post.photo_url && post.selfie_url && <MediaImage className="post-selfie" src={post.selfie_url} alt="Selfie de séance" />}
        {heartAnimation > 0 && <Heart key={heartAnimation} className="post-like-animation" fill="white" size={76} />}
      </div>}
      {post.caption && <p className="post-caption"><b>{post.username}</b> <SocialText text={post.caption} /></p>}
      {post.music_title && <p className="post-meta">♫ {post.music_title}{post.music_artist ? ` — ${post.music_artist}` : ''}</p>}
      {showActions && <>
        <footer className="post-actions">
          <div>
            <button type="button" aria-label={entry?.reaction ? 'Retirer le j’aime' : 'J’aime'} aria-pressed={Boolean(entry?.reaction)} disabled={!entry?.loaded || entry.loading || entry.reacting} onClick={() => react(post.id, entry.reaction ? null : '❤️')}>
              <Heart size={20} fill={entry?.reaction ? 'currentColor' : 'none'} className={entry?.reaction ? 'liked' : ''} />
              <span>{entry ? Object.values(entry.counts).reduce((sum, count) => sum + count, 0) : post.likes_count || 0}</span>
            </button>
          </div>
          <Link to={`/comments/${post.id}`}><MessageCircle size={20} /><span>{post.comments_count || 0}</span></Link>
          <button onClick={share} aria-label="Partager"><Share2 size={19} /></button>
        </footer>
        {entry?.error && <div className="post-social-error"><ErrorMessage>{entry.error}</ErrorMessage>{!entry.loaded && <button className="link-button" onClick={() => retry(post.id)}>Réessayer</button>}</div>}
        <ErrorMessage>{error}</ErrorMessage>
      </>}
    </Card>
  );
}

function PostOptions({ post, currentUserId, onDelete }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const { entry, toggleSaved, retry } = usePostSocial(post.id);
  const canDelete = post.user_id === currentUserId && Boolean(onDelete);
  const copyLink = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Le navigateur ne permet pas de copier ce lien.');
      await navigator.clipboard.writeText(`${window.location.origin}${import.meta.env.BASE_URL}post/${post.id}`);
      setOpen(false);
      setError('');
      setNotice('Lien copié');
      window.setTimeout(() => setNotice(''), 2500);
    } catch (copyError) {
      setError(blankError(copyError));
    }
  };
  const share = async () => {
    try {
      const url = `${window.location.origin}${import.meta.env.BASE_URL}post/${post.id}`;
      if (navigator.share) {
        await navigator.share({ title: 'Axia', text: post.caption || 'Publication Axia', url });
        setOpen(false);
      } else {
        await copyLink();
      }
    } catch (shareError) {
      if (shareError.name !== 'AbortError') setError(blankError(shareError));
    }
  };
  const deletePost = async () => {
    if (!window.confirm('Supprimer cette publication ?')) return;
    setBusy(true);
    setError('');
    try {
      await onDelete(post);
      setOpen(false);
    } catch (deleteError) {
      setError(blankError(deleteError));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="post-menu-wrap">
      <button type="button" className="icon-button" aria-label="Options de la publication" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <MoreHorizontal size={20} />
      </button>
      {open && <div className="post-menu" role="menu">
        <button type="button" role="menuitem" disabled={!entry?.loaded || entry.loading || entry.saving} onClick={() => toggleSaved(post.id)}>{entry?.saving ? 'Enregistrement…' : entry?.saved ? 'Retirer des enregistrements' : 'Enregistrer'}</button>
        <button type="button" role="menuitem" disabled={busy} onClick={copyLink}>Copier le lien</button>
        <button type="button" role="menuitem" disabled={busy} onClick={share}>Partager</button>
        {canDelete && <button type="button" role="menuitem" className="destructive-action" disabled={busy} onClick={deletePost}><Trash2 size={15} /> Supprimer</button>}
        <ErrorMessage>{error}</ErrorMessage>
        {entry?.error && <ErrorMessage>{entry.error}</ErrorMessage>}
        {entry?.error && !entry.loaded && <button type="button" role="menuitem" onClick={() => retry(post.id)}>Réessayer</button>}
      </div>}
      {notice && <span className="copy-notice" role="status">{notice}</span>}
    </div>
  );
}

function PostScreen() {
  const { postId } = useParams();
  const profile = useAuthStore((state) => state.profile);
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const loadPost = async () => {
      const { data, error: postError } = await supabase.from('posts').select(postColumns).eq('id', postId).maybeSingle();
      if (postError) throw postError;
      if (!data) throw new Error('Publication introuvable.');
      const { data: author, error: authorError } = await supabase.from('profiles').select('display_name,username,avatar_url').eq('id', data.user_id).maybeSingle();
      if (authorError) throw authorError;
      if (active) setPost({ ...data, ...author });
    };
    loadPost().catch((loadError) => { if (active) setError(blankError(loadError)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [postId]);
  return <div className="page-stack"><PageTitle>Publication</PageTitle>{loading ? <Card>Chargement…</Card> : post ? <PostCard post={post} currentUserId={profile.id} /> : <ErrorMessage>{error}</ErrorMessage>}</div>;
}

function MentionProfileScreen() {
  const { username } = useParams();
  const [result, setResult] = useState({ username: null, id: null, error: '' });
  useEffect(() => {
    let active = true;
    const load = async () => {
      let response = await supabase.from('profiles').select('id').eq('username', username).maybeSingle();
      if (!response.error && !response.data && username !== username.toLowerCase()) {
        response = await supabase.from('profiles').select('id').eq('username', username.toLowerCase()).maybeSingle();
      }
      if (response.error) throw response.error;
      if (!response.data) throw new Error('Ce profil est introuvable.');
      if (active) setResult({ username, id: response.data.id, error: '' });
    };
    load().catch((error) => { if (active) setResult({ username, id: null, error: blankError(error) }); });
    return () => { active = false; };
  }, [username]);
  if (result.username !== username) return <LoadingSkeleton />;
  return result.id ? <Navigate to={`/u/${result.id}`} replace /> : <ErrorMessage>{result.error}</ErrorMessage>;
}

async function addPostAuthors(posts) {
  const ids = [...new Set(posts.map((post) => post.user_id))];
  if (!ids.length) return posts;
  const { data, error } = await supabase.from('profiles').select('id,display_name,username,avatar_url').in('id', ids);
  if (error) throw error;
  const authors = new Map((data || []).map((person) => [person.id, person]));
  return posts.map((post) => {
    const author = authors.get(post.user_id);
    return { ...post, display_name: author?.display_name, username: author?.username, avatar_url: author?.avatar_url };
  });
}

const socialPageSize = 40;
async function fetchTagPosts(tag, offset) {
  if (!/^[\p{L}\p{N}_]+$/u.test(tag)) throw new Error('Ce hashtag est invalide.');
  const pattern = `(^|[^[:alnum:]_.@#-])#${tag}([^[:alnum:]_]|$)`;
  const { data, error } = await supabase.from('posts').select(postColumns)
    .filter('caption', 'imatch', pattern).order('created_at', { ascending: false }).order('id', { ascending: false })
    .range(offset, offset + socialPageSize - 1);
  if (error) throw error;
  return addPostAuthors(data || []);
}

function TagScreen() {
  const { tag } = useParams();
  const profile = useAuthStore((state) => state.profile);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setPosts([]); setLoading(true); setError('');
    fetchTagPosts(tag, 0).then((items) => {
      if (active) { setPosts(items); setHasMore(items.length === socialPageSize); }
    }).catch((loadError) => { if (active) setError(blankError(loadError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [tag]);
  const loadMore = async () => {
    setLoading(true); setError('');
    try {
      const items = await fetchTagPosts(tag, posts.length);
      setPosts((current) => [...current, ...items]);
      setHasMore(items.length === socialPageSize);
    } catch (loadError) { setError(blankError(loadError)); }
    finally { setLoading(false); }
  };
  return <div className="page-stack"><PageTitle>#{tag}</PageTitle><ErrorMessage>{error}</ErrorMessage>
    {posts.map((post) => <PostCard key={post.id} post={post} currentUserId={profile.id} />)}
    {loading ? <LoadingSkeleton /> : !posts.length && !error ? <Empty>Aucune publication pour ce hashtag.</Empty> : null}
    {hasMore && !loading && <button className="button secondary" onClick={loadMore}>Voir plus</button>}
  </div>;
}

async function fetchSavedPosts(userId, offset) {
  const { data, error } = await supabase.from('saved_posts').select('post_id').eq('user_id', userId)
    .order('created_at', { ascending: false }).order('post_id', { ascending: false })
    .range(offset, offset + socialPageSize - 1);
  if (error) throw error;
  const ids = (data || []).map((row) => row.post_id);
  if (!ids.length) return { posts: [], hasMore: false };
  const postsResult = await supabase.from('posts').select(postColumns).in('id', ids);
  if (postsResult.error) throw postsResult.error;
  const byId = new Map((await addPostAuthors(postsResult.data || [])).map((post) => [post.id, post]));
  return { posts: ids.map((id) => byId.get(id)).filter(Boolean), hasMore: ids.length === socialPageSize, offset: offset + ids.length };
}

function SavedPosts({ userId }) {
  const [posts, setPosts] = useState([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const result = await fetchSavedPosts(userId, 0);
      setPosts(result.posts); setOffset(result.offset || 0); setHasMore(result.hasMore);
    } catch (loadError) { setError(blankError(loadError)); }
    finally { setLoading(false); }
  }, [userId]);
  useEffect(() => {
    load();
    window.addEventListener('axia:saved-posts-changed', load);
    return () => window.removeEventListener('axia:saved-posts-changed', load);
  }, [load]);
  const loadMore = async () => {
    setLoading(true); setError('');
    try {
      const result = await fetchSavedPosts(userId, offset);
      setPosts((current) => [...current, ...result.posts]); setOffset(result.offset || offset); setHasMore(result.hasMore);
    } catch (loadError) { setError(blankError(loadError)); }
    finally { setLoading(false); }
  };
  return <div className="saved-post-list"><ErrorMessage>{error}</ErrorMessage>
    {posts.map((post) => <PostCard key={post.id} post={post} currentUserId={userId} />)}
    {loading ? <LoadingSkeleton /> : !posts.length && !error ? <p className="muted">Aucune publication enregistrée pour l’instant.</p> : null}
    {hasMore && !loading && <button className="button secondary" onClick={loadMore}>Voir plus</button>}
  </div>;
}

function OneRmSummary() {
  const profile = useAuthStore((state) => state.profile);
  const refreshProfile = useAuthStore((state) => state.refreshProfile);
  const [editingField, setEditingField] = useState(null);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lifts = [
    ['bench_1rm', 'BENCH', 'Bench'],
    ['deadlift_1rm', 'DEADLIFT', 'Deadlift'],
    ['squat_1rm', 'SQUAT', 'Squat'],
  ];
  const openEditor = (field) => {
    setEditingField(field);
    setValue(Number(profile?.[field]) > 0 ? String(profile[field]) : '');
    setError('');
  };
  const save = async (event) => {
    event.preventDefault();
    const amount = value.trim() === '' ? 0 : Number(value);
    if (!Number.isFinite(amount) || amount < 0) {
      setError('Entrez un poids valide en livres.');
      return;
    }
    if (!profile?.id || !editingField) {
      setError('Impossible de trouver le profil connecté.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { error: updateError } = await supabase.from('profiles')
        .update({ [editingField]: amount }).eq('id', profile.id);
      if (updateError) throw updateError;
      await refreshProfile();
      setEditingField(null);
    } catch (saveError) {
      setError(blankError(saveError));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <div className="one-rm-cards">
        {lifts.map(([field, label, name], index) => (
          <Card key={field} className={`one-rm-card rm-${index}`}>
            <span className="stat-icon"><Icon name={index === 0 ? 'bench' : index === 1 ? 'deadlift' : 'squat'} size={22} /></span>
            <span className="eyebrow">{label}</span>
            <strong>{Number(profile?.[field]) > 0 ? `${profile[field]} lbs` : '—'}</strong>
            <button className="one-rm-edit" aria-label={`Modifier le 1RM ${name}`} onClick={() => openEditor(field)}>
              <Plus size={17} />
            </button>
          </Card>
        ))}
      </div>
      {editingField && <div className="modal-backdrop">
        <form className="card one-rm-dialog" role="dialog" aria-modal="true" aria-labelledby="one-rm-dialog-title" onSubmit={save}>
          <h2 id="one-rm-dialog-title">Modifier le 1RM {lifts.find(([field]) => field === editingField)?.[2]}</h2>
          <label>Poids maximal (lbs)<input type="number" min="0" step="2.5" autoFocus value={value} onChange={(event) => setValue(event.target.value)} placeholder="Non renseigné" /></label>
          <p className="muted">Laissez vide ou entrez 0 pour afficher « — ».</p>
          <ErrorMessage>{error}</ErrorMessage>
          <div className="one-rm-dialog-actions">
            <button type="button" className="button secondary" disabled={busy} onClick={() => setEditingField(null)}>Annuler</button>
            <button className="button primary" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
          </div>
        </form>
      </div>}
    </>
  );
}

function createWorkoutExercise(exercise) {
  if (Array.isArray(exercise.sets)) return { ...exercise, sets: exercise.sets.map((set) => ({ ...set, id: set.id || crypto.randomUUID(), recordId: asUuidOrNull(set.recordId) || crypto.randomUUID() })) };
  const setCount = Number(exercise.sets) || 3;
  return {
    ...exercise,
    recommendedReps: Number(exercise.reps) || 8,
    sets: Array.from({ length: setCount }, (_, index) => ({
      id: crypto.randomUUID(),
      recordId: crypto.randomUUID(),
      set_number: index + 1,
      weight: '',
      reps: '',
      rest_seconds: Number(exercise.rest_seconds) || 90,
    })),
  };
}

const exerciseIconName = (exercise = {}) => {
  const name = `${exercise.name || ''} ${exercise.muscle_group || ''}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (/squat|fente|step/.test(name)) return 'squat';
  if (/soulev|deadlift/.test(name)) return 'deadlift';
  if (/developpe|bench|press/.test(name) && !/militaire/.test(name)) return 'bench';
  if (/developpe militaire|elevations|epaules|militaire/.test(name)) return 'arms';
  if (/traction|tirage|row|dos/.test(name)) return 'pullup';
  if (/pompe|dip/.test(name)) return 'pushup';
  if (/etirement|mobilite/.test(name)) return 'stretch';
  if (/planche|crunch|abdos/.test(name)) return 'arms';
  if (/barre|haltere|curl|triceps/.test(name)) return 'barbell';
  return 'dumbbell';
};

const programVisual = (program, index = 0) => {
  const name = `${program.name || ''} ${program.description || ''}`.toLowerCase();
  if (/pull|dos|bras/.test(name)) return { icon: 'pullup', tone: 'pull' };
  if (/push|pector|triceps/.test(name)) return { icon: 'pushup', tone: 'push' };
  if (/squat|leg|jamb|full body/.test(name)) return { icon: 'squat', tone: 'legs' };
  if (/cardio|course|endurance/.test(name)) return { icon: 'pulse', tone: 'cardio' };
  return { icon: ['fullbody', 'barbell', 'dumbbell'][index % 3], tone: ['push', 'pull', 'legs'][index % 3] };
};

function TrainScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const profile = useAuthStore((state) => state.profile);
  const refreshProfile = useAuthStore((state) => state.refreshProfile);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('Tout');
  const [programChip, setProgramChip] = useState('Tous');
  const [preferredMuscle, setPreferredMuscle] = useState('');
  const [exercises, setExercises] = useState(exerciseCatalog);
  const [selectedProgramId, setSelectedProgramId] = useState(location.state?.selectedProgramId || null);
  const [activeProgramId, setActiveProgramId] = useState(() => localStorage.getItem(activeProgramStorageKey(profile.id)) || profile.active_program_id || null);
  const [activeWorkout] = useState(() => {
    try { return readActiveWorkout(profile.id); } catch { return null; }
  });
  const [clock, setClock] = useState(Date.now);
  const [lastWorkout, setLastWorkout] = useState(null);
  const [customPrograms, setCustomPrograms] = useState(() => readCustomPrograms(profile.id));
  const [sessionOverrides, setSessionOverrides] = useState(() => {
    try { return readProgramSessionOverrides(profile.id); } catch { return null; }
  });
  const [sessionNotice, setSessionNotice] = useState('');
  const [categories, setCategories] = useState(() => readCustomProgramCategories(profile.id));
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [showProgramActions, setShowProgramActions] = useState(false);
  const [showProgramBuilder, setShowProgramBuilder] = useState(null);
  const [categoryDialog, setCategoryDialog] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!activeWorkout) return undefined;
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [activeWorkout]);
  useEffect(() => {
    if (!sessionNotice) return undefined;
    const timer = setTimeout(() => setSessionNotice(''), 3500);
    return () => clearTimeout(timer);
  }, [sessionNotice]);
  useEffect(() => {
    if (profile?.id) refreshProfile().catch((loadError) => setError(blankError(loadError)));
  }, [profile?.id, refreshProfile]);
  const loadExercises = useCallback(async () => {
    let exerciseResult = await supabase.from('exercises').select('id,name,muscle_group,gif_url,popularite,description,steps,tips,muscles_cibles').order('name').limit(200);
    if (exerciseResult.error?.code === '42703') {
      exerciseResult = await supabase.from('exercises').select('id,name,muscle_group,gif_url,popularite').order('name').limit(200);
    }
    if (exerciseResult.error) throw exerciseResult.error;
    const merged = new Map(exerciseCatalog.map((exercise) => [exercise.name.toLowerCase(), exercise]));
    (exerciseResult.data || []).forEach((exercise) => merged.set(exercise.name.toLowerCase(), { ...merged.get(exercise.name.toLowerCase()), ...exercise }));
    setExercises([...merged.values()]);
  }, []);
  useEffect(() => {
    loadExercises().catch((loadError) => setError(blankError(loadError))).finally(() => setLoading(false));
  }, [loadExercises]);
  const loadLastWorkout = useCallback(async () => {
    const { data, error: workoutError } = await supabase.from('workouts')
      .select('id,program_id,title,created_at').eq('user_id', profile.id)
      .order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (workoutError) throw workoutError;
    setLastWorkout(data);
  }, [profile.id]);
  useEffect(() => {
    loadLastWorkout().catch((loadError) => setError(blankError(loadError)));
  }, [loadLastWorkout]);
  useEffect(() => {
    const refresh = (event) => {
      if (profile?.id) event.detail.tasks.push(refreshProfile());
      event.detail.tasks.push(loadExercises());
      event.detail.tasks.push(loadLastWorkout());
      setCustomPrograms(readCustomPrograms(profile.id));
      try { setSessionOverrides(readProgramSessionOverrides(profile.id)); } catch (loadError) { setError(blankError(loadError)); }
      setCategories(readCustomProgramCategories(profile.id));
    };
    window.addEventListener('axia:pull-refresh', refresh);
    return () => window.removeEventListener('axia:pull-refresh', refresh);
  }, [loadExercises, loadLastWorkout, profile?.id, refreshProfile]);

  const filtered = useMemo(() => {
    const results = exercises
      .filter((item) => {
        const groupMatch = group === 'Tout' || exerciseFamilies[group]?.some((muscle) => muscle.toLowerCase() === item.muscle_group?.toLowerCase());
        if (!groupMatch) return false;
        if (!query.trim()) return true;
        const { match } = searchBilingualExercise(item, query);
        return match;
      })
      .map((item) => {
        const { type: matchType } = searchBilingualExercise(item, query);
        return { item, matchType };
      })
      .sort((a, b) => {
        const matchPriority = { fr: 0, en: 1, alias: 2 };
        const priorityDiff = (matchPriority[a.matchType] || 999) - (matchPriority[b.matchType] || 999);
        if (priorityDiff !== 0) return priorityDiff;
        return Number(b.item.muscle_group === preferredMuscle) - Number(a.item.muscle_group === preferredMuscle);
      })
      .map(({ item }) => item);
    return results;
  }, [exercises, group, preferredMuscle, query]);
  const allPrograms = useMemo(() => [...customPrograms, ...programs.map((program) => ({
    ...withSessionIds(program), ...sessionOverrides?.[program.id],
  }))], [customPrograms, sessionOverrides]);
  const visiblePrograms = useMemo(() => {
    let base = allPrograms;
    if (selectedCategoryId === null) base = allPrograms;
    else if (selectedCategoryId === '__uncategorized__') {
      const validCategoryIds = new Set(categories.map((category) => category.id));
      base = customPrograms.filter((program) => !program.category_id || !validCategoryIds.has(program.category_id));
    } else base = customPrograms.filter((program) => program.category_id === selectedCategoryId);
    if (programChip === 'Tous') return base;
    if (programChip === 'Perso') return base.filter((program) => program.is_custom);
    return base.filter((program) => program.category === programChip || (
      programChip === 'Force' && /push|force|split|strong|phul|upper|lower/.test(`${program.name} ${program.description}`.toLowerCase())
    ) || (
      programChip === 'Pullup' && /pull|dos|traction/.test(`${program.name} ${program.description}`.toLowerCase())
    ) || (
      programChip === 'Cardio' && /cardio|course|endurance/.test(`${program.name} ${program.description}`.toLowerCase())
    ));
  }, [allPrograms, categories, customPrograms, selectedCategoryId, programChip]);

  const startSession = (program, workout) => {
    try {
      const active = readActiveWorkout(profile.id);
      if (active) {
        if (active.programId !== program.id || active.sessionId !== workout.id) {
          setError('Terminez la séance en cours avant de commencer une autre séance.');
          return;
        }
        navigate('/workout', { state: active });
        return;
      }
    } catch (saveError) {
      setError(blankError(saveError));
      return;
    }
    const byName = new Map(exercises.map((exercise) => [exercise.name.toLowerCase(), exercise]));
    const selected = workout.exercises.map((exercise) => {
      const match = byName.get(exercise.name.toLowerCase());
      return {
        ...(match || {}),
        ...exercise,
        reps: Number.parseInt(String(exercise.reps), 10) || 8,
        id: asUuidOrNull(match?.id),
        muscle_group: exercise.muscle_group || match?.muscle_group || '',
      };
    });
    const draft = {
        title: `${program.name} · ${workout.name}`,
        programName: program.name,
        programId: program.id,
        sessionId: workout.id,
        isCustomProgram: Boolean(program.is_custom),
        draftId: crypto.randomUUID(),
        startedAt: null,
        plannedDuration: workout.duration_min,
        sessionName: workout.name,
        equipment: workout.equipment || 'Banc, barres et haltères',
        difficulty: workout.difficulty || (program.days_per_week >= 5 ? 'Intermédiaire' : 'Facile'),
        exercises: selected.map(createWorkoutExercise),
    };
    navigate('/workout', { state: draft });
  };
  const saveCustomProgram = (program) => {
    try {
      const nextPrograms = customPrograms.some((item) => item.id === program.id)
        ? customPrograms.map((item) => item.id === program.id ? program : item)
        : [program, ...customPrograms];
      localStorage.setItem(customProgramsStorageKey(profile.id), JSON.stringify(nextPrograms));
      setCustomPrograms(nextPrograms);
      setSelectedProgramId(program.id);
      setError('');
      setShowProgramBuilder(null);
      return '';
    } catch (saveError) {
      return blankError(saveError);
    }
  };
  const saveCategory = (name) => {
    const normalizedName = name.trim().toLocaleLowerCase('fr');
    if (categories.some((category) => category.id !== categoryDialog.category?.id
      && category.name.trim().toLocaleLowerCase('fr') === normalizedName)) {
      return 'Un dossier porte déjà ce nom.';
    }
    const category = categoryDialog.category
      ? { ...categoryDialog.category, name: name.trim() }
      : { id: crypto.randomUUID(), name: name.trim(), created_at: new Date().toISOString() };
    const nextCategories = categoryDialog.category
      ? categories.map((item) => item.id === category.id ? category : item)
      : [category, ...categories];
    try {
      localStorage.setItem(customProgramCategoriesStorageKey(profile.id), JSON.stringify(nextCategories));
      setCategories(nextCategories);
      setSelectedCategoryId(category.id);
      setProgramChip('Tous');
      setCategoryDialog(null);
      setError('');
      return '';
    } catch (saveError) {
      return blankError(saveError);
    }
  };
  const deleteCategory = (category) => {
    if (!window.confirm(`Supprimer le dossier « ${category.name} » ? Ses programmes seront déplacés dans « Sans catégorie ».`)) return;
    const nextCategories = categories.filter((item) => item.id !== category.id);
    const nextPrograms = customPrograms.map((program) => (
      program.category_id === category.id ? { ...program, category_id: null } : program
    ));
    try {
      localStorage.setItem(customProgramsStorageKey(profile.id), JSON.stringify(nextPrograms));
      localStorage.setItem(customProgramCategoriesStorageKey(profile.id), JSON.stringify(nextCategories));
      setCustomPrograms(nextPrograms);
      setCategories(nextCategories);
      setSelectedCategoryId((current) => current === category.id ? null : current);
      setError('');
    } catch (deleteError) {
      setError(blankError(deleteError));
    }
  };
  const deleteCustomProgram = (program) => {
    if (activeWorkout?.programId === program.id) { setError('Terminez la séance en cours avant de supprimer ce programme.'); return; }
    if (!window.confirm(`Supprimer le programme « ${program.name} » ?`)) return;
    const nextPrograms = customPrograms.filter((item) => item.id !== program.id);
    try {
      localStorage.setItem(customProgramsStorageKey(profile.id), JSON.stringify(nextPrograms));
      setCustomPrograms(nextPrograms);
      setSelectedProgramId((current) => current === program.id ? null : current);
      if (nextPrograms.length === 0 && programChip === 'Perso') setProgramChip('Tous');
      if (activeProgramId === program.id) {
        localStorage.removeItem(activeProgramStorageKey(profile.id));
        setActiveProgramId(null);
      }
      setError('');
    } catch (deleteError) {
      setError(blankError(deleteError));
    }
  };
  const changeProgramCategory = (program, categoryId) => {
    const nextPrograms = customPrograms.map((item) => (
      item.id === program.id ? { ...item, category_id: categoryId || null } : item
    ));
    try {
      localStorage.setItem(customProgramsStorageKey(profile.id), JSON.stringify(nextPrograms));
      setCustomPrograms(nextPrograms);
      setError('');
    } catch (saveError) {
      setError(blankError(saveError));
    }
  };
  const uncategorizedCount = customPrograms.filter((program) => (
    !program.category_id || !categories.some((category) => category.id === program.category_id)
  )).length;
  const selectedProgram = allPrograms.find((program) => program.id === selectedProgramId);
  const saveSessions = (sessions, notice, ignoredLatestWorkoutId = selectedProgram?.ignoredLatestWorkoutId) => {
    if (!selectedProgram) return false;
    try {
      if (selectedProgram.is_custom) {
        const updated = customPrograms.map((program) => program.id === selectedProgram.id ? { ...program, sessions, ignoredLatestWorkoutId } : program);
        localStorage.setItem(customProgramsStorageKey(profile.id), JSON.stringify(updated));
        setCustomPrograms(updated);
      } else {
        if (!sessionOverrides) throw new Error('Les séances enregistrées ne peuvent pas être chargées ; aucune modification n’a été effectuée.');
        const updated = { ...sessionOverrides, [selectedProgram.id]: { sessions, ignoredLatestWorkoutId } };
        localStorage.setItem(programSessionOverridesKey(profile.id), JSON.stringify(updated));
        setSessionOverrides(updated);
      }
      setError('');
      setSessionNotice(notice || '');
      return true;
    } catch (saveError) {
      setError(blankError(saveError));
      return false;
    }
  };

  if (loading) return <LoadingSkeleton />;
  if (selectedProgram && !showProgramBuilder) return <div className="page-stack">
    <header className="training-level-header">
      <button type="button" className="training-back-button" aria-label="Retour aux programmes" onClick={() => setSelectedProgramId(null)}><Icon name="back" size={21} /></button>
      <span>{selectedProgram.name}</span>
    </header>
    <h1>{selectedProgram.name}</h1>
    <p className="muted">{selectedProgram.description}</p>
    <div className="program-detail-stats"><span>{selectedProgram.sessions.length} séances</span><span>{selectedProgram.days_per_week} jours/semaine</span><span>{selectedProgram.sessions.reduce((sum, session) => sum + Number(session.duration_min || 0), 0)} min</span></div>
    {activeWorkout?.programId === selectedProgram.id && <button type="button" className="active-workout-banner" onClick={() => navigate('/workout', { state: activeWorkout })}>Séance en cours : {activeWorkout.sessionName} — {formatWorkoutTime(elapsedWorkoutSeconds(activeWorkout.startedAt, clock))}</button>}
    <div className="section-heading"><h2>Séances</h2><button type="button" className="button secondary program-create-button" onClick={() => saveSessions([...selectedProgram.sessions, nextSession(selectedProgram.sessions, crypto.randomUUID())], 'Séance ajoutée')}><Plus size={16} /> Ajouter</button></div>
    {sessionNotice && <p className="success" role="status">{sessionNotice}</p>}
    <ProgramSessionList key={selectedProgram.id} sessions={selectedProgram.sessions}
      latestId={latestSessionId(lastWorkout, selectedProgram)} activeId={activeWorkout?.programId === selectedProgram.id ? activeWorkout.sessionId : null}
      onOpen={(session) => startSession(selectedProgram, session)}
      onDelete={(id) => id === activeWorkout?.sessionId && selectedProgram.id === activeWorkout.programId
        ? (setError('Terminez la séance en cours avant de la supprimer.'), false)
        : saveSessions(selectedProgram.sessions.filter((session) => session.id !== id), 'Séance supprimée',
        latestSessionId(lastWorkout, selectedProgram) === id ? lastWorkout?.id : selectedProgram.ignoredLatestWorkoutId)}
      onReorder={(sessions) => saveSessions(sessions, 'Ordre mis à jour')}
      onRename={(id, name) => {
        if (id === activeWorkout?.sessionId && selectedProgram.id === activeWorkout.programId) { setError('Terminez la séance en cours avant de la renommer.'); return false; }
        const result = renameSession(selectedProgram.sessions, id, name, latestSessionId(lastWorkout, selectedProgram) === id ? lastWorkout?.id : null);
        if (result.error) { setError(result.error); return false; }
        return saveSessions(result.sessions, 'Séance renommée');
      }} />
    <ErrorMessage>{error}</ErrorMessage>
  </div>;
  return (
    <div className="page-stack">
      <PageTitle detail="Programmes, exercices et progression">Entraînement</PageTitle>
      <OneRmSummary />
      <Card>
        <div className="section-heading programs-heading">
          <h2>Programmes</h2>
          <div className="program-create-wrap">
            <button type="button" className="button secondary program-create-button" aria-expanded={showProgramActions} onClick={() => setShowProgramActions((value) => !value)}><Plus size={16} /> Ajouter</button>
            {showProgramActions && <div className="program-create-menu" role="menu">
              <button type="button" role="menuitem" onClick={() => { setShowProgramBuilder({}); setShowProgramActions(false); }}><Dumbbell size={16} /> Créer un programme</button>
              <button type="button" role="menuitem" onClick={() => { setCategoryDialog({ category: null }); setShowProgramActions(false); }}><FolderPlus size={16} /> Créer un dossier</button>
            </div>}
          </div>
        </div>
        <div className="program-category-list" aria-label="Dossiers de programmes">
          <button type="button" className={`program-category-chip ${selectedCategoryId === null && programChip === 'Tous' ? 'selected' : ''}`} onClick={() => { setSelectedCategoryId(null); setProgramChip('Tous'); }}>Tous</button>
          {[...(customPrograms.length ? ['Perso'] : []), 'Pullup', 'Force', 'Cardio'].map((chip) => (
            <button type="button" key={chip} className={`program-category-chip ${selectedCategoryId === null && programChip === chip ? 'selected' : ''}`} onClick={() => { setSelectedCategoryId(null); setProgramChip(chip); }}><Icon name="folder" size={14} /> {chip}</button>
          ))}
          {categories.map((category) => (
            <div className={`program-category-item ${selectedCategoryId === category.id ? 'selected' : ''}`} key={category.id}>
              <button type="button" className={`program-category-chip ${selectedCategoryId === category.id ? 'selected' : ''}`} onClick={() => { setProgramChip('Tous'); setSelectedCategoryId(category.id); }}>
                <Folder size={14} /> {category.name}
              </button>
              <button type="button" className="icon-button" aria-label={`Renommer ${category.name}`} onClick={() => setCategoryDialog({ category })}><Pencil size={14} /></button>
              <button type="button" className="icon-button destructive-icon" aria-label={`Supprimer ${category.name}`} onClick={() => deleteCategory(category)}><Trash2 size={14} /></button>
            </div>
          ))}
          {uncategorizedCount > 0 && <button type="button" className={`program-category-chip ${selectedCategoryId === '__uncategorized__' ? 'selected' : ''}`} onClick={() => { setProgramChip('Tous'); setSelectedCategoryId('__uncategorized__'); }}>Sans catégorie ({uncategorizedCount})</button>}
        </div>
        <div className="training-section-heading"><div><h2>Programmes</h2><p className="muted">Séances structurées pour progresser régulièrement</p></div><Icon name="arrow" size={20} /></div>
        <div className="program-carousel">
        {visiblePrograms.map((program, index) => {
          const visual = programVisual(program, index);
          return (
            <section className="program-carousel-card" key={program.id}>
              <button type="button" className={`program-visual ${visual.tone}`} onClick={() => setSelectedProgramId(program.id)} aria-label={`Ouvrir ${program.name}`}>
                <Icon name={visual.icon} size={64} />
                {activeWorkout?.programId === program.id && <span className="active-program-badge">En cours</span>}
                <span className="program-play"><Icon name="play" size={17} /></span>
              </button>
              <div className="program-carousel-content">
                <button type="button" className="program-title-button" onClick={() => setSelectedProgramId(program.id)}>{program.name}</button>
                <small>{program.description}</small>
                <div><span className="difficulty-badge">{program.level || (program.is_custom ? 'Intermédiaire' : index % 2 ? 'Intermédiaire' : 'Facile')}</span><span>{program.sessions.length} séances · {program.sessions.reduce((sum, session) => sum + Number(session.duration_min || 0), 0)} min</span></div>
                {program.is_custom && <div className="personal-program-actions"><span className="program-custom-badge">Perso</span><button type="button" className="icon-button" aria-label={`Modifier ${program.name}`} onClick={() => activeWorkout?.programId === program.id ? setError('Terminez la séance en cours avant de modifier ce programme.') : setShowProgramBuilder(program)}><Icon name="edit" size={17} /></button><button type="button" className="icon-button destructive-icon" aria-label={`Supprimer ${program.name}`} onClick={() => deleteCustomProgram(program)}><Icon name="trash" size={17} /></button></div>}
              </div>
            </section>
          );
        })}
        </div>
        {visiblePrograms.length === 0 && <Empty>Aucun programme dans ce dossier pour le moment.</Empty>}
      </Card>
      {showProgramBuilder && <CreateProgramDialog program={showProgramBuilder} exercises={exercises} categoryId={selectedCategoryId === '__uncategorized__' ? null : selectedCategoryId} onClose={() => setShowProgramBuilder(null)} onSave={saveCustomProgram} />}
      {categoryDialog && <ProgramCategoryDialog category={categoryDialog.category} onClose={() => setCategoryDialog(null)} onSave={saveCategory} />}
      <Card>
        <div className="section-heading"><div><h2>Bibliothèque d’exercices</h2><p className="muted">{exerciseCatalog.length} mouvements prêts à suivre</p></div></div>
        <label className="search-field"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un exercice" /></label>
        {!query.trim() && (
          <div className="chip-row" style={{ opacity: 0.7, marginBottom: '12px' }}>
            {['bench', 'deadlift', 'pull up', 'push up', 'curl', 'squat'].map((example) => (
              <button key={example} className="chip" onClick={() => setQuery(example)} style={{ cursor: 'pointer', border: '1px solid #2a3a52' }}>
                {example}
              </button>
            ))}
          </div>
        )}
        <div className="chip-row">{['Tout', ...Object.keys(exerciseFamilies)].map((item) => <button key={item} data-group={item} className={`chip ${group === item ? 'selected' : ''}`} onClick={() => { setGroup(item); setPreferredMuscle(''); }}>{item}</button>)}</div>
        {exerciseFamilies[group]?.length > 1 && <div className="chip-row" aria-label="Muscle prioritaire">{exerciseFamilies[group].map((muscle) => <button key={muscle} className={`chip ${preferredMuscle === muscle ? 'selected' : ''}`} onClick={() => setPreferredMuscle((current) => current === muscle ? '' : muscle)}>{muscle}</button>)}</div>}
        <ErrorMessage>{error}</ErrorMessage>
        <div className="exercise-list">{filtered.length === 0 ? (
          <div className="empty-state" style={{ padding: '20px', textAlign: 'center', color: '#8BA3C7' }}>
            <p><strong>Aucun exercice trouvé</strong></p>
            <p style={{ fontSize: '14px' }}>Essaie un autre mot-clé en français ou en anglais</p>
            <button style={{ marginTop: '12px', padding: '8px 16px', backgroundColor: '#1e6fff', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>+ Suggérer un exercice</button>
          </div>
        ) : (
          <>
            <div style={{ padding: '12px 0', fontSize: '13px', color: '#8BA3C7' }}>
              {query.trim() ? (
                <span>{filtered.length} résultats{filtered.some((item) => searchBilingualExercise(item, query).type !== 'fr') ? ' · via l\'anglais' : ''}</span>
              ) : (
                <span>Tous les exercices ({filtered.length})</span>
              )}
            </div>
            {filtered.map((item) => {
              const { match, type: matchType } = searchBilingualExercise(item, query);
              const showENBadge = matchType === 'en' || matchType === 'alias';
              return (
                <div className="exercise-row" key={`${item.id}-${item.name}`}>
                  <button type="button" className="exercise-library-open" onClick={() => navigate('/exercise', { state: { exercise: item } })}>
                    <span className={`exercise-icon ${item.muscle_group === 'Étirement' ? 'stretch-icon' : ''}`}><Icon name={exerciseIconName(item)} size={22} /></span>
                    <span className="exercise-info">
                      <b>{item.name}</b>
                      <small style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                        {showENBadge && <span style={{ background: '#1e6fff', color: 'white', fontSize: '10px', padding: '2px 6px', borderRadius: '3px', fontWeight: 'bold' }}>EN</span>}
                        <span style={{ color: '#8BA3C7' }}>{item.name_en || (item.muscle_group === 'Étirement' ? item.description : item.muscle_group)}</span>
                      </small>
                      {item.description && item.muscle_group !== 'Étirement' && <small style={{ display: 'block', color: '#5a6b82', marginTop: '2px' }}>{item.muscle_group} · {item.description}</small>}
                    </span>
                  </button>
                  <button className="icon-button accent-icon" aria-label={`Ajouter ${item.name}`} onClick={() => navigate('/workout', { state: { title: item.name, exercises: [item] } })}><Plus size={19} /></button>
                </div>
              );
            })}
          </>
        )}</div>
      </Card>
    </div>
  );
}

function CreateProgramDialog({ program, exercises, categoryId, onClose, onSave }) {
  const [typeId, setTypeId] = useState(() => customProgramTypes.find((item) => item.label === program.training_type)?.id || 'force');
  const [name, setName] = useState(program.name || '');
  const [query, setQuery] = useState('');
  const [selectedGroups, setSelectedGroups] = useState(program.muscle_groups || []);
  const [selectedExercises, setSelectedExercises] = useState(() => (program.sessions?.[0]?.exercises || []).map((exercise) => ({
    ...exercise, sets: String(exercise.sets), reps: String(exercise.rep_range || exercise.reps), rest_seconds: String(exercise.rest_seconds),
  })));
  const [error, setError] = useState('');
  const type = customProgramTypes.find((item) => item.id === typeId) || customProgramTypes[0];
  const orderedExercises = useMemo(() => exercises
    .filter((exercise) => `${exercise.name} ${exercise.muscle_group || ''}`.toLowerCase().includes(query.trim().toLowerCase()))
    .map((exercise) => ({
      exercise,
      recommended: isRecommendedProgramExercise(exercise, type, selectedGroups),
      popularity: programPopularity(exercise),
    }))
    .sort((left, right) => Number(right.recommended) - Number(left.recommended)
      || left.popularity - right.popularity
      || left.exercise.name.localeCompare(right.exercise.name, 'fr')),
  [exercises, query, selectedGroups, type]);

  const toggleMuscleGroup = (muscleGroup) => {
    setSelectedGroups((current) => (
      current.includes(muscleGroup)
        ? current.filter((item) => item !== muscleGroup)
        : [...current, muscleGroup]
    ));
  };

  const toggleExercise = (exercise) => {
    setSelectedExercises((current) => {
      if (current.some((item) => item.name === exercise.name)) {
        return current.filter((item) => item.name !== exercise.name);
      }
      return [...current, {
        name: exercise.name,
        muscle_group: exercise.muscle_group || '',
        sets: String(type.sets),
        reps: type.reps,
        rest_seconds: String(type.rest_seconds),
      }];
    });
    setError('');
  };
  const updateExercise = (exerciseName, field, value) => {
    setSelectedExercises((current) => current.map((item) => (
      item.name === exerciseName ? { ...item, [field]: value } : item
    )));
  };
  const create = (event) => {
    event.preventDefault();
    if (!selectedGroups.length) {
      setError('Sélectionnez au moins un groupe musculaire.');
      return;
    }
    if (!selectedExercises.length) {
      setError('Ajoutez au moins un exercice à votre programme.');
      return;
    }
    const parsedExercises = [];
    for (const exercise of selectedExercises) {
      const sets = Number(exercise.sets);
      const restSeconds = Number(exercise.rest_seconds);
      const repsMatch = exercise.reps.trim().match(/^(\d+)(?:-(\d+))?$/);
      if (!Number.isInteger(sets) || sets < 1 || sets > 20
        || !Number.isInteger(restSeconds) || restSeconds < 0 || restSeconds > 900
        || !repsMatch || Number(repsMatch[1]) < 1 || Number(repsMatch[1]) > 100
        || (repsMatch[2] && (Number(repsMatch[2]) < Number(repsMatch[1]) || Number(repsMatch[2]) > 100))) {
        setError(`Vérifiez les séries, répétitions et le repos de « ${exercise.name} ».`);
        return;
      }
      const minReps = Number(repsMatch[1]);
      const maxReps = Number(repsMatch[2] || repsMatch[1]);
      parsedExercises.push({
        name: exercise.name,
        muscle_group: exercise.muscle_group,
        sets,
        reps: Math.round((minReps + maxReps) / 2),
        rep_range: exercise.reps.trim(),
        rest_seconds: restSeconds,
      });
    }
    const updatedProgram = {
      ...program,
      id: program.id || crypto.randomUUID(),
      name: name.trim() || `Mon programme ${type.label} · ${new Date().toLocaleDateString('fr-CA')}`,
      description: `${type.label} · ${parsedExercises.length} exercices personnalisés`,
      training_type: type.label,
      muscle_groups: selectedGroups,
      category_id: program.id ? program.category_id : categoryId || null,
      days_per_week: 3,
      is_custom: true,
      sessions: program.sessions?.length
        ? [{ ...program.sessions[0], exercises: parsedExercises }, ...program.sessions.slice(1)]
        : [{ id: crypto.randomUUID(), name: 'Séance 1', duration_min: 45, exercises: parsedExercises }],
    };
    const saveError = onSave(updatedProgram);
    if (saveError) setError(saveError);
  };
  const selectedNames = new Set(selectedExercises.map((item) => item.name));
  const renderTypeButton = (item) => (
    <button
      type="button"
      key={item.id}
      className={`program-type-option ${typeId === item.id ? 'selected' : ''}`}
      aria-pressed={typeId === item.id}
      onClick={() => setTypeId(item.id)}
    >
      {item.label}
    </button>
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="card program-builder-dialog" role="dialog" aria-modal="true" aria-labelledby="program-builder-title" onClick={(event) => event.stopPropagation()} onSubmit={create}>
        <div className="section-heading">
          <h2 id="program-builder-title">{program.id ? 'Modifier le programme' : 'Créer un programme'}</h2>
          <button type="button" className="icon-button" aria-label="Fermer" onClick={onClose}><X size={19} /></button>
        </div>
        <section className="program-builder-types">
          <h3>Type d’entraînement</h3>
          <div className="program-type-options">{customProgramTypes.slice(0, 3).map(renderTypeButton)}</div>
          <h4>Autre / Populaire</h4>
          <div className="program-type-options other-types">{customProgramTypes.slice(3).map(renderTypeButton)}</div>
        </section>
        <section className="program-builder-muscles">
          <div className="section-heading">
            <h3>Groupes musculaires</h3>
            <small className="muted">{selectedGroups.length} sélectionné(s)</small>
          </div>
          <p className="muted">Choisissez au moins un groupe. Les mouvements recommandés apparaîtront en premier; la bibliothèque complète reste disponible.</p>
          <div className="program-muscle-options">
            {muscleGroups.filter((item) => item !== 'Tout').map((muscleGroup) => (
              <button
                type="button"
                key={muscleGroup}
                className={`program-muscle-option ${selectedGroups.includes(muscleGroup) ? 'selected' : ''}`}
                aria-pressed={selectedGroups.includes(muscleGroup)}
                onClick={() => toggleMuscleGroup(muscleGroup)}
              >
                {muscleGroup}
              </button>
            ))}
          </div>
        </section>
        <label className="program-builder-name">Nom du programme (facultatif)
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={70} placeholder={`Mon programme ${type.label}`} />
        </label>
        <section>
          <div className="section-heading">
            <h3>Exercices</h3>
            <small className="muted">{selectedExercises.length} sélectionné(s)</small>
          </div>
          <label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un exercice" /></label>
          <div className="program-builder-exercises">
            {orderedExercises.map(({ exercise, recommended }) => {
              const selected = selectedNames.has(exercise.name);
              return (
                <div className={`program-builder-exercise-row ${selected ? 'selected' : ''}`} key={exercise.name}>
                  <span className={`exercise-icon ${exercise.muscle_group === 'Étirement' ? 'stretch-icon' : ''}`}><Dumbbell size={17} /></span>
                  <span className="exercise-info"><b>{exercise.name}</b><small>{exercise.muscle_group}</small></span>
                  {recommended && <span className="program-recommended-badge">Recommandé</span>}
                  <button type="button" className="icon-button accent-icon" aria-label={selected ? `Retirer ${exercise.name}` : `Ajouter ${exercise.name}`} onClick={() => toggleExercise(exercise)}>
                    {selected ? <Check size={18} /> : <Plus size={18} />}
                  </button>
                </div>
              );
            })}
            {!orderedExercises.length && <p className="muted">Aucun exercice ne correspond à la recherche.</p>}
          </div>
        </section>
        {selectedExercises.length > 0 && <section className="program-builder-selected">
          <h3>Réglages des exercices</h3>
          <SortableExercises items={selectedExercises} onChange={setSelectedExercises}>{(exercise) => (
            <div className="program-builder-picked" key={exercise.name}>
              <div className="program-builder-picked-heading">
                <span><b>{exercise.name}</b><small>{exercise.muscle_group}</small></span>
                <button type="button" className="icon-button" aria-label={`Retirer ${exercise.name}`} onClick={() => toggleExercise(exercise)}><X size={17} /></button>
              </div>
              <div className="program-builder-config">
                <label>Séries<input type="number" min="1" max="20" value={exercise.sets} onChange={(event) => updateExercise(exercise.name, 'sets', event.target.value)} /></label>
                <label>Répétitions<input type="text" inputMode="numeric" value={exercise.reps} onChange={(event) => updateExercise(exercise.name, 'reps', event.target.value)} placeholder="ex. 8-12" /></label>
                <label>Repos (s)<input type="number" min="0" max="900" value={exercise.rest_seconds} onChange={(event) => updateExercise(exercise.name, 'rest_seconds', event.target.value)} /></label>
              </div>
            </div>
          )}</SortableExercises>
        </section>}
        <ErrorMessage>{error}</ErrorMessage>
        <div className="program-builder-actions">
          <button type="button" className="button secondary" onClick={onClose}>Annuler</button>
          <button type="submit" className="button primary">Enregistrer le programme</button>
        </div>
      </form>
    </div>
  );
}

function ProgramCategoryDialog({ category, onClose, onSave }) {
  const [name, setName] = useState(category?.name || '');
  const [error, setError] = useState('');
  const submit = (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Saisissez un nom pour le dossier.');
      return;
    }
    const saveError = onSave(name);
    if (saveError) setError(saveError);
  };
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="card program-category-dialog" role="dialog" aria-modal="true" aria-labelledby="program-category-title" onClick={(event) => event.stopPropagation()} onSubmit={submit}>
        <div className="section-heading">
          <h2 id="program-category-title">{category ? 'Renommer le dossier' : 'Créer un dossier'}</h2>
          <button type="button" className="icon-button" aria-label="Fermer" onClick={onClose}><X size={19} /></button>
        </div>
        <label className="program-builder-name">Nom du dossier
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={48} autoFocus />
        </label>
        <ErrorMessage>{error}</ErrorMessage>
        <div className="program-builder-actions">
          <button type="button" className="button secondary" onClick={onClose}>Annuler</button>
          <button type="submit" className="button primary">{category ? 'Enregistrer' : 'Créer le dossier'}</button>
        </div>
      </form>
    </div>
  );
}

const workoutDrafts = new Map();
const completedWorkoutDrafts = new Set();
const completedWorkoutKey = (draftId) => `axia-completed-workout:${draftId}`;

function isCompletedWorkout(draftId) {
  if (!draftId) return false;
  if (completedWorkoutDrafts.has(draftId)) return true;
  try {
    return sessionStorage.getItem(completedWorkoutKey(draftId)) === '1';
  } catch (error) {
    console.error('Impossible de vérifier la séance terminée.', error);
    return false;
  }
}

function ExerciseDetailScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const profile = useAuthStore((state) => state.profile);
  const exercise = location.state?.exercise;
  const workoutIsActive = Boolean(location.state?.workoutState?.startedAt);
  const [sets, setSets] = useState(() => Array.isArray(exercise?.sets) ? exercise.sets.map((set) => ({ ...set })) : []);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [journalError, setJournalError] = useState('');
  const updateJournal = (index, field, value) => {
    if (!workoutIsActive) return;
    const next = sets.map((item, position) => position === index ? { ...item, [field]: value } : item);
    const originalWorkout = location.state?.workoutState;
    const workout = workoutDrafts.get(originalWorkout?.draftId) || originalWorkout;
    const exerciseIndex = location.state?.exerciseIndex;
    if (workout?.draftId && Number.isInteger(exerciseIndex)) {
      const currentExercise = { ...workout.exercises[exerciseIndex], sets: next };
      const reference = value !== '' ? referenceForSet(currentExercise, index, profile, workout.baseReferences?.[currentExercise.name]) : null;
      if (reference) next[index].referenceUpdate = reference;
      else delete next[index].referenceUpdate;
      let updatedReferences = workout.updatedReferences || {};
      if (reference) {
        try {
          const stored = JSON.parse(localStorage.getItem(exerciseReferencesStorageKey(profile.id)) || '{}');
          if (!stored || typeof stored !== 'object' || Array.isArray(stored)) throw new Error('Références invalides.');
          localStorage.setItem(exerciseReferencesStorageKey(profile.id), JSON.stringify({ ...stored, [currentExercise.name]: reference }));
          updatedReferences = { ...updatedReferences, [currentExercise.name]: reference };
          setJournalError('');
        } catch (error) {
          setJournalError(`Référence non enregistrée sur cet appareil : ${blankError(error)}`);
        }
      }
      const updatedWorkout = {
        ...workout,
        updatedReferences,
        exercises: workout.exercises.map((item, position) => position === exerciseIndex ? { ...item, sets: next } : item),
      };
      workoutDrafts.set(workout.draftId, updatedWorkout);
      try { saveActiveWorkout(profile.id, updatedWorkout); } catch (error) { setJournalError(blankError(error)); }
    }
    setSets(next);
  };
  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);
  const returnToWorkout = () => {
    const originalWorkout = location.state?.workoutState;
    const workout = workoutDrafts.get(originalWorkout?.draftId) || originalWorkout;
    const index = location.state?.exerciseIndex;
    if (!workout || !Number.isInteger(index)) {
      navigate(-1);
      return;
    }
    const updatedWorkout = {
      ...workout,
      exercises: workout.exercises.map((item, position) => position === index && sets.length ? { ...item, sets } : item),
    };
    if (workout.draftId) workoutDrafts.set(workout.draftId, updatedWorkout);
    navigate('/workout', { replace: true, state: updatedWorkout });
  };
  if (!exercise) return <div className="page-stack"><PageTitle>Exercice</PageTitle><Empty>Aucun exercice sélectionné.</Empty><button type="button" className="button secondary" onClick={() => navigate('/train')}>Retour aux programmes</button></div>;
  const details = getExerciseDetails(exercise);
  const setCount = exerciseSetCount(exercise);
  const reps = exercise.rep_range || (Array.isArray(exercise.sets) ? exercise.sets[0]?.reps : exercise.reps);
  const elapsed = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <div className="page-stack exercise-detail-page">
      <header className="training-level-header">
        <button type="button" className="training-back-button" aria-label={location.state?.workoutState ? 'Retour à la séance' : 'Retour à la bibliothèque'} onClick={returnToWorkout}><Icon name="back" size={21} /></button>
        <span>{details.name}</span>
      </header>
      {workoutIsActive && <section className="exercise-controls" aria-label="Contrôles de l’exercice">
        <strong className="exercise-clock">{elapsed}</strong>
        <div className="exercise-control-buttons">
          <button type="button" onClick={() => scrollTo('exercise-guide')}><CircleHelp size={20} /><span>Guide</span></button>
          <button type="button" className="exercise-play" aria-label={running ? 'Mettre en pause' : 'Démarrer le chrono'} onClick={() => setRunning((value) => !value)}>{running ? 'Ⅱ' : <Play size={22} fill="currentColor" />}<span>{running ? 'Pause' : 'Reprendre'}</span></button>
          <button type="button" onClick={() => scrollTo('exercise-journal')}><BarChart3 size={20} /><span>Journal</span></button>
        </div>
        <button type="button" className="button secondary wide" onClick={returnToWorkout}>Terminer l’exercice</button>
      </section>}
      <div className="exercise-detail-visual">{exercise.gif_url ? <MediaImage src={exercise.gif_url} alt={`Illustration de ${details.name}`} /> : <Icon name={exerciseIconName(exercise)} size={120} />}</div>
      <h1 className="exercise-detail-title">{details.name}</h1>
      {exercise.name_en && <p style={{ textAlign: 'center', color: '#8BA3C7', fontSize: '14px', marginTop: '-8px' }}>{exercise.name_en}</p>}
      <div className="exercise-detail-pills">
        {setCount != null && <span>{setCount} séries</span>}
        {reps && <span>{reps} répétitions</span>}
        {exercise.muscle_group && <span>{exercise.muscle_group}</span>}
      </div>
      {exercise.musclewiki_url && (
        <a href={exercise.musclewiki_url} target="_blank" rel="noopener noreferrer" className="button secondary wide" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '16px' }}>
          <span>Voir la vidéo</span>
          <ExternalLink size={18} />
        </a>
      )}
      <section id="exercise-guide" className="exercise-detail-section">
        <h2>Description</h2><p className="exercise-detail-description">{details.description}</p>
        <ol className="exercise-steps">{details.steps.map((step, index) => <li key={`${index}-${step}`}><span>{index + 1}</span><p>{step}</p></li>)}</ol>
      </section>
      <section className="exercise-detail-section"><h2>Conseils</h2><div className="exercise-tips">{details.tips}</div></section>
      <section className="exercise-detail-section"><h2>Muscles ciblés</h2><MuscleMap activeMuscles={details.muscles} /><p className="exercise-detail-description">Groupes musculaires : {details.muscles.length ? details.muscles.join(', ') : 'non précisés'}</p></section>
      {location.state?.workoutState && <section id="exercise-journal" className="exercise-detail-section"><h2>Journal d'entraînement</h2>
        <div className="journal-read-only">
          <div style={{ background: 'rgba(51, 65, 85, 0.5)', border: '1px solid #475569', borderRadius: '8px', padding: '16px', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#d1d5db', marginBottom: '12px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Dernière fois</h3>
            {sets.length ? (
              <>
                {sets.map((set, index) => (
                  <div key={index} style={{ marginBottom: '8px', color: '#e5e7eb', fontSize: '14px' }}>
                    <span style={{ fontWeight: '500' }}>Série {index + 1}</span> · {set.weight ? `${set.weight} lbs` : '—'} × {set.reps ? `${set.reps} reps` : '—'}
                  </div>
                ))}
                <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '12px', fontStyle: 'italic' }}>Il y a 2 jours</p>
              </>
            ) : (
              <p style={{ color: '#9ca3af', fontSize: '14px' }}>Aucune donnée - première fois</p>
            )}
          </div>
          
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid #3b82f6', borderRadius: '8px', padding: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#93c5fd', marginBottom: '12px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Recommandé aujourd'hui</h3>
            {sets.length ? (
              <div>
                {sets.map((set, index) => {
                  const recommendation = recommendationForSet(exercise, index, profile, null);
                  const lastWeight = Number(set.weight) || 0;
                  const diff = recommendation.weight - lastWeight;
                  const diffText = diff > 0 ? `+${diff}` : diff < 0 ? `${diff}` : 'maintien';
                  return (
                    <div key={index} style={{ marginBottom: '8px', color: '#e5e7eb', fontSize: '14px' }}>
                      <span style={{ fontWeight: '500' }}>Série {index + 1}</span> · {recommendation.weight} lbs × {recommendation.reps} reps
                      {diff !== 0 && <span style={{ color: diff > 0 ? '#86efac' : '#fca5a5', fontSize: '12px', marginLeft: '8px' }}>({diffText})</span>}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: '#9ca3af', fontSize: '14px' }}>Chargement de la recommandation...</p>
            )}
          </div>
        </div>
        <ErrorMessage>{journalError}</ErrorMessage>
      </section>}
      <button type="button" className="button primary wide exercise-detail-start" onClick={returnToWorkout}>{location.state?.workoutState ? 'Terminer l’exercice' : 'Retour à la bibliothèque'}</button>
    </div>
  );
}

function SwipeableSet({ children, onDelete, onToggle, done }) {
  const [open, setOpen] = useState(false);
  const [offset, setOffset] = useState(null);
  const root = useRef(null);
  const gesture = useRef(null);
  const begin = (x, y) => { gesture.current = { x, y, open, horizontal: false, delta: 0 }; };
  const move = (x, y, event) => {
    const current = gesture.current;
    if (!current) return;
    const dx = x - current.x;
    const dy = y - current.y;
    if (!current.horizontal && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) current.horizontal = true;
    if (!current.horizontal) return;
    if (event.cancelable) event.preventDefault();
    current.delta = dx;
    setOffset(Math.max(-72, Math.min(72, (current.open ? -72 : 0) + dx)));
  };
  const moveRef = useRef(move);
  moveRef.current = move;
  useEffect(() => {
    const element = root.current;
    const onMove = (event) => {
      if (event.touches.length === 1) moveRef.current(event.touches[0].clientX, event.touches[0].clientY, event);
    };
    element.addEventListener('touchmove', onMove, { passive: false });
    return () => element.removeEventListener('touchmove', onMove);
  }, []);
  const finish = () => {
    const current = gesture.current;
    if (current?.horizontal) {
      if (current.delta <= -55) setOpen(true);
      else if (current.delta >= 55) {
        setOpen(false);
        if (!current.open) onToggle();
      }
    }
    gesture.current = null;
    setOffset(null);
  };
  const cancel = () => { gesture.current = null; setOffset(null); };
  const position = offset ?? (open ? -72 : 0);
  return <div ref={root} className={`swipe-set ${position > 0 ? 'dragging-right' : ''} ${offset !== null && position < 0 ? 'dragging-left' : ''} ${open ? 'swiped-left' : ''}`}
    onTouchStart={(event) => { if (event.touches.length === 1) begin(event.touches[0].clientX, event.touches[0].clientY); }}
    onTouchEnd={finish} onTouchCancel={cancel}
    onPointerDown={(event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('button,input,label')) return;
      begin(event.clientX, event.clientY);
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={(event) => { if (event.pointerType === 'mouse') move(event.clientX, event.clientY, event); }}
    onPointerUp={(event) => { if (event.pointerType === 'mouse') finish(); }}
    onPointerCancel={cancel}>
    <span className="swipe-right-bg" aria-hidden="true">✓ Fait</span>
    <button type="button" className="swipe-left-bg" onClick={onDelete} tabIndex={open ? 0 : -1} aria-hidden={!open}>Suppr.</button>
    <div className={`swipe-set-content ${done ? 'done' : ''}`} style={{ transform: `translateX(${position}px)`, transition: offset === null ? undefined : 'none' }}>{children}</div>
  </div>;
}

function WorkoutSessionScreen() {
  const navigate = useNavigate();
  const { state: routeState } = useLocation();
  const profile = useAuthStore((store) => store.profile);
  const initial = useRef(null);
  if (!initial.current) {
    try {
      const active = readActiveWorkout(profile.id);
      initial.current = { state: active || routeState || {}, error: '' };
    } catch (loadError) {
      initial.current = { state: routeState || {}, error: blankError(loadError) };
    }
  }
  const state = initial.current.state;
  const title = state?.title || 'Séance libre';
  const completed = useRef(isCompletedWorkout(state?.draftId)).current;
  const draftId = useRef(completed ? crypto.randomUUID() : state?.draftId || crypto.randomUUID()).current;
  const [startedAt, setStartedAt] = useState(() => completed ? null : state?.startedAt || null);
  const isActive = startedAt !== null;
  const [exercises, setExercises] = useState(() => (workoutDrafts.get(draftId)?.exercises || state?.exercises || [])
    .map(createWorkoutExercise).map((exercise) => completed ? resetWorkoutExercise(exercise) : exercise));
  const [seconds, setSeconds] = useState(() => elapsedWorkoutSeconds(startedAt));
  const [showLibrary, setShowLibrary] = useState(false);
  const [filter, setFilter] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initial.current.error);
  const [notice, setNotice] = useState('');
  const [references, setReferences] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(exerciseReferencesStorageKey(profile.id)) || '{}');
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw new Error('Références invalides.');
      return saved;
    } catch (loadError) {
      console.error('Impossible de charger les références de poids.', loadError);
      return {};
    }
  });
  const [baseReferences, setBaseReferences] = useState(() => (
    !completed && (workoutDrafts.get(draftId)?.baseReferences || state?.baseReferences) || references
  ));
  const [updatedReferences, setUpdatedReferences] = useState(() => (
    !completed && (workoutDrafts.get(draftId)?.updatedReferences || state?.updatedReferences) || {}
  ));
  useEffect(() => {
    if (!isActive) return undefined;
    setSeconds(elapsedWorkoutSeconds(startedAt));
    const timer = setInterval(() => setSeconds(elapsedWorkoutSeconds(startedAt)), 1000);
    return () => clearInterval(timer);
  }, [startedAt, isActive]);
  useEffect(() => {
    if (initial.current.error || completed) return;
    const workout = { ...state, title, draftId, startedAt, exercises, baseReferences, updatedReferences };
    workoutDrafts.set(draftId, workout);
    try {
      if (isActive) saveActiveWorkout(profile.id, workout);
      else {
        saveWorkoutTemplate(profile.id, workout);
        window.history.replaceState({ ...window.history.state, usr: workout }, '');
      }
    } catch (saveError) { setError(blankError(saveError)); }
  }, [state, title, draftId, startedAt, exercises, baseReferences, updatedReferences, profile.id, completed, isActive]);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (completed) navigate('/train', { replace: true, state: { selectedProgramId: state.programId } });
  }, [completed, navigate, state.programId]);
  const elapsed = formatWorkoutTime(seconds);
  const beginWorkout = () => {
    if (initial.current.error) { setError(initial.current.error); return; }
    try {
      const active = readActiveWorkout(profile.id);
      if (active && active.draftId !== draftId) throw new Error('Terminez la séance en cours avant de commencer une autre séance.');
      const nextStartedAt = active?.startedAt || Date.now();
      const nextExercises = startWorkoutExercises(exercises);
      const workout = { ...state, title, draftId, startedAt: nextStartedAt, exercises: nextExercises, baseReferences, updatedReferences };
      saveWorkoutTemplate(profile.id, workout);
      if (state.programId) localStorage.setItem(activeProgramStorageKey(profile.id), state.programId);
      localStorage.setItem(activeWorkoutStorageKey(profile.id), JSON.stringify(workout));
      workoutDrafts.set(draftId, workout);
      setExercises(nextExercises);
      setStartedAt(nextStartedAt);
      setError('');
      setNotice('Séance démarrée 🚀');
    } catch (saveError) { setError(blankError(saveError)); }
  };
  const addExercise = (exercise) => {
    if (!exercises.some((item) => item.name === exercise.name)) {
      setExercises((current) => [...current, {
        ...createWorkoutExercise(exercise),
        id: asUuidOrNull(exercise.id),
      }]);
    }
    setShowLibrary(false);
  };
  const deleteExercise = (exerciseIndex) => {
    if (!window.confirm('Supprimer cet exercice de la séance ?')) return;
    setExercises((current) => current.filter((_, index) => index !== exerciseIndex));
  };
  const updateSet = (exerciseIndex, setIndex, field, value) => {
    const exercise = exercises[exerciseIndex];
    const nextSets = exercise.sets.map((set, position) => position !== setIndex ? set : { ...set, [field]: value });
    const nextExercise = { ...exercise, sets: nextSets };
    const reference = value !== '' ? referenceForSet(nextExercise, setIndex, profile, baseReferences[exercise.name]) : null;
    if (reference) nextSets[setIndex].referenceUpdate = reference;
    else delete nextSets[setIndex].referenceUpdate;
    setExercises((current) => current.map((item, index) => index === exerciseIndex ? nextExercise : item));
    if (reference) {
      const nextReferences = { ...references, [exercise.name]: reference };
      setReferences(nextReferences);
      try {
        localStorage.setItem(exerciseReferencesStorageKey(profile.id), JSON.stringify(nextReferences));
        setUpdatedReferences((current) => ({ ...current, [exercise.name]: reference }));
        setError('');
      } catch (saveError) {
        setUpdatedReferences((current) => {
          const updated = { ...current };
          delete updated[exercise.name];
          return updated;
        });
        setError(`Référence non enregistrée sur cet appareil : ${blankError(saveError)}`);
      }
    }
  };
  const toggleSet = (exerciseIndex, setIndex) => {
    setExercises((current) => current.map((exercise, index) => index !== exerciseIndex ? exercise : ({
      ...exercise,
      sets: exercise.sets.map((set, position) => position === setIndex
        ? toggleWorkoutSet(exercise, setIndex, profile, baseReferences[exercise.name]) : set),
    })));
  };
  const deleteSet = (exerciseIndex, setIndex) => {
    setExercises((current) => current.map((exercise, index) => index !== exerciseIndex ? exercise : ({
      ...exercise, sets: exercise.sets.filter((_, position) => position !== setIndex).map((set, position) => ({ ...set, set_number: position + 1 })),
    })));
  };
  const addSet = (exerciseIndex) => {
    setExercises((current) => current.map((exercise, index) => index !== exerciseIndex ? exercise : ({
      ...exercise, sets: [...exercise.sets, { id: crypto.randomUUID(), recordId: crypto.randomUUID(), set_number: exercise.sets.length + 1, weight: '', reps: '', rest_seconds: Number(exercise.rest_seconds) || 90 }],
    })));
  };
  const resetReference = (exercise) => {
    const next = { ...references };
    delete next[exercise.name];
    try {
      localStorage.setItem(exerciseReferencesStorageKey(profile.id), JSON.stringify(next));
      setReferences(next);
      setBaseReferences((current) => {
        const updated = { ...current };
        delete updated[exercise.name];
        return updated;
      });
      setUpdatedReferences((current) => {
        const updated = { ...current };
        delete updated[exercise.name];
        return updated;
      });
      setExercises((current) => current.map((item) => item.name !== exercise.name ? item : ({
        ...item, sets: item.sets.map(({ referenceUpdate, ...set }) => set),
      })));
      setError('');
    } catch (saveError) {
      setError(blankError(saveError));
    }
  };
  const save = async () => {
    if (initial.current.error) { setError(initial.current.error); return; }
    try {
      saveActiveWorkout(profile.id, { ...state, title, draftId, startedAt, exercises, baseReferences, updatedReferences });
    } catch (saveError) { setError(blankError(saveError)); return; }
    const userId = asUuidOrNull(profile?.id);
    if (!userId) {
      setError('Le profil connecté ne possède pas un identifiant valide.');
      return;
    }
    const resolved = exercises.flatMap((exercise, exerciseOrder) => exercise.sets.map((set, setIndex) => {
      const values = resolveWorkoutSet(exercise, setIndex, profile, baseReferences[exercise.name]);
      return { exercise, exerciseOrder, set, ...values };
    }));
    if (!resolved.length) { setError('Ajoutez au moins une série.'); return; }
    const invalid = resolved.find((row) => !Number.isFinite(row.weight) || row.weight <= 0 || !Number.isInteger(row.reps) || row.reps <= 0);
    if (invalid) {
      setError(`Vérifiez le poids et les répétitions de « ${invalid.exercise.name} », série ${invalid.set.set_number}.`);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { error: workoutError } = await supabase.from('workouts').upsert({
        id: draftId,
        user_id: userId,
        title,
        duration_min: Math.max(1, Math.round(elapsedWorkoutSeconds(startedAt) / 60)),
      }, { onConflict: 'id', ignoreDuplicates: true });
      if (workoutError) throw workoutError;
      const { error: setsError } = await supabase.from('workout_sets').upsert(resolved.map(({ exercise, exerciseOrder, set, weight, reps }) => ({
        id: set.recordId,
        workout_id: draftId,
        exercise_id: asUuidOrNull(exercise.id),
        exercise_name: exercise.name,
        exercise_order: exerciseOrder,
        set_number: set.set_number,
        weight_kg: Number((weight / 2.2046226218).toFixed(2)),
        reps,
      })), { onConflict: 'id', ignoreDuplicates: true });
      if (setsError) throw setsError;
      completedWorkoutDrafts.add(draftId);
      try {
        sessionStorage.setItem(completedWorkoutKey(draftId), '1');
      } catch (storageError) {
        console.error('Impossible de conserver la réinitialisation de la séance.', storageError);
      }
      workoutDrafts.delete(draftId);
      try {
        if (readActiveWorkout(profile.id)?.draftId === draftId) localStorage.removeItem(activeWorkoutStorageKey(profile.id));
      } catch (storageError) {
        console.error('La séance est enregistrée, mais son brouillon local ne peut pas être effacé.', storageError);
      }
      navigate('/me', { replace: true, state: { workoutNotice: 'Séance enregistrée — séries réinitialisées' } });
    } catch (saveError) {
      setError(blankError(saveError));
    } finally { setBusy(false); }
  };
  if (showLibrary) {
    const list = exerciseCatalog.filter((item) => `${item.name} ${item.muscle_group}`.toLowerCase().includes(filter.toLowerCase()));
    return <div className="page-stack"><PageTitle action={<button className="button secondary" onClick={() => setShowLibrary(false)}><ArrowLeft size={16} /> Retour</button>}>Ajouter un exercice</PageTitle><label className="search-field"><Search size={18} /><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Rechercher" /></label>{list.map((item) => <button key={item.id} className="exercise-row clickable" onClick={() => addExercise(item)}><Dumbbell size={18} /><span className="exercise-info"><b>{item.name}</b><small>{item.description ? `${item.muscle_group} · ${item.description}` : item.muscle_group}</small></span><Plus size={18} /></button>)}</div>;
  }
  const workoutState = {
    title,
    programName: state?.programName,
    programId: state?.programId,
    sessionId: state?.sessionId,
    isCustomProgram: state?.isCustomProgram,
    plannedDuration: state?.plannedDuration,
    sessionName: state?.sessionName,
    equipment: state?.equipment,
    difficulty: state?.difficulty,
    draftId,
    startedAt,
    seconds,
    exercises,
    baseReferences,
    updatedReferences,
  };
  const openExerciseDetail = (exercise, exerciseIndex) => {
    workoutDrafts.set(draftId, workoutState);
    window.history.replaceState({ ...window.history.state, usr: workoutState }, '');
    navigate('/exercise', { state: { exercise, exerciseIndex, workoutState } });
  };
  return (
    <div className="page-stack workout-level-page">
      <header className="training-level-header">
        <button type="button" className="training-back-button" aria-label="Retour aux programmes" onClick={() => navigate('/train', { state: { selectedProgramId: state?.programId } })}><Icon name="back" size={21} /></button>
        <span>{title}</span>
        <div className="workout-header-status">
          <span className={`workout-mode-badge ${isActive ? 'active' : 'preview'}`}>{isActive ? 'En cours' : 'Aperçu'}</span>
          <span className={`timer-badge ${isActive ? '' : 'timer-preview'}`}>{isActive && <span className="workout-live-dot" aria-label="Séance en cours" />}<Timer size={16} /> {elapsed}</span>
        </div>
      </header>
      <div className="workout-level-title">
        <p>{state?.programName || 'Séance libre'}</p>
        <h1>{state?.sessionName || title}</h1>
      </div>
      {isActive ? <div className="workout-autosaved" role="status">{error ? 'Sauvegarde à vérifier' : 'Auto-sauvegardé'}</div> : <>
        <button type="button" className="button primary wide workout-start-button" onClick={beginWorkout}><Play size={18} fill="currentColor" /> Démarrer la séance</button>
        <p className="workout-preview-info">Mode aperçu : tu vois les exercices et les poids recommandés sans lancer le chrono. Modifie la structure si besoin.</p>
      </>}
      {notice && <p className="success" role="status">{notice}</p>}
      <div className="workout-metadata">
        <span><Icon name="dumbbell" size={16} /><small>Type</small><b>Ensemble</b></span>
        <span><small>Difficulté</small><b>{state?.difficulty || 'Facile'}</b></span>
        <span><small>Temps</small><b>{state?.plannedDuration || Math.max(1, Math.round(seconds / 60))} min</b></span>
        <span><small>Partie</small><b>1/{Math.max(1, Math.ceil(exercises.length / 3))}</b></span>
      </div>
      <div className="workout-equipment"><small>Équipement</small><span><Icon name="barbell" size={17} /> {state?.equipment || 'Banc'}</span></div>
      <h2 className="workout-section-title">Exercices</h2>
      <SortableExercises items={exercises} onChange={setExercises}>{(exercise, exerciseIndex) => (
        <div key={`${exercise.id}-${exercise.name}-${exerciseIndex}`}>
          <div className="workout-exercise-row">
            <button type="button" className="workout-exercise-open" onClick={() => openExerciseDetail(exercise, exerciseIndex)}>
              <span className="workout-exercise-icon"><Icon name={exerciseIconName(exercise)} size={28} /></span>
              <span className="workout-exercise-copy"><b>{exercise.name}</b><small>{exercise.sets.length} séries · {exercise.sets[0]?.reps || exercise.reps || 8} répétitions</small></span>
            </button>
            <button type="button" className="workout-exercise-delete" aria-label={`Supprimer ${exercise.name} de la séance`} onClick={() => deleteExercise(exerciseIndex)}><Trash2 size={17} /></button>
            <button type="button" className="workout-exercise-action" aria-label={`Ouvrir ${exercise.name}`} onClick={() => openExerciseDetail(exercise, exerciseIndex)}><Icon name="arrow" size={18} /></button>
          </div>
          {exercise.sets.map((set, setIndex) => {
            const recommendation = recommendationForSet(exercise, setIndex, profile, baseReferences[exercise.name]);
            const fields = <div className="workout-set-entry">
            <span className="set-num">Série {setIndex + 1}</span>
            <label>Poids (lbs)<input type="number" min="0" step="0.5" disabled={!isActive} placeholder={recommendation.weight ? `${recommendation.weight} (recommandé)` : 'À saisir'} value={set.weight} onChange={(event) => updateSet(exerciseIndex, setIndex, 'weight', event.target.value)} /></label>
            <label>Répétitions<input type="number" min="1" disabled={!isActive} placeholder={`${recommendation.reps} (recommandé)`} value={set.reps} onChange={(event) => updateSet(exerciseIndex, setIndex, 'reps', event.target.value)} /></label>
          </div>;
            return isActive ? <SwipeableSet key={set.id} done={Boolean(set.done)} onToggle={() => toggleSet(exerciseIndex, setIndex)} onDelete={() => deleteSet(exerciseIndex, setIndex)}>{fields}</SwipeableSet>
              : <div className="workout-preview-set" key={set.id}>{fields}<button type="button" className="icon-button destructive-icon" aria-label={`Supprimer la série ${setIndex + 1} de ${exercise.name}`} onClick={() => deleteSet(exerciseIndex, setIndex)}><Trash2 size={16} /></button></div>;
          })}
          {updatedReferences[exercise.name] && <p className="workout-reference-notice" role="status">Poids de référence mis à jour : {updatedReferences[exercise.name].weight} lbs × {updatedReferences[exercise.name].reps} reps — appliqué aux séries suivantes et aux prochaines séances.</p>}
          <div className="workout-set-actions"><button type="button" className="link-button" onClick={() => addSet(exerciseIndex)}>+ Ajouter une série</button>{isActive && references[exercise.name] && <button type="button" className="link-button" onClick={() => resetReference(exercise)}>Réinitialiser la référence</button>}</div>
        </div>
      )}</SortableExercises>
      <button className="button secondary wide" onClick={() => setShowLibrary(true)}><Icon name="plus" size={17} /> Ajouter un exercice</button>
      <ErrorMessage>{error}</ErrorMessage>
      {isActive ? <>
        <button className="button primary wide workout-save-button" disabled={busy || !exercises.length} onClick={save}><Icon name="record" size={18} /> {busy ? 'Enregistrement…' : 'Terminer et enregistrer la séance'}</button>
        <button type="button" className="button secondary wide" disabled={busy} onClick={() => navigate('/train', { state: { selectedProgramId: state?.programId } })}>Laisser la séance en cours</button>
        <p className="workout-save-disclaimer">Une fois enregistrée, cette séance sera ajoutée à votre journal d’entraînement.</p>
      </> : <p className="workout-save-disclaimer">Aperçu : la structure que tu modifies ici est sauvegardée pour la prochaine fois</p>}
    </div>
  );
}

function StrengthChart({ points }) {
  const width = 720;
  const height = 220;
  const padding = { top: 20, right: 24, bottom: 30, left: 44 };
  const values = points.flatMap((point) => [point.bench, point.deadlift, point.squat]).filter((value) => value > 0);
  const max = Math.max(100, ...values) * 1.12;
  const min = 0;
  const x = (index) => padding.left + index * ((width - padding.left - padding.right) / Math.max(points.length - 1, 1));
  const y = (value) => height - padding.bottom - ((value - min) / (max - min)) * (height - padding.top - padding.bottom);
  const series = [
    { key: 'bench', color: '#ef4444', label: 'Bench' },
    { key: 'deadlift', color: '#1e6fff', label: 'Deadlift' },
    { key: 'squat', color: '#ec4899', label: 'Squat' },
  ];
  return (
    <div className="chart-wrap">
      <div className="chart-legend">{series.map((item) => <span key={item.key}><i style={{ background: item.color }} />{item.label}</span>)}</div>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Progression des 1RM en livres">
        {[0, 0.25, 0.5, 0.75, 1].map((step) => <g key={step}><line x1={padding.left} x2={width - padding.right} y1={y(max * step)} y2={y(max * step)} className="chart-grid" /><text x="4" y={y(max * step) + 4} className="chart-label">{Math.round(max * step)}</text></g>)}
        {series.map((item) => {
          const valid = points.map((point, index) => ({ index, value: point[item.key] })).filter((point) => point.value > 0);
          if (!valid.length) return null;
          const path = valid.map((point, position) => `${position ? 'L' : 'M'} ${x(point.index)} ${y(point.value)}`).join(' ');
          return <g key={item.key}><path d={path} fill="none" stroke={item.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />{valid.map((point) => <circle key={point.index} cx={x(point.index)} cy={y(point.value)} r="4" fill={item.color} />)}</g>;
        })}
        {points.map((point, index) => index % 2 === 0 && <text key={point.label} x={x(index)} y={height - 7} textAnchor="middle" className="chart-label">{point.label}</text>)}
      </svg>
    </div>
  );
}

function useStrengthHistory(userId, profile) {
  const [points, setPoints] = useState([]);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
      try {
        const { data, error: setsError } = await supabase.from('workout_sets')
          .select('exercise_name,weight_kg,reps,workout:workouts!inner(created_at,user_id)')
          .eq('workout.user_id', userId).order('created_at', { referencedTable: 'workouts', ascending: true }).limit(2000);
        
        // If query fails due to RLS or other issues, fall back to empty data (use profile 1RM only)
        if (setsError) {
          console.warn('[StrengthChart] Error loading workout sets:', setsError);
          // Will use profile 1RM as fallback below
        }
        
        const weeks = Array.from({ length: 10 }, (_, index) => {
          const date = new Date();
          date.setDate(date.getDate() - (9 - index) * 7);
          date.setHours(0, 0, 0, 0);
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          return { date: weekStart, label: weekStart.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }), bench: 0, deadlift: 0, squat: 0 };
        });
        
        for (const row of data || []) {
          const name = row.exercise_name?.toLowerCase() || '';
          const field = /bench|chest press|développé couché/i.test(name) ? 'bench'
            : /deadlift|soulevé de terre/i.test(name) ? 'deadlift'
              : /squat/i.test(name) ? 'squat' : null;
          if (!field) continue;
          const at = new Date(row.workout.created_at);
          const week = weeks.findLast((candidate) => at >= candidate.date);
          if (!week) continue;
          const e1rmLbs = estimatedOneRm(Number(row.weight_kg) * 2.2046226218, row.reps);
          week[field] = Math.max(week[field], Math.round(e1rmLbs));
        }
        
        // Always fill with profile 1RM data to ensure graph is not empty
        if (Number(profile?.bench_1rm)) weeks[0].bench = Math.max(weeks[0].bench, Number(profile.bench_1rm));
        if (Number(profile?.deadlift_1rm)) weeks[0].deadlift = Math.max(weeks[0].deadlift, Number(profile.deadlift_1rm));
        if (Number(profile?.squat_1rm)) weeks[0].squat = Math.max(weeks[0].squat, Number(profile.squat_1rm));
        
        setPoints(weeks);
        setError('');
      } catch (loadError) {
        console.error('[StrengthChart] Unexpected error:', loadError);
        // Create weeks with profile 1RM only
        const weeks = Array.from({ length: 10 }, (_, index) => {
          const date = new Date();
          date.setDate(date.getDate() - (9 - index) * 7);
          date.setHours(0, 0, 0, 0);
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          return { 
            date: weekStart, 
            label: weekStart.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }), 
            bench: Number(profile?.bench_1rm) || 0, 
            deadlift: Number(profile?.deadlift_1rm) || 0, 
            squat: Number(profile?.squat_1rm) || 0 
          };
        });
        setPoints(weeks);
        setError('');
      }
  }, [profile?.bench_1rm, profile?.deadlift_1rm, profile?.squat_1rm, userId]);
  useEffect(() => {
    load().catch((loadError) => setError(blankError(loadError)));
    const refresh = (event) => event.detail.tasks.push(load());
    window.addEventListener('axia:pull-refresh', refresh);
    return () => window.removeEventListener('axia:pull-refresh', refresh);
  }, [load]);
  return { points, error };
}

function YouScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const profile = useAuthStore((state) => state.profile);
  const refreshProfile = useAuthStore((state) => state.refreshProfile);
  const signOut = useAuthStore((state) => state.signOut);
  const avatarInput = useRef(null);
  const [workouts, setWorkouts] = useState([]);
  const [workoutHistory, setWorkoutHistory] = useState([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [streak, setStreak] = useState(0);
  const [profilePhotos, setProfilePhotos] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [profileMediaTab, setProfileMediaTab] = useState('photos');
  const [volume, setVolume] = useState(0);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);
  const [error, setError] = useState('');
  const [workoutNotice] = useState(location.state?.workoutNotice || '');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [bmiOpen, setBmiOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const { points, error: chartError } = useStrengthHistory(profile.id, profile);
  const trainingPrograms = useMemo(() => {
    let overrides = {};
    try { overrides = readProgramSessionOverrides(profile.id); } catch { overrides = {}; }
    return [...readCustomPrograms(profile.id), ...programs.map((program) => ({ ...withSessionIds(program), ...overrides[program.id] }))];
  }, [profile.id]);
  const loadProfileData = useCallback(async () => {
    const [followersResult, followingResult, postResult] = await Promise.all([
      supabase.from('follows').select('following_id', { count: 'exact', head: true }).eq('following_id', profile.id),
      supabase.from('follows').select('follower_id', { count: 'exact', head: true }).eq('follower_id', profile.id),
      supabase.from('posts').select('id,user_id,photo_url,selfie_url,caption,created_at')
        .eq('user_id', profile.id).or('photo_url.not.is.null,selfie_url.not.is.null')
        .order('created_at', { ascending: false }).limit(100),
    ]);
    const queryError = followersResult.error || followingResult.error || postResult.error;
    if (queryError) throw queryError;
    const history = [];
    for (let offset = 0; ; offset += 1000) {
      const { data, error: datesError } = await supabase.from('workouts').select('id,title,program_id,duration_min,created_at')
        .eq('user_id', profile.id).order('created_at', { ascending: false }).order('id', { ascending: false })
        .range(offset, offset + 999);
      if (datesError) throw datesError;
      history.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    const recentWorkouts = history.slice(0, 200);
    const workoutIds = recentWorkouts.map((workout) => workout.id);
    if (workoutIds.length) {
      const { data: sets, error: setsError } = await supabase.from('workout_sets')
        .select('weight_kg,reps').in('workout_id', workoutIds);
      if (setsError) throw setsError;
      setVolume((sets || []).reduce((sum, set) => sum + Number(set.weight_kg || 0) * Number(set.reps || 0) * 2.2046226218, 0));
    } else {
      setVolume(0);
    }
    setWorkouts(recentWorkouts);
    setWorkoutHistory(history);
    setHistoryLoaded(true);
    setStreak(workoutStreak(history.map((workout) => workout.created_at)));
    setProfilePhotos(postResult.data || []);
    setFollowers(followersResult.count || 0);
    setFollowing(followingResult.count || 0);
  }, [profile.id]);
  useEffect(() => {
    loadProfileData().catch((loadError) => setError(blankError(loadError))).finally(() => setLoading(false));
  }, [loadProfileData]);
  useEffect(() => {
    const refresh = (event) => {
      setError('');
      event.detail.tasks.push(loadProfileData(), refreshProfile());
    };
    window.addEventListener('axia:pull-refresh', refresh);
    return () => window.removeEventListener('axia:pull-refresh', refresh);
  }, [loadProfileData, refreshProfile]);
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState(false);
  const [editName, setEditName] = useState(profile.display_name || '');
  const [editBio, setEditBio] = useState(profile.bio || '');
  const saveProfile = async () => {
    setBusy(true);
    setError('');
    try {
      const { error: saveError } = await supabase.from('profiles').update({ display_name: editName.trim(), bio: editBio.trim() }).eq('id', profile.id);
      if (saveError) throw saveError;
      await refreshProfile();
      setEdit(false);
    } catch (saveError) {
      setError(blankError(saveError));
    } finally { setBusy(false); }
  };
  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choisissez une image JPEG, PNG ou WebP.');
      return;
    }
    setAvatarBusy(true);
    setError('');
    try {
      const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
      const avatarPath = await uploadMedia(file, 'avatars', profile.id, extension);
      const { error: updateError } = await supabase.from('profiles').update({ avatar_url: avatarPath }).eq('id', profile.id);
      if (updateError) throw updateError;
      await refreshProfile();
    } catch (uploadError) {
      setError(blankError(uploadError));
    } finally { setAvatarBusy(false); }
  };
  const deletePost = async (post) => {
    const { data: deletedPost, error: deleteError } = await supabase.from('posts')
      .delete().eq('id', post.id).eq('user_id', profile.id).select('id').maybeSingle();
    if (deleteError) throw deleteError;
    if (deletedPost?.id !== post.id) throw new Error('La publication n’a pas été supprimée. Vérifiez la permission RLS posts_delete_own.');
    setProfilePhotos((current) => current.filter((item) => item.id !== post.id));
    setSelectedPhoto((current) => current?.id === post.id ? null : current);
  };
  const totalMinutes = workouts.reduce((sum, workout) => sum + Number(workout.duration_min || 0), 0);
  if (loading) return <LoadingSkeleton />;
  return (
    <div className="page-stack">
      <PageTitle action={<Link className="icon-button" to="/settings" aria-label="Réglages"><Settings size={19} /></Link>}>Profil</PageTitle>
      {workoutNotice && <p className="success" role="status">{workoutNotice}</p>}
      <Card className="profile-card">
        <Avatar src={profile.avatar_url} name={profile.display_name} size={76} />
        <div className="profile-main">
          <h2>{profile.display_name || 'Athlète Axia'}</h2>
          <p className="muted">@{profile.username}</p>
          <div className="profile-counts">
            <button className="button-link" onClick={() => navigate(`/follows/${profile.id}/followers`)} style={{ cursor: 'pointer', color: 'inherit' }}>
              <b>{followers}</b> abonnés <span style={{ color: '#1e6fff' }}>›</span>
            </button>
            <button className="button-link" onClick={() => navigate(`/follows/${profile.id}/following`)} style={{ cursor: 'pointer', color: 'inherit' }}>
              <b>{following}</b> abonnements <span style={{ color: '#1e6fff' }}>›</span>
            </button>
          </div>
          <div className="profile-bio-row">
            <p>{profile.bio || <span className="muted">Aucune bio</span>}</p>
            <button type="button" className="link-button" onClick={() => setEdit(true)}>{profile.bio ? 'Modifier la bio' : 'Ajouter une bio'}</button>
          </div>
          <GymBroSection profile={profile} refreshProfile={refreshProfile} />
        </div>
        <input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={uploadAvatar} />
        <div className="profile-actions">
          <button className="button secondary" disabled={avatarBusy} onClick={() => avatarInput.current?.click()}><Camera size={16} />{avatarBusy ? 'Envoi…' : 'Changer la photo'}</button>
          <button className="button secondary" onClick={() => setEdit(!edit)}>Modifier le profil</button>
        </div>
      </Card>
      {edit && <Card className="stack profile-edit-card">
        <label>Nom affiché<input value={editName} onChange={(event) => setEditName(event.target.value)} /></label>
        <label>Bio<textarea value={editBio} onChange={(event) => setEditBio(event.target.value)} maxLength={160} /></label>
        <div className="profile-actions">
          <button className="button secondary" disabled={busy} onClick={() => setEdit(false)}>Annuler</button>
          <button className="button primary" disabled={busy} onClick={saveProfile}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
        </div>
      </Card>}
      <div className="stat-grid"><Stat label="Séances" value={workouts.length} icon={<Dumbbell />} /><Stat label="Temps" value={`${Math.floor(totalMinutes / 60)} h`} icon={<Clock3 />} /><Stat label="Volume" value={`${volume.toLocaleString('fr-CA')} lbs`} icon={<BarChart3 />} /><button type="button" className="card stat-card bmi-card" onClick={() => setBmiOpen(true)}><Activity size={18} /><b style={{ color: bmiColor(profile.bmi) }}>{profile.bmi == null ? '—' : Number(profile.bmi).toFixed(1)}</b><small>IMC</small></button></div>
      <Card className="streak-card"><span aria-hidden="true">🔥</span><b>{streak} jour{streak > 1 ? 's' : ''}</b><span>de streak</span></Card>
      {bmiOpen && <BmiDialog profile={profile} onClose={() => setBmiOpen(false)} refreshProfile={refreshProfile} />}
      <Card><div className="section-heading"><div><h2>Progression de force</h2><p className="muted">Estimation 1RM par semaine · lbs</p></div></div><StrengthChart points={points} /><ErrorMessage>{chartError}</ErrorMessage></Card>
      {historyLoaded ? <CurrentTraining workouts={workoutHistory} programs={trainingPrograms} exerciseIconName={exerciseIconName} />
        : <section><h2>Entraînement actuel</h2><p className="muted">Impossible de charger l’historique.</p></section>}
      <Card className="profile-media-section">
        <div className="profile-media-tabs" role="tablist" aria-label="Publications du profil">
          <button type="button" role="tab" aria-selected={profileMediaTab === 'photos'} className={profileMediaTab === 'photos' ? 'active' : ''} onClick={() => setProfileMediaTab('photos')}>
            <Grid3x3 size={19} /><span>Photos</span>
          </button>
          <button type="button" role="tab" aria-selected={profileMediaTab === 'videos'} className={profileMediaTab === 'videos' ? 'active' : ''} onClick={() => setProfileMediaTab('videos')}>
            <Play size={19} /><span>Vidéos</span>
          </button>
          <button type="button" role="tab" aria-selected={profileMediaTab === 'saved'} className={profileMediaTab === 'saved' ? 'active' : ''} onClick={() => setProfileMediaTab('saved')}>
            <span>Enregistrés</span>
          </button>
        </div>
        {profileMediaTab === 'photos' && (profilePhotos.length
          ? <div className="photo-grid profile-photo-grid">{profilePhotos.map((post) => (
            <div className="profile-photo-tile" key={post.id}>
              <button type="button" className="profile-photo-open" onClick={() => setSelectedPhoto(post)} aria-label="Agrandir la photo publiée">
                <MediaImage src={post.photo_url || post.selfie_url} alt="Photo publiée" />
                {post.photo_url && post.selfie_url && <MediaImage className="profile-photo-selfie" src={post.selfie_url} alt="Selfie publié" />}
              </button>
              <PostOptions post={post} currentUserId={profile.id} onDelete={deletePost} />
            </div>
          ))}</div>
          : <p className="muted">Aucune photo publiée pour l’instant.</p>)}
        {profileMediaTab === 'videos' && <p className="muted">Aucune vidéo pour l’instant.</p>}
        {profileMediaTab === 'saved' && <SavedPosts userId={profile.id} />}
      </Card>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
          <h2 style={{ flex: 1 }}>Programme Physio</h2>
          {!profile.show_physio_public && (
            <button
              className="button-link"
              onClick={() => navigate('/settings')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#9ca3af', fontSize: '0.875rem' }}
              title="Vos programmes physio sont actuellement privés"
            >
              🔒 Privé
            </button>
          )}
        </div>
        <p className="muted" style={{ marginBottom: '1rem' }}>Vos programmes de réhabilitation et exercices</p>
        <button
          className="button primary"
          onClick={() => navigate('/physio')}
          style={{ width: '100%' }}
        >
          <Heart size={16} /> Voir mes programmes
        </button>
      </Card>
      <Card><h2>Badges</h2><div className="badge-grid">{[
        ['Premier streak', streak > 0, <Flame key="streak" />], ['10 séances', workouts.length >= 10, <Trophy key="workouts" />],
        ['Force', volume >= 10000, <Dumbbell key="strength" />], ['Social', followers >= 10, <Users key="social" />],
      ].map(([label, unlocked, icon]) => <div key={label} className={`badge ${unlocked ? 'earned' : ''}`}>{icon}<span>{label}</span></div>)}</div></Card>
      <ErrorMessage>{error}</ErrorMessage>
      <button className="button secondary" onClick={() => signOut().catch((signOutError) => setError(blankError(signOutError)))}><LogOut size={16} /> Se déconnecter</button>
      {selectedPhoto && <div className="modal-backdrop profile-photo-modal" onClick={() => setSelectedPhoto(null)}>
        <div className="profile-photo-dialog" role="dialog" aria-modal="true" aria-label="Photo publiée" onClick={(event) => event.stopPropagation()}>
          <button type="button" className="icon-button profile-photo-close" aria-label="Fermer la photo" onClick={() => setSelectedPhoto(null)}><X size={20} /></button>
          <MediaImage className="profile-photo-full" src={selectedPhoto.photo_url || selectedPhoto.selfie_url} alt="Photo publiée agrandie" />
          {selectedPhoto.photo_url && selectedPhoto.selfie_url && <MediaImage className="profile-photo-full-selfie" src={selectedPhoto.selfie_url} alt="Selfie publié" />}
          {selectedPhoto.caption && <p><SocialText text={selectedPhoto.caption} /></p>}
        </div>
      </div>}
    </div>
  );
}

function GymBroSection({ profile, refreshProfile }) {
  const [gymBro, setGymBro] = useState(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!profile.gym_bro_id) return () => { active = false; };
    supabase.from('profiles').select('id,display_name,username,avatar_url')
      .eq('id', profile.gym_bro_id).maybeSingle()
      .then(({ data, error: loadError }) => {
        if (loadError) throw loadError;
        if (active) setGymBro(data);
      })
      .catch((loadError) => { if (active) setError(blankError(loadError)); });
    return () => { active = false; };
  }, [profile.gym_bro_id]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      const term = query.trim().replace(/^@/, '').replace(/[^\p{L}\p{N}_]/gu, '');
      if (term.length < 2 || !searchOpen) {
        setResults([]);
        setSearching(false);
        return;
      }
      setSearching(true);
      try {
        const { data, error: searchError } = await supabase.from('profiles')
          .select('id,display_name,username,avatar_url')
          .ilike('username', `%${term}%`).neq('id', profile.id).limit(8);
        if (!active) return;
        if (searchError) {
          setError(blankError(searchError));
          setResults([]);
        } else setResults(data || []);
      } catch (searchError) {
        if (active) {
          setError(blankError(searchError));
          setResults([]);
        }
      } finally {
        if (active) setSearching(false);
      }
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [profile.id, query, searchOpen]);

  const updateGymBro = async (member) => {
    setBusy(true);
    setError('');
    try {
      const { error: updateError } = await supabase.from('profiles')
        .update({ gym_bro_id: member?.id || null }).eq('id', profile.id);
      if (updateError) throw updateError;
      setGymBro(member || null);
      setQuery('');
      setResults([]);
      setSearchOpen(false);
      await refreshProfile();
    } catch (saveError) {
      setError(blankError(saveError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="profile-gymbro-row">
        {gymBro
          ? <p>GymBro : <Link className="gym-bro-link" to={`/u/${gymBro.id}`}>@{gymBro.username}</Link></p>
          : <p><button type="button" className="link-button" onClick={() => { setError(''); setSearchOpen(true); }}>Ajouter un GymBro</button></p>}
        {gymBro && <button type="button" className="link-button" disabled={busy} onClick={() => { setError(''); setSearchOpen(true); }}>Modifier</button>}
      </div>
      {error && !searchOpen && <ErrorMessage>{error}</ErrorMessage>}
      {searchOpen && <div className="modal-backdrop" onClick={() => setSearchOpen(false)}>
        <section className="card gym-bro-dialog" role="dialog" aria-modal="true" aria-labelledby="gym-bro-dialog-title" onClick={(event) => event.stopPropagation()}>
          <div className="section-heading">
            <h2 id="gym-bro-dialog-title">Choisir un GymBro</h2>
            <button type="button" className="icon-button" aria-label="Fermer" onClick={() => setSearchOpen(false)}><X size={19} /></button>
          </div>
          <div className="gym-bro-search">
            <label htmlFor="gym-bro-username">Rechercher un nom d’utilisateur</label>
            <input id="gym-bro-username" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="@jeanmarc" autoCapitalize="none" autoFocus />
            {searching && <small className="muted">Recherche…</small>}
            {!searching && query.trim().length >= 2 && results.length === 0 && !error && <small className="muted">Aucun utilisateur trouvé.</small>}
            {results.length > 0 && <div className="gym-bro-results">{results.map((member) => (
              <button type="button" key={member.id} disabled={busy} onClick={() => updateGymBro(member)}>
                <Avatar src={member.avatar_url} name={member.display_name || member.username} size={34} />
                <span><b>{member.display_name || member.username}</b><small>@{member.username}</small></span>
                <Plus size={17} />
              </button>
            ))}</div>}
            {gymBro && <button type="button" className="link-button gym-bro-remove" disabled={busy} onClick={() => updateGymBro(null)}>Retirer le GymBro</button>}
          </div>
          <ErrorMessage>{error}</ErrorMessage>
        </section>
      </div>}
    </>
  );
}

function Stat({ label, value, icon }) {
  return <Card className="stat-card"><span>{icon}</span><b>{value}</b><small>{label}</small></Card>;
}

function bmiColor(value) {
  if (value == null) return 'inherit';
  return value < 18.5 ? '#3B82F6' : value < 25 ? '#22C55E' : value < 30 ? '#EF4444' : '#DC2626';
}

function BmiDialog({ profile, onClose, refreshProfile }) {
  const [weight, setWeight] = useState(profile.weight_kg ?? '');
  const [height, setHeight] = useState(profile.height_cm ?? '');
  const [unit, setUnit] = useState('kg');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const save = async (event) => {
    event.preventDefault();
    const kg = Number(weight) / (unit === 'lbs' ? 2.2046226218 : 1);
    const cm = Number(height);
    if (!Number.isFinite(kg) || kg <= 0 || !Number.isFinite(cm) || cm <= 0) {
      setError('Saisissez un poids et une taille valides.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { error: saveError } = await supabase.from('profiles').update({
        weight_kg: Number(kg.toFixed(2)), height_cm: cm, bmi: Number((kg / (cm / 100) ** 2).toFixed(1)),
      }).eq('id', profile.id);
      if (saveError) throw saveError;
      await refreshProfile();
      onClose();
    } catch (saveError) {
      setError(blankError(saveError));
    } finally { setBusy(false); }
  };
  return <div className="modal-backdrop" onClick={onClose}><form className="card stack bmi-dialog" role="dialog" aria-modal="true" aria-labelledby="bmi-title" onClick={(event) => event.stopPropagation()} onSubmit={save}>
    <h2 id="bmi-title">Calculer mon IMC</h2>
    <label>Poids<input type="number" step="any" min="0.01" required value={weight} onChange={(event) => setWeight(event.target.value)} /></label>
    <label>Unité<select value={unit} onChange={(event) => {
      const nextUnit = event.target.value;
      if (weight !== '') setWeight(String(Number((Number(weight) * (nextUnit === 'lbs' ? 2.2046226218 : 1 / 2.2046226218)).toFixed(2))));
      setUnit(nextUnit);
    }}><option value="kg">kg</option><option value="lbs">lbs</option></select></label>
    <label>Taille (cm)<input type="number" step="any" min="0.01" required value={height} onChange={(event) => setHeight(event.target.value)} /></label>
    <ErrorMessage>{error}</ErrorMessage>
    <div className="profile-actions"><button type="button" className="button secondary" onClick={onClose}>Annuler</button><button className="button primary" disabled={busy}>Enregistrer</button></div>
  </form></div>;
}

function PublicProfileScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const ownProfile = useAuthStore((state) => state.profile);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [tab, setTab] = useState('Activités');
  const [expandedWorkoutId, setExpandedWorkoutId] = useState(null);
  const [following, setFollowing] = useState(false);
  const [counts, setCounts] = useState({ followers: 0, following: 0 });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const { points, error: chartError } = useStrengthHistory(id, profile || {});
  const loadPublicProfile = useCallback(async () => {
    const [profileResult, postResult, workoutResult, followerResult, followingResult] = await Promise.all([
      supabase.from('profiles').select('id,display_name,username,avatar_url,bio,bench_1rm,deadlift_1rm,squat_1rm,show_physio_public').eq('id', id).single(),
      supabase.from('posts').select(postColumns).eq('user_id', id).order('created_at', { ascending: false }).limit(100),
      supabase.from('workouts').select('id,title,duration_min,created_at,workout_sets(id,exercise_name,weight_kg,reps,set_index)').eq('user_id', id).order('created_at', { ascending: false }).limit(100),
      supabase.from('follows').select('following_id', { count: 'exact', head: true }).eq('following_id', id),
      supabase.from('follows').select('follower_id', { count: 'exact', head: true }).eq('follower_id', id),
    ]);
    const queryError = [profileResult, postResult, workoutResult, followerResult, followingResult].find((item) => item.error)?.error;
    if (queryError) throw queryError;
    setProfile(profileResult.data);
    setPosts(postResult.data || []);
    setWorkouts(workoutResult.data || []);
    setCounts({ followers: followerResult.count || 0, following: followingResult.count || 0 });
    if (ownProfile.id !== id) {
      const relation = await supabase.from('follows').select('following_id').eq('follower_id', ownProfile.id).eq('following_id', id).maybeSingle();
      if (relation.error) throw relation.error;
      setFollowing(Boolean(relation.data));
    }
  }, [id, ownProfile.id]);
  useEffect(() => {
    loadPublicProfile().catch((loadError) => setError(blankError(loadError)));
  }, [loadPublicProfile]);
  useEffect(() => {
    const refresh = (event) => {
      setError('');
      event.detail.tasks.push(loadPublicProfile());
    };
    window.addEventListener('axia:pull-refresh', refresh);
    return () => window.removeEventListener('axia:pull-refresh', refresh);
  }, [loadPublicProfile]);
  const toggleFollow = async () => {
    const result = following
      ? await supabase.from('follows').delete().eq('follower_id', ownProfile.id).eq('following_id', id)
      : await supabase.from('follows').insert({ follower_id: ownProfile.id, following_id: id });
    if (result.error) setError(result.error.message);
    else { setFollowing(!following); setCounts((current) => ({ ...current, followers: current.followers + (following ? -1 : 1) })); }
  };
  const shareProfile = async () => {
    try {
      const url = `${window.location.origin}${import.meta.env.BASE_URL}u/${id}`;
      if (navigator.share) await navigator.share({ title: 'Profil Axia', url });
      else {
        await navigator.clipboard.writeText(url);
        setNotice('Lien du profil copié.');
      }
    } catch (shareError) {
      if (shareError.name !== 'AbortError') setError(blankError(shareError));
    }
  };
  const deletePost = async (post) => {
    const { data: deletedPost, error: deleteError } = await supabase.from('posts')
      .delete().eq('id', post.id).eq('user_id', ownProfile.id).select('id').maybeSingle();
    if (deleteError) throw deleteError;
    if (deletedPost?.id !== post.id) throw new Error('La publication n’a pas été supprimée. Vérifiez la permission RLS posts_delete_own.');
    setPosts((current) => current.filter((item) => item.id !== post.id));
  };
  if (!profile) return error ? <ErrorMessage>{error}</ErrorMessage> : <LoadingSkeleton />;
  return (
    <div className="page-stack">
      <PageTitle action={<div className="profile-actions"><button className="icon-button" onClick={shareProfile} aria-label="Partager le profil"><Share2 size={19} /></button><button className="icon-button" onClick={() => history.back()} aria-label="Retour"><ArrowLeft size={19} /></button></div>}>Profil</PageTitle>
      {notice && <p className="success" role="status">{notice}</p>}
      <Card className="profile-card"><Avatar src={profile.avatar_url} name={profile.display_name} size={76} /><div className="profile-main"><h2>{profile.display_name}</h2><p className="muted">@{profile.username}</p><div className="profile-counts">
            <button className="button-link" onClick={() => navigate(`/follows/${id}/followers`)} style={{ cursor: 'pointer', color: 'inherit' }}>
              <b>{counts.followers}</b> abonnés <span style={{ color: '#1e6fff' }}>›</span>
            </button>
            <button className="button-link" onClick={() => navigate(`/follows/${id}/following`)} style={{ cursor: 'pointer', color: 'inherit' }}>
              <b>{counts.following}</b> abonnements <span style={{ color: '#1e6fff' }}>›</span>
            </button>
          </div></div>{ownProfile.id !== id && <div className="profile-actions public-profile-actions"><button className={`button ${following ? 'secondary' : 'primary'}`} onClick={toggleFollow}>{following ? 'Abonné ✓' : 'Suivre'}</button><Link className="button secondary" to={`/inbox/${id}`} aria-label="Envoyer un message"><MessageSquare size={17} /> Message</Link></div>}</Card>
      <div className="tabs">{['Activités', 'Entraînement', 'Photos', 'Stats'].map((item) => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{item}</button>)}</div>
      {tab === 'Activités' && <>{posts.map((post) => <PostCard key={post.id} post={{ ...post, display_name: profile.display_name, username: profile.username, avatar_url: profile.avatar_url }} currentUserId={ownProfile.id} onDelete={deletePost} />)}{workouts.map((workout) => <Card className="workout-history" key={workout.id}><Dumbbell size={18} /><div><b>{workout.title}</b><small>{workout.duration_min || 0} min · {new Date(workout.created_at).toLocaleDateString('fr-FR')}</small></div></Card>)}</>}
      {tab === 'Entraînement' && (workouts.length > 0 ? <div>{workouts.slice(0, 10).map((workout) => (
        <Card key={workout.id} style={{ cursor: 'pointer' }} onClick={() => setExpandedWorkoutId(expandedWorkoutId === workout.id ? null : workout.id)}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ flex: 1 }}>
              <b>{workout.title || 'Séance sans titre'}</b>
              <small style={{ display: 'block', color: '#8BA3C7', marginTop: '0.25rem' }}>{workout.duration_min || 0} min · {new Date(workout.created_at).toLocaleDateString('fr-FR')}</small>
            </div>
            <ChevronDown size={20} style={{ color: '#8BA3C7', transform: expandedWorkoutId === workout.id ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
          </div>
          {expandedWorkoutId === workout.id && (workout.workout_sets && workout.workout_sets.length > 0 ? (
            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #334155' }}>
              {Object.entries(
                workout.workout_sets.reduce((acc, set) => {
                  const ex = set.exercise_name || 'Exercice inconnu';
                  if (!acc[ex]) acc[ex] = [];
                  acc[ex].push(set);
                  return acc;
                }, {})
              ).map(([exercise, sets]) => (
                <div key={exercise} style={{ marginBottom: '0.75rem' }}>
                  <p style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.25rem' }}>{exercise}</p>
                  {sets.sort((a, b) => (a.set_index || 0) - (b.set_index || 0)).map((set, idx) => (
                    <small key={idx} style={{ display: 'block', color: '#9ca3af', marginLeft: '0.5rem' }}>
                      Série {(set.set_index || idx + 1)} · {Number(set.weight_kg * 2.2046226218).toFixed(0)} lbs × {set.reps} reps
                    </small>
                  ))}
                </div>
              ))}
            </div>
          ) : <p style={{ marginTop: '0.75rem', color: '#6b7280', fontSize: '0.875rem' }}>Aucun exercice enregistré</p>)}
        </Card>
      ))}</div> : <Empty>Aucun entraînement enregistré</Empty>)}
      {tab === 'Photos' && <div className="photo-grid profile-photo-grid">{posts.filter((post) => post.photo_url || post.selfie_url).map((post) => (
        <div className="profile-photo-tile" key={post.id}>
          <div className="profile-photo-open"><MediaImage src={post.photo_url || post.selfie_url} alt="Photo publiée" /></div>
          <PostOptions post={post} currentUserId={ownProfile.id} onDelete={deletePost} />
        </div>
      ))}</div>}
      {tab === 'Stats' && (
        <Card>
          <div className="stat-grid">
            <Stat label="Séances" value={workouts.length} icon={<Dumbbell />} />
            <Stat label="Bench" value={`${profile.bench_1rm || 0} lbs`} icon={<Activity />} />
            <Stat label="Deadlift" value={`${profile.deadlift_1rm || 0} lbs`} icon={<Activity />} />
            <Stat label="Squat" value={`${profile.squat_1rm || 0} lbs`} icon={<Activity />} />
          </div>
          <StrengthChart points={points} />
          {!points.some((p) => p.bench || p.deadlift || p.squat) && <p style={{ marginTop: '1rem', color: '#8BA3C7', fontSize: '0.875rem', textAlign: 'center' }}>Aucune donnée de progression enregistrée</p>}
          {chartError && <ErrorMessage>{chartError}</ErrorMessage>}
        </Card>
      )}
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </div>
  );
}

function CommentsScreen() {
  const { postId } = useParams();
  const profile = useAuthStore((state) => state.profile);
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const load = useCallback(async (pageCursor = null) => {
    let request = supabase.from('comments')
      .select('id,post_id,user_id,text,created_at').eq('post_id', postId)
      .order('created_at').order('id').limit(10);
    if (pageCursor) request = request.or(cursorFilter(pageCursor, true));
    const { data, error: commentsError } = await request;
    if (commentsError) throw commentsError;
    const ids = [...new Set((data || []).map((row) => row.user_id))];
    const people = ids.length ? await supabase.from('profiles').select('id,display_name,username,avatar_url').in('id', ids) : { data: [], error: null };
    if (people.error) throw people.error;
    const byId = new Map((people.data || []).map((person) => [person.id, person]));
    return (data || []).map((comment) => ({ ...comment, author: byId.get(comment.user_id) }));
  }, [postId]);
  useEffect(() => {
    let active = true;
    load().then((items) => { if (active) { setComments(items); setCursor(items.at(-1) || null); setHasMore(items.length === 10); } })
      .catch((loadError) => { if (active) setError(blankError(loadError)); });
    return () => { active = false; };
  }, [load]);
  const loadMore = async () => {
    setLoadingMore(true);
    setError('');
    try {
      const items = await load(cursor);
      setComments((current) => [...current, ...items.filter((item) => !current.some((comment) => comment.id === item.id))]
        .sort((left, right) => left.created_at.localeCompare(right.created_at) || left.id.localeCompare(right.id)));
      setCursor(items.at(-1) || cursor);
      setHasMore(items.length === 10);
    } catch (loadError) { setError(blankError(loadError)); }
    finally { setLoadingMore(false); }
  };
  const send = async (event) => {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    setBusy(true);
    setError('');
    const { data, error: sendError } = await supabase.from('comments')
      .insert({ post_id: postId, user_id: profile.id, text: body })
      .select('id,post_id,user_id,text,created_at').single();
    if (sendError) setError(sendError.message);
    else { setComments((current) => [...current, { ...data, author: profile }]); setText(''); }
    setBusy(false);
  };
  const deleteComment = async (comment) => {
    if (!window.confirm('Supprimer ce commentaire ?')) return;
    setError('');
    try {
      const { data, error: deleteError } = await supabase.from('comments')
        .delete().eq('id', comment.id).eq('user_id', profile.id).select('id').maybeSingle();
      if (deleteError) throw deleteError;
      if (!data) throw new Error('Le commentaire n’a pas été supprimé.');
      setComments((current) => current.filter((item) => item.id !== comment.id));
    } catch (deleteError) {
      setError(blankError(deleteError));
    }
  };
  return <div className="page-stack"><PageTitle action={<Link className="button secondary" to="/"><ArrowLeft size={16} /> Accueil</Link>}>Commentaires</PageTitle>{comments.length ? comments.map((comment) => {
    const name = comment.author?.display_name || comment.author?.username || 'Membre';
    const avatar = <Avatar src={comment.author?.avatar_url} name={name} size={36} />;
    const isOwn = comment.user_id === profile.id;
    return <Card className="comment-row" key={comment.id}>
      {isOwn ? avatar : <Link className="comment-author-link" to={`/u/${comment.user_id}`} aria-label={`Profil de ${name}`} onClick={(event) => event.stopPropagation()}>{avatar}</Link>}
      <div>{isOwn ? <b>{name}</b> : <Link className="comment-author-link" to={`/u/${comment.user_id}`} onClick={(event) => event.stopPropagation()}><b>{name}</b></Link>}<small>{timeAgo(comment.created_at)}</small><p><SocialText text={comment.text} /></p></div>
      {isOwn && <button className="icon-button comment-delete" type="button" aria-label="Supprimer le commentaire" onClick={() => deleteComment(comment)}><Trash2 size={16} /></button>}
    </Card>;
  }) : <Empty>Soyez le premier à commenter.</Empty>}{hasMore && <button className="button secondary" type="button" disabled={loadingMore} onClick={loadMore}>{loadingMore ? 'Chargement…' : 'Charger plus'}</button>}<form className="comment-form" onSubmit={send}><MentionInput userId={profile.id} value={text} onChange={setText} placeholder="Écrire un commentaire…" maxLength={1000} /><button className="button primary" disabled={busy || !text.trim()}><Send size={17} /> Envoyer</button></form><ErrorMessage>{error}</ErrorMessage></div>;
}

function CreatePostScreen() {
  const navigate = useNavigate();
  const profile = useAuthStore((state) => state.profile);
  const photoPreviewRef = useRef('');
  const selfiePreviewRef = useRef('');
  const [photo, setPhoto] = useState(null);
  const [selfie, setSelfie] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [selfiePreview, setSelfiePreview] = useState('');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => () => {
    if (photoPreviewRef.current) URL.revokeObjectURL(photoPreviewRef.current);
    if (selfiePreviewRef.current) URL.revokeObjectURL(selfiePreviewRef.current);
  }, []);
  const selectImage = (event, previewRef, setFile, setPreview) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Choisissez un fichier image valide.');
      return;
    }
    try {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      previewRef.current = URL.createObjectURL(file);
      setFile(file);
      setPreview(previewRef.current);
      setError('');
    } catch (previewError) {
      setError(blankError(previewError));
    }
  };
  const removeImage = (previewRef, setFile, setPreview) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = '';
    setFile(null);
    setPreview('');
  };
  const removePhoto = () => {
    removeImage(photoPreviewRef, setPhoto, setPhotoPreview);
    removeImage(selfiePreviewRef, setSelfie, setSelfiePreview);
  };
  const publish = async (event) => {
    event.preventDefault();
    if (!photo && !selfie && !caption.trim()) {
      setError('Ajoutez une photo ou une légende pour publier.');
      return;
    }
    const userId = asUuidOrNull(profile?.id);
    if (!userId) {
      setError('Votre session ne contient pas un identifiant de compte valide.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const extensionFor = (file) => file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
      const uploadPostImage = async (file, folder, label) => {
        try {
          return await uploadMedia(file, folder, userId, extensionFor(file));
        } catch (uploadError) {
          throw new Error(`Échec du téléversement (${label}) : ${blankError(uploadError)}`);
        }
      };
      const photoPath = photo ? await uploadPostImage(photo, 'posts', 'photo') : null;
      const selfiePath = selfie ? await uploadPostImage(selfie, 'selfies', 'selfie') : null;
      const { data: insertedPost, error: insertError } = await supabase.from('posts').insert({
        user_id: userId,
        caption: caption.trim() || null,
        photo_url: photoPath,
        selfie_url: selfiePath,
        activity_type: 'workout',
      }).select('id').single();
      if (insertError) throw insertError;
      if (!insertedPost?.id) throw new Error('La publication n’a pas été confirmée par Supabase.');
      feedCache.delete(userId);
      navigate('/');
    } catch (publishError) { setError(blankError(publishError)); }
    finally { setBusy(false); }
  };
  return (
    <div className="page-stack narrow">
      <PageTitle>Nouvelle publication</PageTitle>
      <Card><form className="stack" onSubmit={publish}>
        <div className="capture-pickers">
          <div className="file-picker-card">
            <label className="file-picker" htmlFor="post-photo">
              {photoPreview ? <img className="file-picker-preview" src={photoPreview} alt="Aperçu de la photo d’entraînement" /> : <Camera size={22} />}
              <b>Photo entraînement</b><small>{photo ? 'Photo prête' : 'Caméra arrière'}</small>
            </label>
            <input id="post-photo" className="file-picker-input" type="file" accept="image/*" capture="environment" onChange={(event) => selectImage(event, photoPreviewRef, setPhoto, setPhotoPreview)} />
            <div className="file-picker-actions">
              <label className="button secondary" htmlFor="post-photo">{photo ? 'Refaire' : 'Choisir'}</label>
              {photo && <button type="button" className="link-button" onClick={removePhoto}>Supprimer</button>}
            </div>
          </div>
          <div className="file-picker-card">
            <label className="file-picker" htmlFor="post-selfie">
              {selfiePreview ? <img className="file-picker-preview" src={selfiePreview} alt="Aperçu du selfie" /> : <ImagePlus size={22} />}
              <b>Selfie</b><small>{selfie ? 'Selfie prêt' : 'Caméra avant, facultatif'}</small>
            </label>
            <input id="post-selfie" className="file-picker-input" type="file" accept="image/*" capture="user" onChange={(event) => selectImage(event, selfiePreviewRef, setSelfie, setSelfiePreview)} />
            <div className="file-picker-actions">
              <label className="button secondary" htmlFor="post-selfie">{selfie ? 'Refaire' : 'Choisir'}</label>
              {selfie && <button type="button" className="link-button" onClick={() => removeImage(selfiePreviewRef, setSelfie, setSelfiePreview)}>Supprimer</button>}
            </div>
          </div>
        </div>
        <label>Légende<MentionInput multiline userId={profile.id} value={caption} onChange={setCaption} placeholder="Comment s’est passée votre séance ?" maxLength={1000} /></label>
        <ErrorMessage>{error}</ErrorMessage>
        <button className="button primary wide" disabled={busy || (!photo && !selfie && !caption.trim())}>{busy ? 'Publication…' : 'Partager'}</button>
      </form></Card>
    </div>
  );
}

function captureVideoFrame(video) {
  if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth || !video.videoHeight) return Promise.resolve(null);
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const context = canvas.getContext('2d');
  if (!context) return Promise.resolve(null);
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
}

function CreateStoryScreen() {
  const navigate = useNavigate();
  const profile = useAuthStore((state) => state.profile);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const [facing, setFacing] = useState('environment');
  const [backPhoto, setBackPhoto] = useState(null);
  const [frontPhoto, setFrontPhoto] = useState(null);
  const [selfieSkipped, setSelfieSkipped] = useState(false);
  const [video, setVideo] = useState(null);
  const [recording, setRecording] = useState(false);
  const [mode, setMode] = useState('PHOTO');
  const [flash, setFlash] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [cameraAvailable, setCameraAvailable] = useState(Boolean(navigator.mediaDevices?.getUserMedia));
  const [cameraReady, setCameraReady] = useState(false);
  const reviewing = Boolean(video || (backPhoto && (frontPhoto || selfieSkipped)));

  useEffect(() => {
    let active = true;
    if (reviewing) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      return () => { active = false; };
    }
    const start = async () => {
      setCameraReady(false);
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraAvailable(false);
        return;
      }
      try {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: mode === 'VIDÉO',
        });
        if (!active) { stream.getTracks().forEach((track) => track.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          if (videoRef.current.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) setCameraReady(true);
        }
        const track = stream.getVideoTracks()[0];
        const capability = track?.getCapabilities?.();
        if (capability?.torch) {
          try { await track.applyConstraints({ advanced: [{ torch: flash }] }); } catch { /* torch is optional */ }
        }
        setCameraAvailable(true);
        setError('');
      } catch (cameraError) {
        setCameraAvailable(false);
        setError(`Caméra inaccessible. Autorisez-la dans Safari ou choisissez une image : ${blankError(cameraError)}`);
      }
    };
    start();
    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [facing, flash, mode, reviewing]);

  const capture = async () => {
    if (mode === 'PHOTO' && (!cameraReady || !videoRef.current)) {
      setError('La caméra n’est pas encore prête. Réessayez dans un instant.');
      return;
    }
    if (mode === 'VIDÉO') {
      if (recording) {
        recorderRef.current?.stop();
        setRecording(false);
      } else {
        const stream = streamRef.current;
        if (!stream || !window.MediaRecorder) { setError('L’enregistrement vidéo n’est pas pris en charge par ce navigateur.'); return; }
        chunksRef.current = [];
        const mimeType = ['video/mp4', 'video/webm;codecs=vp8', 'video/webm'].find((type) => MediaRecorder.isTypeSupported(type));
        const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
        recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
        recorder.onstop = () => setVideo(new Blob(chunksRef.current, { type: recorder.mimeType || 'video/webm' }));
        recorderRef.current = recorder;
        recorder.start();
        setRecording(true);
      }
      return;
    }
    const frame = await captureVideoFrame(videoRef.current);
    if (!frame) { setError('Impossible de prendre la photo.'); return; }
    if (facing === 'environment') {
      setBackPhoto(frame);
      setFrontPhoto(null);
      setSelfieSkipped(false);
      setFacing('user');
    } else {
      setFrontPhoto(frame);
      setSelfieSkipped(false);
    }
  };

  const publish = async () => {
    if (!video && (!backPhoto || (!frontPhoto && !selfieSkipped))) {
      setError('Prenez la photo arrière, puis le selfie ou choisissez de publier sans selfie.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const blob = video || backPhoto;
      const ext = video ? (video.type.includes('mp4') ? 'mp4' : 'webm') : 'jpg';
      const mediaUrl = await uploadMedia(blob, 'stories', profile.id, ext);
      const selfieUrl = frontPhoto ? await uploadMedia(frontPhoto, 'stories', profile.id, 'jpg', 'selfies') : null;
      const { error: insertError } = await supabase.from('stories').insert({
        user_id: profile.id,
        media_url: mediaUrl,
        selfie_url: selfieUrl,
        media_type: video ? 'video' : 'image',
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });
      if (insertError) throw insertError;
      clearStoryCache();
      navigate('/');
    } catch (publishError) { setError(blankError(publishError)); }
    finally { setBusy(false); }
  };

  return (
    <div className="story-camera">
      <header><button className="icon-button light" onClick={() => navigate(-1)}><X size={21} /></button><b>AXIA · Nouvelle story</b><button className="icon-button light" onClick={() => setFlash(!flash)} aria-label="Flash"><Zap size={19} fill={flash ? 'currentColor' : 'none'} /></button></header>
      <div className="camera-preview">
        {cameraAvailable && !reviewing && <video ref={videoRef} autoPlay muted playsInline onCanPlay={() => setCameraReady(true)} />}
        {cameraAvailable && !cameraReady && !reviewing && <div className="camera-loading"><RefreshCw size={24} /><span>Préparation de la caméra…</span></div>}
        {!cameraAvailable && !backPhoto && <label className="camera-fallback"><Camera size={35} /><span>Choisir la photo arrière</span><input type="file" accept="image/*" capture="environment" onChange={(event) => { const file = event.target.files?.[0]; if (file) { setBackPhoto(file); setFacing('user'); } event.target.value = ''; }} /></label>}
        {!cameraAvailable && backPhoto && !frontPhoto && !selfieSkipped && <label className="camera-fallback"><Camera size={35} /><span>Choisir un selfie (facultatif)</span><input type="file" accept="image/*" capture="user" onChange={(event) => { setFrontPhoto(event.target.files?.[0] || null); event.target.value = ''; }} /></label>}
        {backPhoto && !reviewing && <img className="back-thumbnail" src={URL.createObjectURL(backPhoto)} alt="Photo arrière capturée" />}
        {reviewing && backPhoto && <img className="captured-main" src={URL.createObjectURL(backPhoto)} alt="Aperçu de la story" />}
        {reviewing && frontPhoto && <img className="captured-selfie" src={URL.createObjectURL(frontPhoto)} alt="Selfie" />}
        {video && <video className="captured-main" src={URL.createObjectURL(video)} controls playsInline />}
        {recording && <span className="recording-dot"><i /> REC</span>}
      </div>
      <div className="camera-controls">
        {!reviewing && <div className="camera-mode"><button className={mode === 'PHOTO' ? 'active' : ''} onClick={() => setMode('PHOTO')}>PHOTO</button><button className={mode === 'VIDÉO' ? 'active' : ''} onClick={() => setMode('VIDÉO')}>VIDÉO</button></div>}
        {!reviewing && <div className="capture-row"><button className={`capture-button ${recording ? 'recording' : ''}`} disabled={!cameraReady && !recording} onClick={capture} aria-label={recording ? 'Arrêter la vidéo' : 'Capturer'}><i /></button></div>}
        {backPhoto && !frontPhoto && !selfieSkipped && mode === 'PHOTO' && <button className="button secondary wide camera-next" onClick={() => setSelfieSkipped(true)}>Publier sans selfie</button>}
        {reviewing && <div className="camera-review-actions"><button className="button secondary" onClick={() => { setBackPhoto(null); setFrontPhoto(null); setSelfieSkipped(false); setVideo(null); setFacing('environment'); }}>Refaire</button><button className="button primary" disabled={busy} onClick={publish}>{busy ? 'Publication…' : 'Partager la story'}</button></div>}
        <ErrorMessage>{error}</ErrorMessage>
      </div>
    </div>
  );
}

function StoryViewerScreen() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const profile = useAuthStore((state) => state.profile);
  const [groups, setGroups] = useState([]);
  const [groupIndex, setGroupIndex] = useState(0);
  const [storyIndex, setStoryIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [closing, setClosing] = useState(false);
  const touchRef = useRef(null);
  const blockTapUntil = useRef(0);
  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data, error } = await supabase.from('stories').select('id,user_id,media_url,selfie_url,media_type,created_at,expires_at')
        .gt('expires_at', new Date().toISOString()).order('created_at', { ascending: true }).limit(200);
      if (error) throw error;
      const ids = [...new Set((data || []).map((story) => story.user_id))];
      const people = ids.length ? await supabase.from('profiles').select('id,display_name,username,avatar_url').in('id', ids) : { data: [], error: null };
      if (people.error) throw people.error;
      const byId = new Map((people.data || []).map((person) => [person.id, person]));
      const grouped = new Map();
      (data || []).forEach((story) => { const rows = grouped.get(story.user_id) || []; rows.push(story); grouped.set(story.user_id, rows); });
      const result = [...grouped].map(([id, stories]) => ({ id, profile: byId.get(id), stories })).filter((group) => group.profile);
      if (active) {
        setGroups(result);
        setGroupIndex(Math.max(0, result.findIndex((group) => group.id === userId)));
        setLoading(false);
      }
    };
    load().catch(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [userId]);
  const currentGroup = groups[groupIndex];
  const story = currentGroup?.stories[storyIndex];
  const advance = useCallback((direction) => {
    if (!currentGroup) return;
    if (direction > 0 && storyIndex + 1 < currentGroup.stories.length) setStoryIndex((index) => index + 1);
    else if (direction < 0 && storyIndex > 0) setStoryIndex((index) => index - 1);
    else {
      const next = groupIndex + direction;
      if (next < 0) { setGroupIndex(groups.length - 1); setStoryIndex(0); }
      else if (next >= groups.length) navigate('/');
      else { setGroupIndex(next); setStoryIndex(0); }
    }
  }, [currentGroup, storyIndex, groupIndex, groups.length, navigate]);
  useEffect(() => {
    if (!story || closing) return undefined;
    const timer = setTimeout(() => advance(1), story.media_type === 'video' ? 10000 : 5000);
    return () => clearTimeout(timer);
  }, [story, advance, closing]);
  useEffect(() => {
    if (!closing) return undefined;
    const timer = setTimeout(() => navigate('/'), 250);
    return () => clearTimeout(timer);
  }, [closing, navigate]);
  const handleTouchStart = (event) => {
    if (event.touches.length !== 1 || closing) {
      touchRef.current = null;
      return;
    }
    const touch = event.touches[0];
    touchRef.current = { id: touch.identifier, x: touch.clientX, y: touch.clientY, dx: 0, dy: 0 };
  };
  const handleTouchMove = (event) => {
    if (!touchRef.current) return;
    if (event.touches.length !== 1) {
      touchRef.current = null;
      return;
    }
    const touch = Array.from(event.touches).find((item) => item.identifier === touchRef.current.id);
    if (!touch) return;
    touchRef.current.dx = touch.clientX - touchRef.current.x;
    touchRef.current.dy = touch.clientY - touchRef.current.y;
  };
  const handleTouchEnd = (event) => {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start) return;
    const touch = Array.from(event.changedTouches).find((item) => item.identifier === start.id);
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.max(Math.abs(start.dx), Math.abs(start.dy), Math.abs(dx), Math.abs(dy)) > 12) {
      blockTapUntil.current = Date.now() + 500;
    }
    if (dy <= -80 && Math.abs(dy) > Math.abs(dx) * 1.3) setClosing(true);
  };
  const handleStoryTap = (direction) => {
    if (!closing && Date.now() >= blockTapUntil.current) advance(direction);
  };
  const deleteStory = async () => {
    if (!story || story.user_id !== profile?.id || deleting) return;
    if (!window.confirm('Supprimer cette story ?')) return;
    setDeleting(true);
    setDeleteError('');
    try {
      const { data, error } = await supabase.from('stories').delete()
        .eq('id', story.id).eq('user_id', profile.id).select('id');
      if (error) throw error;
      if (!data?.length) throw new Error('La story n’a pas pu être supprimée.');
      clearStoryCache();

      const remainingStories = currentGroup.stories.filter((item) => item.id !== story.id);
      if (remainingStories.length) {
        setGroups((current) => current.map((group) => (
          group.id === currentGroup.id ? { ...group, stories: remainingStories } : group
        )));
        setStoryIndex((index) => Math.min(index, remainingStories.length - 1));
      } else {
        const remainingGroups = groups.filter((group) => group.id !== currentGroup.id);
        setGroups(remainingGroups);
        if (remainingGroups.length) {
          setGroupIndex(Math.min(groupIndex, remainingGroups.length - 1));
          setStoryIndex(0);
        } else {
          navigate('/');
        }
      }
    } catch (error) {
      setDeleteError(blankError(error));
    } finally {
      setDeleting(false);
    }
  };
  if (loading) return <div className="story-viewer">Chargement…</div>;
  if (!story) return <div className="story-viewer"><p>Aucune story active.</p><button className="button secondary" onClick={() => navigate('/')}>Fermer</button></div>;
  return <div className={`story-viewer${closing ? ' closing' : ''}`} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} onTouchCancel={() => { touchRef.current = null; }}>
    <div className="story-progress">{currentGroup.stories.map((item, index) => <span key={item.id}><i className={index < storyIndex ? 'done' : index === storyIndex ? 'current' : ''} /></span>)}</div>
    <header className="story-owner"><Avatar src={currentGroup.profile.avatar_url} name={currentGroup.profile.display_name} size={35} /><button type="button" className="story-owner-name" onClick={(event) => { event.stopPropagation(); navigate(`/u/${currentGroup.id}`); }}><b>{currentGroup.profile.display_name || currentGroup.profile.username}</b></button><small>{timeAgo(story.created_at)}</small><div className="story-owner-actions">{story.user_id === profile?.id && <button className="icon-button light" aria-label="Supprimer la story" title="Supprimer la story" disabled={deleting} onClick={deleteStory}><MoreHorizontal size={21} /></button>}<button className="icon-button light" aria-label="Fermer" onClick={() => navigate('/')}><X size={21} /></button></div></header>
    {deleteError && <p className="story-delete-error" role="alert">{deleteError}</p>}
    {story.media_type === 'video' ? <MediaVideo key={story.id} src={story.media_url} autoPlay playsInline className="story-media" /> : <MediaImage key={story.id} className="story-media" src={story.media_url} alt="Story" />}
    {story.selfie_url && <MediaImage className="story-selfie" src={story.selfie_url} alt="Selfie de story" />}
    <button className="story-tap left" aria-label="Story précédente" onClick={() => handleStoryTap(-1)} /><button className="story-tap right" aria-label="Story suivante" onClick={() => handleStoryTap(1)} />
  </div>;
}

function LeaderboardScreen() {
  const profile = useAuthStore((state) => state.profile);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data: follows, error: followsError } = await supabase.from('follows').select('following_id').eq('follower_id', profile.id);
      if (followsError) throw followsError;
      const ids = [...new Set([profile.id, ...(follows || []).map((row) => row.following_id)])];
      const monday = new Date();
      monday.setHours(0, 0, 0, 0);
      monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
      const { data, error: queryError } = await supabase.from('leaderboard_cache')
        .select('user_id,display_name,username,week,total_volume').in('user_id', ids)
        .gte('week', monday.toISOString()).order('total_volume', { ascending: false }).limit(100);
      if (queryError) throw queryError;
      const latest = new Map();
      for (const row of data || []) if (!latest.has(row.user_id)) latest.set(row.user_id, row);
      if (active) setRows([...latest.values()].sort((a, b) => Number(b.total_volume) - Number(a.total_volume)));
    };
    load().catch((loadError) => setError(blankError(loadError)));
    return () => { active = false; };
  }, [profile.id]);
  return <div className="page-stack"><PageTitle detail="Volume d’entraînement cette semaine">Classement</PageTitle>{error && <ErrorMessage>{error}</ErrorMessage>}{rows.length ? rows.map((row, index) => <Card className="leader-row" key={row.user_id}><b className="leader-rank">#{index + 1}</b><Avatar name={row.display_name} /><div className="leader-info"><b>{row.display_name || row.username}{row.user_id === profile.id ? ' (vous)' : ''}</b><small>@{row.username}</small></div><b className="accent-text">{Math.round(Number(row.total_volume)).toLocaleString('fr-CA')} lbs</b></Card>) : <Empty>Pas encore de données cette semaine.</Empty>}</div>;
}

let notificationsHavePostId = true;

function NotificationsScreen() {
  const profile = useAuthStore((state) => state.profile);
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async (pageCursor = null) => {
    const query = () => {
      let request = supabase.from('notifications').select(`id,user_id,type,actor_id,content,read,created_at${notificationsHavePostId ? ',post_id' : ''}`)
        .eq('user_id', profile.id).order('created_at', { ascending: false }).order('id', { ascending: false }).limit(20);
      if (pageCursor) request = request.or(cursorFilter(pageCursor));
      return request;
    };
    let { data, error: queryError } = await query();
    if (queryError?.code === '42703' && queryError.message.includes('post_id')) {
      notificationsHavePostId = false;
      ({ data, error: queryError } = await query());
    }
    if (queryError) throw queryError;
    const actorIds = [...new Set((data || []).map((item) => item.actor_id).filter(Boolean))];
    const result = actorIds.length ? await supabase.from('profiles').select('id,display_name,username,avatar_url').in('id', actorIds) : { data: [], error: null };
    if (result.error) throw result.error;
    const byId = new Map((result.data || []).map((person) => [person.id, person]));
    return (data || []).map((item) => ({ ...item, actor: byId.get(item.actor_id) }));
  }, [profile.id]);
  useEffect(() => {
    let active = true;
    const initialize = async () => {
      const page = await load();
      if (active) {
        setItems(page);
        setCursor(page.at(-1) || null);
        setHasMore(page.length === 20);
        const { error: updateError } = await supabase.from('notifications').update({ read: true }).eq('user_id', profile.id).eq('read', false);
        if (active && updateError) setError(updateError.message);
        else window.dispatchEvent(new Event('axia:notifications-read'));
      }
    };
    initialize().catch((loadError) => { if (active) setError(blankError(loadError)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [load, profile.id]);
  const loadMore = async () => {
    setLoading(true);
    setError('');
    try {
      const page = await load(cursor);
      setItems((current) => [...current, ...page.filter((item) => !current.some((previous) => previous.id === item.id))]);
      setCursor(page.at(-1) || cursor);
      setHasMore(page.length === 20);
    } catch (loadError) { setError(blankError(loadError)); }
    finally { setLoading(false); }
  };
  const open = (item) => {
    if (item.post_id) navigate(`/comments/${item.post_id}`);
    else if (item.actor_id) navigate(`/u/${item.actor_id}`);
  };
  return <div className="page-stack"><PageTitle>Notifications</PageTitle>{error && <ErrorMessage>{error}</ErrorMessage>}{items.length ? items.map((item) => <button className={`notification-row ${item.read ? 'read' : ''}`} key={item.id} onClick={() => open(item)}><Avatar src={item.actor?.avatar_url} name={item.actor?.display_name || item.actor?.username} /><span><b>{item.actor?.display_name || item.actor?.username || 'Axia'}</b><small>{item.content || item.type || 'Nouvelle activité'}</small><small>{timeAgo(item.created_at)}</small></span>{!item.read && <i className="unread-dot" />}</button>) : !loading && <Empty>Aucune notification pour le moment.</Empty>}{hasMore && <button className="button secondary" type="button" disabled={loading} onClick={loadMore}>{loading ? 'Chargement…' : 'Charger plus'}</button>}</div>;
}

function SettingsScreen() {
  const profile = useAuthStore((state) => state.profile);
  const refreshProfile = useAuthStore((state) => state.refreshProfile);
  const [showPhysioPublic, setShowPhysioPublic] = useState(profile?.show_physio_public !== false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handlePhysioPrivacyToggle = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const newValue = !showPhysioPublic;
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ show_physio_public: newValue })
        .eq('id', profile.id);
      
      if (updateError) throw updateError;
      
      setShowPhysioPublic(newValue);
      await refreshProfile();
      
      if (newValue) {
        setNotice('Programmes physio visibles sur votre profil public');
      } else {
        setNotice('Programmes physio masqués de votre profil public');
      }
    } catch (toggleError) {
      setError(blankError(toggleError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-stack">
      <PageTitle>Paramètres</PageTitle>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {notice && <p className="success" role="status">{notice}</p>}
      
      <Card>
        <div className="section-heading">
          <div>
            <h2>👁 Profil public</h2>
          </div>
        </div>
      </Card>

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <p style={{ fontWeight: '600', marginBottom: '0.25rem' }}>Afficher mes programmes de physio</p>
            <p style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Vos amis pourront voir où vous avez mal et les exercices que vous faites</p>
          </div>
          <button
            className={`toggle-switch ${showPhysioPublic ? 'on' : 'off'}`}
            onClick={handlePhysioPrivacyToggle}
            disabled={busy}
            role="switch"
            aria-checked={showPhysioPublic}
            aria-label={showPhysioPublic ? 'Masquer les programmes physio' : 'Afficher les programmes physio'}
            style={{
              display: 'inline-block',
              width: '3rem',
              height: '1.75rem',
              borderRadius: '0.875rem',
              border: 'none',
              background: showPhysioPublic ? '#3b82f6' : '#6b7280',
              cursor: busy ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.2s',
              opacity: busy ? 0.6 : 1,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: '1.5rem',
                height: '1.5rem',
                borderRadius: '0.75rem',
                background: 'white',
                transform: showPhysioPublic ? 'translateX(1.5rem)' : 'translateX(0.125rem)',
                transition: 'transform 0.2s',
                margin: '0.125rem',
              }}
            />
          </button>
        </div>
      </Card>

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <p style={{ fontWeight: '600', marginBottom: '0.25rem' }}>Paramètres intégrés</p>
            <p style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Gérer vos intégrations et connexions</p>
          </div>
          <button
            className="button secondary icon-button"
            onClick={() => window.location.href = '/integrations'}
            aria-label="Ouvrir les intégrations"
          >
            ›
          </button>
        </div>
      </Card>
    </div>
  );
}

function IntegrationsScreen() {
  const profile = useAuthStore((state) => state.profile);
  const refreshProfile = useAuthStore((state) => state.refreshProfile);
  const [discoverable, setDiscoverable] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [locationState, setLocationState] = useState(() => {
    try {
      const saved = localStorage.getItem('axia.location');
      if (!saved) return { savedLocation: null, locationError: '' };
      const location = JSON.parse(saved);
      if (location && Number.isFinite(location.latitude) && Number.isFinite(location.longitude)) {
        return { savedLocation: location, locationError: '' };
      }
      localStorage.removeItem('axia.location');
      return { savedLocation: null, locationError: 'La position enregistrée était invalide; elle a été supprimée.' };
    } catch (loadError) {
      return { savedLocation: null, locationError: blankError(loadError) };
    }
  });
  const { savedLocation, locationError } = locationState;
  const [locationBusy, setLocationBusy] = useState(false);
  useEffect(() => {
    supabase.rpc('get_my_contact_discoverable').then(({ data, error: queryError }) => {
      if (queryError) setError(queryError.message); else setDiscoverable(Boolean(data));
    });
    const prompt = (event) => { event.preventDefault(); setInstallPrompt(event); };
    window.addEventListener('beforeinstallprompt', prompt);
    return () => window.removeEventListener('beforeinstallprompt', prompt);
  }, []);
  const setInvisible = async (value) => {
    setBusy(true);
    const { error: updateError } = await supabase.from('profiles').update({ gym_presence_visible: !value }).eq('id', profile.id);
    if (updateError) setError(updateError.message);
    else await refreshProfile();
    setBusy(false);
  };
  const setContactDiscovery = async (value) => {
    setBusy(true);
    const { error: rpcError } = await supabase.rpc('set_my_contact_discoverable', { p_visible: value });
    if (rpcError) setError(rpcError.message); else setDiscoverable(value);
    setBusy(false);
  };
  const install = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };
  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocationState((current) => ({ ...current, locationError: 'La géolocalisation n’est pas disponible dans ce navigateur.' }));
      return;
    }
    setLocationBusy(true);
    setLocationState((current) => ({ ...current, locationError: '' }));
    navigator.geolocation.getCurrentPosition((position) => {
      const location = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        savedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem('axia.location', JSON.stringify(location));
        setLocationState({ savedLocation: location, locationError: '' });
      } catch (saveError) {
        setLocationState((current) => ({ ...current, locationError: blankError(saveError) }));
      } finally {
        setLocationBusy(false);
      }
    }, (positionError) => {
      setLocationState((current) => ({
        ...current,
        locationError: positionError.code === 1
          ? 'Autorisation refusée. Axia reste utilisable sans géolocalisation.'
          : 'Position indisponible. Axia reste utilisable sans géolocalisation.',
      }));
      setLocationBusy(false);
    }, { enableHighAccuracy: false, maximumAge: 300000, timeout: 10000 });
  };
  const clearLocation = () => {
    try {
      localStorage.removeItem('axia.location');
      setLocationState({ savedLocation: null, locationError: '' });
    } catch (removeError) {
      setLocationState((current) => ({ ...current, locationError: blankError(removeError) }));
    }
  };
  return <div className="page-stack"><PageTitle>Réglages</PageTitle><Card className="setting-row"><div><b>Mode invisible dans les salles</b><p className="muted">Désactivez votre présence publique après un check-in.</p></div><button className={`switch ${profile.gym_presence_visible === false ? 'on' : ''}`} disabled={busy} onClick={() => setInvisible(profile.gym_presence_visible !== false)} aria-label="Basculer le mode invisible"><i /></button></Card><Card className="setting-row"><div><b>Me retrouver par e-mail</b><p className="muted">Permettre à vos contacts sélectionnés de vous trouver.</p></div><button className={`switch ${discoverable ? 'on' : ''}`} disabled={busy} onClick={() => setContactDiscovery(!discoverable)} aria-label="Autoriser la découverte par e-mail"><i /></button></Card><Link className="button secondary" to="/contacts"><Users size={16} /> Rechercher des contacts</Link><Card><h2>Géolocalisation</h2><p className="muted">Autoriser la géolocalisation pour voir les événements et lieux autour de toi. Axia continue de fonctionner si tu refuses.</p>{savedLocation ? <div className="location-saved"><span><MapPin size={16} /> Position enregistrée sur cet appareil</span><button className="button secondary" onClick={clearLocation}>Supprimer</button></div> : <button className="button primary" disabled={locationBusy} onClick={requestLocation}>{locationBusy ? 'Recherche…' : 'Autoriser la géolocalisation'}</button>}<ErrorMessage>{locationError}</ErrorMessage></Card><Card><h2>Installation</h2><p className="muted">Installez Axia pour un accès rapide et une expérience plein écran.</p>{installPrompt ? <button className="button primary" onClick={install}>Installer Axia</button> : <p className="muted">Sur iPhone : ouvrez Axia dans Safari, touchez Partager, puis « Sur l’écran d’accueil ».</p>}</Card><Card><h2>Confidentialité</h2><p className="muted"><Shield size={15} /> La présence en salle est manuelle et expire après 3 heures. La position GPS reste sur cet appareil.</p></Card><ErrorMessage>{error}</ErrorMessage></div>;
}

function ContactsScreen() {
  const profile = useAuthStore((state) => state.profile);
  const [text, setText] = useState('');
  const [matches, setMatches] = useState([]);
  const [following, setFollowing] = useState(new Set());
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const emails = [...new Set(text.split(/[\s,;]+/).map((value) => value.trim().toLowerCase()).filter((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)))].slice(0, 250);
  const findMembers = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data, error: lookupError } = await supabase.rpc('find_contact_members', { p_emails: emails });
      if (lookupError) throw lookupError;
      setMatches(data || []);
    } catch (lookupError) { setError(blankError(lookupError)); }
    finally { setBusy(false); }
  };
  const follow = async (member) => {
    const already = following.has(member.id);
    const result = already
      ? await supabase.from('follows').delete().eq('follower_id', profile.id).eq('following_id', member.id)
      : await supabase.from('follows').insert({ follower_id: profile.id, following_id: member.id });
    if (result.error) setError(result.error.message);
    else setFollowing((current) => {
      const next = new Set(current);
      if (already) next.delete(member.id);
      else next.add(member.id);
      return next;
    });
  };
  const invite = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Axia', text: 'Rejoins-moi sur Axia pour suivre nos entraînements !', url: window.location.origin + import.meta.env.BASE_URL });
      else await navigator.clipboard.writeText(window.location.origin + import.meta.env.BASE_URL);
    } catch (shareError) { if (shareError.name !== 'AbortError') setError(blankError(shareError)); }
  };
  return <div className="page-stack narrow"><PageTitle detail="La recherche se fait par empreintes; les e-mails saisis ne sont pas conservés.">Retrouver des contacts</PageTitle><Card><form className="stack" onSubmit={findMembers}><label>Adresses e-mail<textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Ajoutez les adresses e-mail, séparées par une virgule ou un espace" /></label><small className="muted">{emails.length}/250 adresses reconnues. Les membres doivent autoriser la découverte par e-mail dans leurs réglages.</small><button className="button primary" disabled={busy || !emails.length}><Search size={16} /> {busy ? 'Recherche…' : `Rechercher (${emails.length})`}</button></form></Card>{matches.map((member) => <Card className="leader-row" key={member.id}><Avatar src={member.avatar_url} name={member.display_name || member.username} /><div className="leader-info"><b>{member.display_name || member.username}</b><small>@{member.username}</small></div><button className={`button ${following.has(member.id) ? 'secondary' : 'primary'}`} onClick={() => follow(member)}>{following.has(member.id) ? 'Ajouté ✓' : 'Ajouter'}</button><Link className="icon-button" to={`/u/${member.id}`} aria-label="Voir le profil"><ChevronRight size={17} /></Link></Card>)}{matches.length === 0 && emails.length > 0 && <p className="muted">Aucun membre découvert pour le moment.</p>}<button className="button secondary" onClick={invite}><UserPlus size={16} /> Inviter sur Axia</button><ErrorMessage>{error}</ErrorMessage></div>;
}

function ChallengesScreen() {
  const profile = useAuthStore((state) => state.profile);
  const [workouts, setWorkouts] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    const week = new Date();
    week.setDate(week.getDate() - 7);
    supabase.from('workouts').select('duration_min,created_at').eq('user_id', profile.id).gte('created_at', week.toISOString())
      .then(({ data, error: queryError }) => { if (queryError) setError(queryError.message); else setWorkouts(data || []); });
  }, [profile.id]);
  const totalMinutes = workouts.reduce((sum, item) => sum + Number(item.duration_min || 0), 0);
  const challenges = [
    { title: '3 séances cette semaine', target: 3, current: workouts.length, icon: <Dumbbell /> },
    { title: '180 minutes actives', target: 180, current: totalMinutes, icon: <Clock3 /> },
  ];
  return <div className="page-stack"><PageTitle detail="Tes objectifs des 7 derniers jours">Défis</PageTitle>{challenges.map((challenge) => <Card className="challenge-card" key={challenge.title}><div className="challenge-title">{challenge.icon}<b>{challenge.title}</b></div><div className="challenge-meter"><div style={{ width: `${Math.min(100, challenge.current / challenge.target * 100)}%` }} /></div><p className="muted">{Math.min(challenge.current, challenge.target)} / {challenge.target}{challenge.current >= challenge.target && <b className="success"> · Défi relevé !</b>}</p></Card>)}<ErrorMessage>{error}</ErrorMessage></div>;
}

export default App;

function ConversationsScreen() {
  const profile = useAuthStore((state) => state.profile);
  const searchInput = useRef(null);
  const [threads, setThreads] = useState([]);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState([]);
  const [showNew, setShowNew] = useState(false);
  const [showGroup, setShowGroup] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const loadThreads = useCallback(async () => {
    const { data, error: queryError } = await supabase.from('messages').select('id,sender_id,recipient_id,body,image_url,selfie_url,created_at,read_at')
      .is('conversation_id', null).or(`sender_id.eq.${profile.id},recipient_id.eq.${profile.id}`).order('created_at', { ascending: false }).limit(500);
    if (queryError) throw queryError;
    const latest = new Map();
    for (const message of data || []) {
      const userId = message.sender_id === profile.id ? message.recipient_id : message.sender_id;
      const row = latest.get(userId) || { message, unread: 0 };
      if (message.recipient_id === profile.id && !message.read_at) row.unread += 1;
      latest.set(userId, row);
    }
    const ids = [...latest.keys()];
    const people = ids.length ? await supabase.from('profiles').select('id,display_name,username,avatar_url').in('id', ids) : { data: [], error: null };
    if (people.error) throw people.error;
    const byId = new Map((people.data || []).map((person) => [person.id, person]));
    setThreads(ids.map((id) => ({ person: byId.get(id) || { id, display_name: 'Membre' }, ...latest.get(id) })));
  }, [profile.id]);
  const loadGroups = useCallback(async () => {
    const { data, error: groupError } = await supabase.from('conversation_members')
      .select('conversation:conversations(id,name,created_by,created_at)').eq('user_id', profile.id);
    if (groupError) throw groupError;
    const conversations = (data || []).map((item) => item.conversation).filter(Boolean);
    const ids = conversations.map((item) => item.id);
    const result = ids.length ? await supabase.from('messages').select('conversation_id,body,created_at')
      .in('conversation_id', ids).order('created_at', { ascending: false }).limit(500) : { data: [], error: null };
    if (result.error) throw result.error;
    const latest = new Map();
    (result.data || []).forEach((message) => { if (!latest.has(message.conversation_id)) latest.set(message.conversation_id, message); });
    setGroups(conversations.map((group) => ({ ...group, last: latest.get(group.id) }))
      .sort((a, b) => new Date(b.last?.created_at || b.created_at) - new Date(a.last?.created_at || a.created_at)));
  }, [profile.id]);
  const loadSuggestions = useCallback(async () => {
    const followed = await supabase.from('follows').select('following_id').eq('follower_id', profile.id);
    if (followed.error) throw followed.error;
    const ids = (followed.data || []).map((item) => item.following_id);
    if (!ids.length) { setSuggestions([]); return; }
    const [people, presence] = await Promise.all([
      supabase.from('profiles').select('id,display_name,username,avatar_url').in('id', ids),
      supabase.from('user_presence').select('user_id,status,last_seen').in('user_id', ids),
    ]);
    if (people.error || presence.error) throw people.error || presence.error;
    const statuses = new Map((presence.data || []).map((item) => [item.user_id, item]));
    setSuggestions((people.data || []).map((person) => {
      const state = statuses.get(person.id);
      return { ...person, status: state && Date.now() - new Date(state.last_seen).getTime() < 90000 ? state.status : 'offline' };
    }).sort((a, b) => Number(b.status === 'online') - Number(a.status === 'online')));
  }, [profile.id]);
  useEffect(() => {
    Promise.all([loadThreads(), loadGroups(), loadSuggestions()]).catch((loadError) => setError(blankError(loadError))).finally(() => setLoading(false));
  }, [loadThreads, loadGroups, loadSuggestions]);
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) loadSuggestions().catch((loadError) => setError(blankError(loadError)));
    }, 120000);
    return () => window.clearInterval(timer);
  }, [loadSuggestions]);
  useEffect(() => {
    const refresh = (event) => {
      setError('');
      event.detail.tasks.push(loadThreads(), loadGroups(), loadSuggestions());
    };
    window.addEventListener('axia:pull-refresh', refresh);
    return () => window.removeEventListener('axia:pull-refresh', refresh);
  }, [loadThreads, loadGroups, loadSuggestions]);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      const term = query.trim().replace(/[^\p{L}\p{N}_ -]/gu, '');
      if (term.length < 2) {
        setSearchResults([]);
        return;
      }
      const pattern = `%${term}%`;
      const { data, error: searchError } = await supabase.from('profiles')
        .select('id,display_name,username,avatar_url')
        .or(`display_name.ilike.${pattern},username.ilike.${pattern}`)
        .neq('id', profile.id).limit(10);
      if (!active) return;
      if (searchError) setError(blankError(searchError));
      else setSearchResults(data || []);
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [profile.id, query]);
  const filteredThreads = threads.filter((thread) => (
    `${thread.person.display_name || ''} ${thread.person.username || ''} ${thread.message.body || ''}`
      .toLowerCase().includes(query.trim().toLowerCase())
  ));
  if (loading) return <LoadingSkeleton />;
  return (
    <div className="page-stack messages-page">
      <div className="messages-heading">
        <div><small>@{profile.username}</small><h1>Messages</h1></div>
        <button className="icon-button" type="button" onClick={() => setShowNew(!showNew)} aria-label="Nouveau message"><MessageSquare size={20} /><Plus size={12} /></button>
      </div>
      {showNew && <div className="profile-actions"><button className="button secondary" onClick={() => { setShowNew(false); searchInput.current?.focus(); }}>Nouvelle conversation</button><button className="button primary" onClick={() => { setShowGroup(true); setShowNew(false); }}>Nouveau groupe</button></div>}
      {showGroup && <GroupDialog onClose={() => setShowGroup(false)} />}
      <StoryBar />
      <label className="search-field"><Search size={18} /><input ref={searchInput} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Recherchez ou demandez…" /></label>
      {searchResults.length > 0 && <Card className="search-results">{searchResults.map((person) => <Link key={person.id} to={`/inbox/${person.id}`}><Avatar src={person.avatar_url} name={person.display_name} size={36} /><span><b>{person.display_name || person.username}</b><small>@{person.username}</small></span><ChevronRight size={17} /></Link>)}</Card>}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {suggestions.some((person) => person.status === 'online' || !threads.some((thread) => thread.person.id === person.id)) && <section><h2>Suggestions</h2><div className="suggestion-list">{suggestions.filter((person) => person.status === 'online' || !threads.some((thread) => thread.person.id === person.id)).map((person) => <Link className="suggestion" to={`/inbox/${person.id}`} key={person.id}><span className="suggestion-avatar"><Avatar src={person.avatar_url} name={person.display_name} size={44} /><i className={`presence-dot ${person.status}`} /></span><small>{person.display_name || person.username}</small></Link>)}</div></section>}
      {groups.filter((group) => group.name.toLowerCase().includes(query.trim().toLowerCase())).map((group) => <Link className="thread-row" key={group.id} to={`/group/${group.id}`}><Users size={30} /><span><b>{group.name}</b><small>{group.last?.body || 'Nouvelle conversation de groupe'}</small></span><ChevronRight size={18} /></Link>)}
      {filteredThreads.length ? filteredThreads.map((thread) => {
        const preview = thread.message.body
          ? `${thread.message.sender_id === profile.id ? 'Vous : ' : ''}${thread.message.body}`
          : thread.message.image_url || thread.message.selfie_url ? 'Photo' : 'Message';
        const status = thread.message.sender_id === profile.id && thread.message.read_at
          ? 'Vu'
          : timeAgo(thread.message.created_at);
        return <div className="thread-row" key={thread.person.id}>
          <Link to={`/u/${thread.person.id}`} aria-label={`Profil de ${thread.person.display_name || thread.person.username}`}><Avatar src={thread.person.avatar_url} name={thread.person.display_name} /></Link>
          <span><Link to={`/u/${thread.person.id}`}><b>{thread.person.display_name || thread.person.username}</b></Link><Link to={`/inbox/${thread.person.id}`}><small>{preview}</small><small>{status}</small></Link></span>
          <Link className="icon-button" to={`/inbox/${thread.person.id}`} aria-label="Ouvrir la conversation"><ChevronRight size={18} /></Link>
          {thread.unread > 0 && <i className="unread-dot" />}
        </div>;
      }) : !groups.some((group) => group.name.toLowerCase().includes(query.trim().toLowerCase())) && <Empty>{query ? 'Aucune conversation correspondante.' : 'Aucune conversation. Recherche un membre ou crée un nouveau message.'}</Empty>}
    </div>
  );
}

function GroupDialog({ onClose }) {
  const navigate = useNavigate();
  const profile = useAuthStore((state) => state.profile);
  const [name, setName] = useState('');
  const [friends, setFriends] = useState([]);
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data, error: followsError } = await supabase.from('follows').select('following_id').eq('follower_id', profile.id);
      if (followsError) throw followsError;
      const ids = (data || []).map((item) => item.following_id);
      const people = ids.length ? await supabase.from('profiles').select('id,display_name,username,avatar_url').in('id', ids) : { data: [], error: null };
      if (people.error) throw people.error;
      if (active) setFriends(people.data || []);
    };
    load().catch((loadError) => { if (active) setError(blankError(loadError)); });
    return () => { active = false; };
  }, [profile.id]);
  const create = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data, error: createError } = await supabase.rpc('create_group_conversation', { p_name: name.trim(), p_members: selected });
      if (createError) throw createError;
      navigate(`/group/${data}`);
    } catch (createError) { setError(blankError(createError)); }
    finally { setBusy(false); }
  };
  return <div className="modal-backdrop" onClick={onClose}><form className="card stack group-dialog" role="dialog" aria-modal="true" aria-label="Nouveau groupe" onClick={(event) => event.stopPropagation()} onSubmit={create}>
    <h2>Nouveau groupe</h2><label>Nom du groupe<input required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} /></label>
    <p className="muted">Choisissez au moins deux personnes que vous suivez.</p>
    <div className="group-friends">{friends.map((friend) => <label key={friend.id}><input type="checkbox" checked={selected.includes(friend.id)} onChange={(event) => setSelected((current) => event.target.checked ? [...current, friend.id] : current.filter((id) => id !== friend.id))} /> {friend.display_name || friend.username}</label>)}</div>
    <ErrorMessage>{error}</ErrorMessage><div className="profile-actions"><button type="button" className="button secondary" onClick={onClose}>Annuler</button><button className="button primary" disabled={busy || selected.length < 2 || !name.trim()}>Créer le groupe</button></div>
  </form></div>;
}

function GroupConversationScreen() {
  const { conversationId } = useParams();
  const profile = useAuthStore((state) => state.profile);
  const [conversation, setConversation] = useState(null);
  const [members, setMembers] = useState([]);
  const [friends, setFriends] = useState([]);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [managing, setManaging] = useState(false);
  const load = useCallback(async () => {
    const [groupResult, membersResult, messagesResult] = await Promise.all([
      supabase.from('conversations').select('id,name,created_by').eq('id', conversationId).single(),
      supabase.from('conversation_members').select('user_id').eq('conversation_id', conversationId),
      supabase.from('messages').select('id,sender_id,body,created_at').eq('conversation_id', conversationId).order('created_at', { ascending: false }).limit(200),
    ]);
    const queryError = groupResult.error || membersResult.error || messagesResult.error;
    if (queryError) throw queryError;
    const ids = [...new Set([...(membersResult.data || []).map((item) => item.user_id), ...(messagesResult.data || []).map((item) => item.sender_id)])];
    const people = ids.length ? await supabase.from('profiles').select('id,display_name,username').in('id', ids) : { data: [], error: null };
    if (people.error) throw people.error;
    const byId = new Map((people.data || []).map((person) => [person.id, person]));
    setConversation(groupResult.data);
    setMembers((membersResult.data || []).map((item) => byId.get(item.user_id)).filter(Boolean));
    setMessages((messagesResult.data || []).reverse().map((item) => ({ ...item, author: byId.get(item.sender_id) })));
    if (groupResult.data.created_by === profile.id) {
      const followed = await supabase.from('follows').select('following_id').eq('follower_id', profile.id);
      if (followed.error) throw followed.error;
      const followedIds = (followed.data || []).map((item) => item.following_id);
      const friendResult = followedIds.length ? await supabase.from('profiles').select('id,display_name,username').in('id', followedIds) : { data: [], error: null };
      if (friendResult.error) throw friendResult.error;
      setFriends(friendResult.data || []);
    }
  }, [conversationId, profile.id]);
  useEffect(() => {
    let active = true;
    const refresh = () => load().catch((loadError) => { if (active) setError(blankError(loadError)); });
    refresh();
    const channel = supabase.channel(`group-messages:${conversationId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` }, refresh).subscribe();
    const timer = window.setInterval(() => { if (!document.hidden) refresh(); }, 120000);
    return () => { active = false; window.clearInterval(timer); supabase.removeChannel(channel); };
  }, [load, conversationId]);
  const send = async (event) => {
    event.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setError('');
    try {
      const { error: sendError } = await supabase.from('messages').insert({ sender_id: profile.id, conversation_id: conversationId, body: text.trim() });
      if (sendError) throw sendError;
      setText('');
      await load();
    } catch (sendError) { setError(blankError(sendError)); }
    finally { setBusy(false); }
  };
  const changeMember = async (userId, add) => {
    setError('');
    try {
      const { error: memberError } = await supabase.rpc('manage_group_member', { p_conversation_id: conversationId, p_user_id: userId, p_add: add });
      if (memberError) throw memberError;
      await load();
    } catch (memberError) { setError(blankError(memberError)); }
  };
  if (!conversation) return error ? <ErrorMessage>{error}</ErrorMessage> : <LoadingSkeleton />;
  return <div className="page-stack conversation-page">
    <div className="conversation-heading"><Link className="button secondary" to="/inbox"><ArrowLeft size={16} /> Messages</Link><h1>{conversation.name}</h1>{conversation.created_by === profile.id && <button className="icon-button" aria-label="Gérer les membres" onClick={() => setManaging(!managing)}><Users size={20} /></button>}</div>
    {managing && <div className="card group-members"><b>Membres</b>{members.filter((member) => member.id !== profile.id).map((member) => <div key={member.id}>{member.display_name || member.username}<button type="button" className="link-button" onClick={() => changeMember(member.id, false)}>Retirer</button></div>)}<b>Ajouter</b>{friends.filter((friend) => !members.some((member) => member.id === friend.id)).map((friend) => <div key={friend.id}>{friend.display_name || friend.username}<button type="button" className="link-button" onClick={() => changeMember(friend.id, true)}>Ajouter</button></div>)}</div>}
    <div className="message-list">{messages.map((message) => <div className={`message-bubble ${message.sender_id === profile.id ? 'own' : ''}`} key={message.id}><Link to={`/u/${message.sender_id}`} className="group-sender" style={{ color: ['#78a8ff', '#f9a8d4', '#86efac', '#fdba74', '#c4b5fd'][Number.parseInt(message.sender_id.slice(0, 4), 16) % 5] }}>{message.author?.display_name || message.author?.username || 'Membre'}</Link><p>{message.body}</p><small>{new Date(message.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</small></div>)}</div>
    <div className="conversation-composer"><form className="comment-form" onSubmit={send}><input value={text} onChange={(event) => setText(event.target.value)} placeholder="Écrire un message…" /><button className="button primary" disabled={busy || !text.trim()}><Send size={17} /></button></form><ErrorMessage>{error}</ErrorMessage></div>
  </div>;
}

function ConversationThreadScreen() {
  const { userId } = useParams();
  const profile = useAuthStore((state) => state.profile);
  const [person, setPerson] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState(null);
  const [selfie, setSelfie] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [hasOlder, setHasOlder] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const fileRef = useRef(null);
  const selfieRef = useRef(null);
  const newestRef = useRef(null);
  const oldestRef = useRef(null);
  const initializedRef = useRef(false);
  const generationRef = useRef(0);
  const fetchPage = useCallback(async (cursor = null, ascending = false) => {
    let request = supabase.from('messages').select('id,sender_id,recipient_id,body,image_url,selfie_url,created_at,read_at')
      .or(`and(sender_id.eq.${profile.id},recipient_id.eq.${userId}),and(sender_id.eq.${userId},recipient_id.eq.${profile.id})`)
      .order('created_at', { ascending }).order('id', { ascending }).limit(20);
    if (cursor) request = request.or(cursorFilter(cursor, ascending));
    const { data, error: messagesError } = await request;
    if (messagesError) throw messagesError;
    return data || [];
  }, [profile.id, userId]);
  const refresh = useCallback(async () => {
    const generation = generationRef.current;
    let cursor = newestRef.current;
    let page;
    do {
      page = await fetchPage(cursor, Boolean(cursor));
      if (generation !== generationRef.current) return;
      if (!initializedRef.current || !oldestRef.current) {
        oldestRef.current = page.at(-1) || null;
        setHasOlder(page.length === 20);
        initializedRef.current = true;
      }
      if (page.length) {
        setMessages((current) => mergeMessagePages(current, page));
        const newest = cursor ? page.at(-1) : page[0];
        newestRef.current = mergeMessagePages(newestRef.current ? [newestRef.current] : [], [newest]).at(-1);
        cursor = newest;
      }
    } while (page.length === 20 && cursor && page[0] !== cursor);
    const { error: readError } = await supabase.from('messages').update({ read_at: new Date().toISOString() })
      .eq('sender_id', userId).eq('recipient_id', profile.id).is('read_at', null);
    if (readError) throw readError;
    window.dispatchEvent(new Event('axia:messages-read'));
  }, [fetchPage, profile.id, userId]);
  useEffect(() => {
    let active = true;
    generationRef.current += 1;
    newestRef.current = null;
    oldestRef.current = null;
    initializedRef.current = false;
    setMessages([]);
    setPerson(null);
    setHasOlder(false);
    setLoadingOlder(false);
    supabase.from('profiles').select('id,display_name,username,avatar_url').eq('id', userId).single()
      .then(({ data, error: personError }) => {
        if (!active) return;
        if (personError) setError(blankError(personError));
        else setPerson(data);
      });
    const update = () => refresh().catch((loadError) => { if (active) setError(blankError(loadError)); });
    update();
    const channel = supabase.channel(`direct-messages:${profile.id}:${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `recipient_id=eq.${profile.id}` }, update)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages', filter: `sender_id=eq.${profile.id}` }, update).subscribe();
    const timer = setInterval(() => { if (!document.hidden) update(); }, 120000);
    return () => { active = false; generationRef.current += 1; clearInterval(timer); supabase.removeChannel(channel); };
  }, [refresh, profile.id, userId]);
  const loadOlder = async () => {
    if (!oldestRef.current || loadingOlder) return;
    const generation = generationRef.current;
    setLoadingOlder(true);
    try {
      const page = await fetchPage(oldestRef.current);
      if (generation !== generationRef.current) return;
      setMessages((current) => mergeMessagePages(current, page));
      oldestRef.current = page.at(-1) || oldestRef.current;
      setHasOlder(page.length === 20);
    } catch (loadError) { if (generation === generationRef.current) setError(blankError(loadError)); }
    finally { if (generation === generationRef.current) setLoadingOlder(false); }
  };
  const send = async (event) => {
    event.preventDefault();
    if (!text.trim() && !photo && !selfie) return;
    setBusy(true);
    try {
      const imageUrl = photo ? await uploadMedia(photo, 'messages', profile.id, 'jpg') : null;
      const selfieUrl = selfie ? await uploadMedia(selfie, 'messages', profile.id, 'jpg', 'selfies') : null;
      const { error: sendError } = await supabase.from('messages').insert({
        sender_id: profile.id, recipient_id: userId, body: text.trim(), image_url: imageUrl, selfie_url: selfieUrl,
      });
      if (sendError) throw sendError;
      setText(''); setPhoto(null); setSelfie(null);
      await refresh();
    } catch (sendError) { setError(blankError(sendError)); }
    finally { setBusy(false); }
  };
  return <div className="page-stack conversation-page">
    <div className="conversation-heading"><Link className="button secondary" to="/inbox"><ArrowLeft size={16} /> Messages</Link><Link className="conversation-person" to={`/u/${userId}`}><Avatar src={person?.avatar_url} name={person?.display_name || person?.username} size={38} /><h1>{person?.display_name || person?.username || 'Conversation'}</h1></Link></div>
    <div className="message-list">{hasOlder && <button className="button secondary" type="button" disabled={loadingOlder} onClick={loadOlder}>{loadingOlder ? 'Chargement…' : 'Messages précédents'}</button>}{messages.map((message) => <div key={message.id} className={`message-bubble ${message.sender_id === profile.id ? 'own' : ''}${message.image_url || message.selfie_url ? ' has-media' : ''}`}>{(message.image_url || message.selfie_url) && <div className="message-image"><MediaImage className="message-main-photo" src={message.image_url || message.selfie_url} alt="Photo envoyée" />{message.image_url && message.selfie_url && <MediaImage className="message-selfie" src={message.selfie_url} alt="Selfie" />}</div>}{message.body && <p>{message.body}</p>}<small>{new Date(message.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</small></div>)}</div>
    <div className="conversation-composer">{(photo || selfie) && <div className="file-selected"><span>{photo ? 'Photo arrière prête' : 'Pas de photo arrière'}</span><span>{selfie ? 'Selfie prêt' : 'Selfie facultatif'}</span><button className="icon-button" onClick={() => { setPhoto(null); setSelfie(null); }} aria-label="Retirer les photos"><X size={16} /></button></div>}
      <form className="comment-form" onSubmit={send}><input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={(event) => { setPhoto(event.target.files?.[0] || null); event.target.value = ''; }} /><input ref={selfieRef} type="file" accept="image/*" capture="user" hidden onChange={(event) => { setSelfie(event.target.files?.[0] || null); event.target.value = ''; }} /><button type="button" className="icon-button" onClick={() => fileRef.current?.click()} aria-label="Prendre la photo arrière"><Camera size={19} /></button><button type="button" className="icon-button" onClick={() => selfieRef.current?.click()} aria-label="Ajouter un selfie en incrustation"><UserPlus size={18} /></button><input value={text} onFocus={(event) => { const input = event.currentTarget; window.setTimeout(() => input.scrollIntoView({ block: 'nearest' }), 300); }} onChange={(event) => setText(event.target.value)} placeholder="Écrire un message…" /><button className="button primary" disabled={busy || (!text.trim() && !photo && !selfie)}><Send size={17} /></button></form><ErrorMessage>{error}</ErrorMessage>
    </div>
  </div>;
}

function FollowListScreen() {
  const { userId, type } = useParams();
  const navigate = useNavigate();
  const ownProfile = useAuthStore((state) => state.profile);
  const [profile, setProfile] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const pageSize = 50;
  const isFollowers = type === 'followers';

  const loadProfile = useCallback(async () => {
    try {
      const { data, error: err } = await supabase.from('profiles')
        .select('id,display_name,username').eq('id', userId).single();
      if (err) throw err;
      setProfile(data);
    } catch (err) {
      setError(blankError(err));
    }
  }, [userId]);

  const loadFollows = useCallback(async (pageOffset = 0) => {
    try {
      let query;
      if (isFollowers) {
        query = supabase.from('follows').select('follower_id,profiles!follows_follower_id_fkey(id,display_name,username,avatar_url)')
          .eq('following_id', userId).range(pageOffset, pageOffset + pageSize - 1).order('created_at', { ascending: false });
      } else {
        query = supabase.from('follows').select('following_id,profiles!follows_following_id_fkey(id,display_name,username,avatar_url)')
          .eq('follower_id', userId).range(pageOffset, pageOffset + pageSize - 1).order('created_at', { ascending: false });
      }
      const { data, error: err } = await query;
      if (err) throw err;
      
      const userList = (data || []).map(row => isFollowers ? row.profiles : row.profiles);
      if (pageOffset === 0) {
        setUsers(userList);
      } else {
        setUsers(current => [...current, ...userList]);
      }
    } catch (err) {
      setError(blankError(err));
    }
  }, [userId, isFollowers]);

  useEffect(() => {
    setLoading(true);
    setUsers([]);
    setOffset(0);
    setError('');
    Promise.all([loadProfile(), loadFollows(0)])
      .finally(() => setLoading(false));
  }, [userId, type, loadProfile, loadFollows]);

  const loadMore = async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    try {
      await loadFollows(offset + pageSize);
      setOffset(offset + pageSize);
    } catch (err) {
      setError(blankError(err));
    } finally {
      setLoadingMore(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.display_name?.toLowerCase().includes(search.toLowerCase()) ||
    user.username?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSkeleton />;

  const title = isFollowers ? `Abonnés de @${profile?.username}` : `Abonnements de @${profile?.username}`;

  return (
    <div className="page-stack">
      <PageTitle action={<button className="button secondary icon-button" onClick={() => navigate(-1)} aria-label="Retour"><ArrowLeft size={16} /></button>}>{title}</PageTitle>
      
      <div className="search-box">
        <Search size={18} />
        <input 
          type="text" 
          placeholder="Chercher par nom ou pseudo..."
          value={search} 
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredUsers.length > 0 ? (
        <>
          <div style={{ color: '#999', textAlign: 'center', fontSize: '0.9em', marginBottom: '1rem' }}>
            {filteredUsers.length} personne{filteredUsers.length > 1 ? 's' : ''}
          </div>
          {filteredUsers.map(user => (
            <Card className="follow-user-card" key={user.id}>
              <Link to={`/u/${user.id}`} className="follow-user-content">
                <Avatar src={user.avatar_url} name={user.display_name} size={48} />
                <div className="follow-user-info">
                  <div><b>{user.display_name}</b></div>
                  <div className="muted">@{user.username}</div>
                </div>
              </Link>
              {ownProfile.id !== user.id && (
                <FollowButton userId={user.id} ownProfileId={ownProfile.id} />
              )}
            </Card>
          ))}
          {users.length % pageSize === 0 && users.length > 0 && (
            <button 
              className="button secondary" 
              onClick={loadMore}
              disabled={loadingMore}
            >
              {loadingMore ? 'Chargement…' : 'Charger plus'}
            </button>
          )}
        </>
      ) : (
        <Empty>
          {isFollowers ? 'Aucun abonné' : 'Aucun abonnement'}
        </Empty>
      )}

      {error && <ErrorMessage>{error}</ErrorMessage>}
    </div>
  );
}

function FollowButton({ userId, ownProfileId }) {
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkFollowing = async () => {
      const { data } = await supabase.from('follows')
        .select('id').eq('follower_id', ownProfileId).eq('following_id', userId).single();
      setFollowing(!!data);
    };
    checkFollowing();
  }, [userId, ownProfileId]);

  const toggleFollow = async () => {
    setLoading(true);
    try {
      if (following) {
        await supabase.from('follows')
          .delete().eq('follower_id', ownProfileId).eq('following_id', userId);
      } else {
        await supabase.from('follows')
          .insert({ follower_id: ownProfileId, following_id: userId });
      }
      setFollowing(!following);
    } catch (err) {
      console.error('Erreur:', blankError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className={`button ${following ? 'secondary' : 'primary'}`}
      onClick={toggleFollow}
      disabled={loading}
      style={{ fontSize: '0.9em', padding: '0.4rem 1rem' }}
    >
      {following ? 'Abonné ✓' : 'Suivre'}
    </button>
  );
}

function ForgotPasswordScreen() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim()) {
      setError('Veuillez entrer votre adresse e-mail.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const redirectUrl = `${window.location.origin}${import.meta.env.BASE_URL}reset-password`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: redirectUrl,
      });
      if (resetError) throw resetError;
      setNotice('Si un compte existe avec cette adresse e-mail, vous recevrez un lien de réinitialisation. Vérifiez votre boîte de réception (et vos spams).');
      setEmail('');
    } catch (submitError) {
      setError(blankError(submitError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <button className="link-button" onClick={() => navigate(-1)} style={{ marginBottom: '1rem' }}>← Retour</button>
        <h1>Mot de passe oublié</h1>
        <p className="muted">Entre ton adresse e-mail et on t'enverra un lien pour réinitialiser ton mot de passe.</p>
        <form onSubmit={handleSubmit} className="stack">
          <label>Adresse e-mail<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          {error && <p className="error">{error}</p>}
          {notice && <p className="success">{notice}</p>}
          <button className="button primary wide" disabled={busy}>{busy ? 'Un instant…' : 'Envoyer le lien'}</button>
        </form>
      </div>
    </main>
  );
}

function ResetPasswordScreen() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [sessionLoaded, setSessionLoaded] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!session) {
          setError('Lien invalide ou expiré. Demandez un nouveau lien de réinitialisation.');
        }
        setSessionLoaded(true);
      } catch (err) {
        setError(blankError(err));
        setSessionLoaded(true);
      }
    };
    checkSession();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!password || !passwordConfirm) {
      setError('Veuillez remplir tous les champs.');
      return;
    }
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (password !== passwordConfirm) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setNotice('Mot de passe mis à jour avec succès !');
      setTimeout(() => navigate('/'), 2000);
    } catch (submitError) {
      setError(blankError(submitError));
    } finally {
      setBusy(false);
    }
  };

  if (!sessionLoaded) return <SplashScreen />;

  if (error && error.includes('invalide')) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <h1>Réinitialisation impossible</h1>
          <p className="error" style={{ marginBottom: '1rem' }}>{error}</p>
          <button className="button primary wide" onClick={() => navigate('/forgot-password')}>Demander un nouveau lien</button>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1>Réinitialiser le mot de passe</h1>
        <p className="muted">Entre ton nouveau mot de passe ci-dessous.</p>
        <form onSubmit={handleSubmit} className="stack">
          <label>Nouveau mot de passe<input required type="password" minLength={6} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <label>Confirmer le mot de passe<input required type="password" minLength={6} autoComplete="new-password" value={passwordConfirm} onChange={(event) => setPasswordConfirm(event.target.value)} /></label>
          {error && <p className="error">{error}</p>}
          {notice && <p className="success">{notice}</p>}
          <button className="button primary wide" disabled={busy}>{busy ? 'Un instant…' : 'Mettre à jour le mot de passe'}</button>
        </form>
      </div>
    </main>
  );
}
