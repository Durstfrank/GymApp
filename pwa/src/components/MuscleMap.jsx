import { muscleKey } from '../lib/exerciseDetails';

const zones = [
  ['epaules', 'M21 39 Q12 38 11 49 L18 53 L23 46 Z M59 39 Q68 38 69 49 L62 53 L57 46 Z'],
  ['pectoraux', 'M23 41 Q30 37 39 42 L39 52 Q31 55 23 51 Z M57 41 Q50 37 41 42 L41 52 Q49 55 57 51 Z'],
  ['biceps', 'M14 54 L21 54 L19 68 L12 67 Z M66 54 L59 54 L61 68 L68 67 Z'],
  ['abdos', 'M33 55 H47 L46 77 H34 Z'],
  ['quadriceps', 'M26 94 L38 96 L36 130 L27 127 Z M54 94 L42 96 L44 130 L53 127 Z'],
  ['mollets', 'M27 137 L36 139 L34 158 L27 157 Z M53 137 L44 139 L46 158 L53 157 Z'],
];
const backZones = [
  ['epaules', 'M21 39 Q12 38 11 49 L18 53 L23 46 Z M59 39 Q68 38 69 49 L62 53 L57 46 Z'],
  ['dos', 'M23 42 Q40 37 57 42 L52 71 Q40 80 28 71 Z'],
  ['triceps', 'M14 54 L21 54 L19 68 L12 67 Z M66 54 L59 54 L61 68 L68 67 Z'],
  ['fessiers', 'M26 81 Q40 77 54 81 L54 96 Q40 101 26 96 Z'],
  ['ischios', 'M26 99 L38 101 L36 130 L27 127 Z M54 99 L42 101 L44 130 L53 127 Z'],
  ['mollets', 'M27 137 L36 139 L34 158 L27 157 Z M53 137 L44 139 L46 158 L53 157 Z'],
];

export function MuscleMap({ activeMuscles = [] }) {
  const active = new Set(activeMuscles.map(muscleKey).filter(Boolean));
  return <div className="muscle-map">
    {[[zones, 'Avant'], [backZones, 'Arrière']].map(([paths, label]) => <figure key={label}>
      <svg viewBox="0 0 80 170" role="img" aria-label={`${label} : ${activeMuscles.length ? activeMuscles.join(', ') : 'muscles non précisés'}`}>
        <circle cx="40" cy="17" r="11" className="muscle-body" />
        <path className="muscle-body" d="M32 29 L48 29 L59 37 Q68 39 70 50 L74 79 L68 81 L62 56 L56 73 L56 95 L53 132 L55 161 L45 163 L40 119 L35 163 L25 161 L27 132 L24 95 L24 73 L18 56 L12 81 L6 79 L10 50 Q12 39 21 37 Z" />
        {paths.map(([key, path]) => <path key={key} d={path} className={active.has(key) ? 'muscle-zone active' : 'muscle-zone'} />)}
      </svg><figcaption>{label}</figcaption>
    </figure>)}
  </div>;
}
