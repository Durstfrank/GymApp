import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Dumbbell } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { asUuidOrNull } from '../lib/ids';
import { currentProgramWorkouts, findExercisePerformance, latestSessionId, summarizeExercisePerformance } from '../lib/programSessions';
import { Icon } from './SvgIcons';

const pounds = (kilograms) => Math.round(Number(kilograms) * 2.2046226218 * 10) / 10;
const number = (value) => value.toLocaleString('fr-CA', { maximumFractionDigits: 1 });
const relativeDay = (date) => {
  if (!date) return 'Jamais réalisée';
  const days = Math.max(0, Math.floor((Date.now() - Date.parse(date)) / 86400000));
  return days === 0 ? 'Aujourd’hui' : days === 1 ? 'Il y a 1 jour' : `Il y a ${days} jours`;
};

function historicalSessions(workouts) {
  const sessions = new Map();
  for (const workout of workouts) {
    const name = workout.title?.includes(' · ') ? workout.title.split(' · ').slice(1).join(' · ') : workout.title || 'Séance libre';
    if (!sessions.has(name)) sessions.set(name, { id: `history:${name}`, name, exercises: [], duration_min: workout.duration_min, historical: true });
  }
  return [...sessions.values()];
}

function sessionForWorkout(workout, program) {
  if (!workout) return null;
  if (!program.historical) return latestSessionId(workout, program);
  const name = workout.title?.includes(' · ') ? workout.title.split(' · ').slice(1).join(' · ') : workout.title || 'Séance libre';
  return `history:${name}`;
}

function ExerciseRow({ exercise, performance, exerciseIconName }) {
  const [latest, previous] = performance?.performances || [];
  const difference = latest && previous && latest.weightKg != null && previous.weightKg != null
    ? Math.round((pounds(latest.weightKg) - pounds(previous.weightKg)) * 10) / 10 : null;
  const trend = !previous ? 'Nouveau' : difference === null ? '' : difference === 0 ? '→ stable' : `${difference > 0 ? '↑ +' : '↓ '}${number(difference)} lbs`;
  return <div className="current-training-exercise">
    <span className="current-training-exercise-icon"><Icon name={exerciseIconName(exercise)} size={20} /></span>
    <span className="current-training-exercise-name"><b>{exercise.name}</b><small>{latest ? `${relativeDay(latest.date)} · ${latest.sets} série${latest.sets > 1 ? 's' : ''}` : 'Pas encore réalisé'}</small></span>
    <span className="current-training-performance"><b>{!latest || latest.weightKg == null ? '—' : `${Number(latest.weightKg) === 0 ? 'Poids du corps' : `${number(pounds(latest.weightKg))} lbs`} × ${latest.reps ?? '—'} reps`}</b>
      {latest && trend && <small className={difference > 0 ? 'progress' : difference < 0 ? 'regress' : ''}>{trend}</small>}</span>
  </div>;
}

function TrainingSession({ session, program, workouts, latest, exerciseIconName }) {
  const [open, setOpen] = useState(latest);
  const [performances, setPerformances] = useState(null);
  const [error, setError] = useState('');
  const sessionWorkout = workouts.find((workout) => sessionForWorkout(workout, program) === session.id);
  useEffect(() => {
    if (!open || performances) return undefined;
    let cancelled = false;
    const load = async () => {
      const sets = [];
      for (let index = 0; index < workouts.length; index += 20) {
        const ids = workouts.slice(index, index + 20).map((workout) => workout.id);
        for (let offset = 0; ; offset += 1000) {
          const { data, error: setsError } = await supabase.from('workout_sets')
            .select('id,workout_id,exercise_id,exercise_name,weight_kg,reps,set_number,created_at')
            .in('workout_id', ids).order('created_at', { ascending: false }).order('id', { ascending: false })
            .range(offset, offset + 999);
          if (setsError) throw setsError;
          sets.push(...(data || []));
          if (!data || data.length < 1000) break;
        }
        const summary = summarizeExercisePerformance(sets, workouts);
        const exercises = session.exercises.length ? session.exercises : summary.filter((item) => item.performances.some((performance) => performance.workoutId === sessionWorkout?.id));
        if (exercises.length && exercises.every((exercise) => (findExercisePerformance(exercise, summary)?.performances.length || 0) >= 2)) break;
      }
      if (!cancelled) { setPerformances(summarizeExercisePerformance(sets, workouts)); setError(''); }
    };
    load().catch((loadError) => { if (!cancelled) setError(loadError.message || 'Impossible de charger les exercices.'); });
    return () => { cancelled = true; };
  }, [open, performances, session.exercises, sessionWorkout?.id, workouts]);
  const exercises = session.exercises.length ? session.exercises : (performances || [])
    .filter((item) => item.performances.some((performance) => performance.workoutId === sessionWorkout?.id));
  const count = session.exercises.length || (performances ? exercises.length : null);
  return <div className="current-training-session">
    <button type="button" className="current-training-session-toggle" aria-expanded={open} onClick={() => { setOpen(!open); setError(''); }}>
      <span className="current-training-session-icon"><Dumbbell size={19} /></span>
      <span className="current-training-session-copy"><span><b>{session.name}</b>{latest && <span className="current-training-last">Dernier</span>}</span>
        <small>{session.duration_min || sessionWorkout?.duration_min || 0} min · {count == null ? '—' : count} exercice{count === 1 ? '' : 's'} · {relativeDay(sessionWorkout?.created_at)}</small></span>
      <ChevronRight className={open ? 'current-training-chevron open' : 'current-training-chevron'} size={19} />
    </button>
    {open && <div className="current-training-exercises">
      {error ? <p className="error" role="alert">{error}</p> : !performances ? <p className="muted">Chargement…</p> : exercises.length
        ? exercises.map((exercise, index) => <ExerciseRow key={`${exercise.id || exercise.name}-${index}`} exercise={exercise} performance={findExercisePerformance(exercise, performances)} exerciseIconName={exerciseIconName} />)
        : <p className="muted">Aucun exercice enregistré.</p>}
    </div>}
  </div>;
}

export function CurrentTraining({ workouts, programs, exerciseIconName }) {
  const current = useMemo(() => currentProgramWorkouts(workouts, programs), [workouts, programs]);
  const [remoteProgram, setRemoteProgram] = useState(null);
  const remoteId = !current?.program && asUuidOrNull(current?.workouts[0]?.program_id);
  useEffect(() => {
    let cancelled = false;
    setRemoteProgram(null);
    if (remoteId) supabase.from('programs').select('id,name,description,days_per_week').eq('id', remoteId).maybeSingle()
      .then(({ data, error }) => { if (!cancelled && !error) setRemoteProgram(data); });
    return () => { cancelled = true; };
  }, [remoteId]);
  if (!current) return <section className="current-training-section"><h2>Entraînement actuel</h2><div className="current-training-empty"><Dumbbell size={22} /><h3>Aucun entraînement en cours</h3><p>Commence un programme depuis l’onglet Entraînement pour suivre ta progression ici.</p><Link className="button primary" to="/train">Choisir un programme</Link></div></section>;
  const latestWorkout = current.workouts[0];
  const titlePrefix = latestWorkout.title?.includes(' · ') ? latestWorkout.title.split(' · ')[0] : null;
  const name = current.program?.name || remoteProgram?.name || (current.key.startsWith('name:') ? current.key.slice(5) : titlePrefix || (remoteId ? 'Programme enregistré' : 'Séances libres'));
  const program = current.program || { ...remoteProgram, name, historical: true, sessions: historicalSessions(current.workouts) };
  const latestId = workouts[0]?.id === latestWorkout.id ? sessionForWorkout(latestWorkout, program) : null;
  const recentCount = current.workouts.filter((workout) => Date.parse(workout.created_at) >= Date.now() - 30 * 86400000).length;
  const frequency = Number(program.days_per_week) || Math.round(recentCount * 7 / 30 * 10) / 10;
  const weeks = Math.max(1, Math.floor((Date.now() - Date.parse(current.workouts[current.workouts.length - 1].created_at)) / (7 * 86400000)) + 1);
  return <section className="current-training-section">
    <h2>Entraînement actuel</h2>
    <div className="current-training-summary">
      <div className="current-training-summary-heading"><h3>{name}</h3><span className="current-training-live"><i /> En cours</span></div>
      {program.description && <p>{program.description}</p>}
      <div className="current-training-meta"><span><small>Fréquence</small><b>{number(frequency)} j/sem</b></span><span><small>Ancienneté</small><b>{weeks} sem.</b></span><span><small>Dernière séance</small><b>{relativeDay(latestWorkout.created_at)}</b></span></div>
    </div>
    <div className="current-training-list">{program.sessions.map((session) => <TrainingSession key={`${current.key}:${latestWorkout.id}:${session.id}`} session={session} program={program} workouts={current.workouts} latest={session.id === latestId} exerciseIconName={exerciseIconName} />)}</div>
    <Link className="button secondary current-training-link" to="/train" state={current.program ? { selectedProgramId: current.program.id } : undefined}>Voir le programme complet <ChevronRight size={17} /></Link>
  </section>;
}