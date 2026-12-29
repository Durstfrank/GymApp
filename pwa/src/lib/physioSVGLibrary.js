/**
 * Physio SVG Illustrations Library
 * Detailed anatomical SVG diagrams for each physio subzone
 * Used in PhysioZonesScreen for visual muscle identification
 */

export const PHYSIO_SVG_ILLUSTRATIONS = {
  // COU - Neck zone
  'neck_upper_trapezius': {
    name: 'Trapèze supérieur',
    color: '#ffb03a',
    colorDark: '#ff6b00',
    glow: '#ff980055',
    description: 'Entre la nuque et l\'épaule',
    svg: `
      <svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="glow-trap" cx="50%" cy="35%" r="60%">
            <stop offset="0%" stop-color="#ff980055"/>
            <stop offset="100%" stop-color="#ff980000"/>
          </radialGradient>
          <linearGradient id="body-trap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2a3e5c"/>
            <stop offset="100%" stop-color="#1a2a42"/>
          </linearGradient>
          <linearGradient id="muscle-trap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffb03a"/>
            <stop offset="100%" stop-color="#ff6b00"/>
          </linearGradient>
        </defs>
        <rect width="90" height="110" fill="url(#glow-trap)"/>
        <ellipse cx="45" cy="22" rx="16" ry="18" fill="url(#body-trap)" stroke="#3a4f6f" stroke-width="1"/>
        <ellipse cx="29" cy="24" rx="2.5" ry="4" fill="#2a3e5c" stroke="#3a4f6f" stroke-width="0.8"/>
        <ellipse cx="61" cy="24" rx="2.5" ry="4" fill="#2a3e5c" stroke="#3a4f6f" stroke-width="0.8"/>
        <path d="M36 38 L54 38 L56 50 L34 50 Z" fill="url(#body-trap)" stroke="#3a4f6f" stroke-width="1"/>
        <path d="M30 50 Q45 44 60 50 L76 60 L80 76 L72 76 L68 64 L22 64 L18 76 L10 76 L14 60 Z" fill="url(#body-trap)" stroke="#3a4f6f" stroke-width="1"/>
        <path d="M30 56 Q45 53 60 56" fill="none" stroke="#3a4f6f" stroke-width="0.8" opacity="0.6"/>
        <path d="M28 48 Q45 43 62 48 L68 58 Q45 52 22 58 Z" fill="url(#muscle-trap)" opacity="0.95"/>
        <path d="M22 58 L28 70 L38 66 L34 58 Z" fill="url(#muscle-trap)" opacity="0.6"/>
        <path d="M68 58 L62 70 L52 66 L56 58 Z" fill="url(#muscle-trap)" opacity="0.6"/>
        <ellipse cx="18" cy="66" rx="8" ry="6" fill="url(#muscle-trap)" opacity="0.85"/>
        <ellipse cx="72" cy="66" rx="8" ry="6" fill="url(#muscle-trap)" opacity="0.85"/>
        <path d="M30 46 Q45 42 60 46" fill="none" stroke="#fff" stroke-width="1.5" opacity="0.15"/>
      </svg>
    `,
  },

  'neck_elevator_scapulae': {
    name: 'Élévateur de la scapula',
    color: '#ffd93a',
    colorDark: '#ff8c00',
    glow: '#ffb03a44',
    description: 'Entre la nuque et l\'omoplate',
    svg: `
      <svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="glow-lev" cx="50%" cy="35%" r="60%">
            <stop offset="0%" stop-color="#ffb03a44"/>
            <stop offset="100%" stop-color="#ffb03a00"/>
          </radialGradient>
          <linearGradient id="body-lev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2a3e5c"/>
            <stop offset="100%" stop-color="#1a2a42"/>
          </linearGradient>
          <linearGradient id="muscle-lev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffd93a"/>
            <stop offset="100%" stop-color="#ff8c00"/>
          </linearGradient>
        </defs>
        <rect width="90" height="110" fill="url(#glow-lev)"/>
        <ellipse cx="45" cy="22" rx="16" ry="18" fill="url(#body-lev)" stroke="#3a4f6f" stroke-width="1"/>
        <ellipse cx="29" cy="24" rx="2.5" ry="4" fill="#2a3e5c" stroke="#3a4f6f" stroke-width="0.8"/>
        <ellipse cx="61" cy="24" rx="2.5" ry="4" fill="#2a3e5c" stroke="#3a4f6f" stroke-width="0.8"/>
        <path d="M36 38 L54 38 L56 50 L34 50 Z" fill="url(#body-lev)" stroke="#3a4f6f" stroke-width="1"/>
        <path d="M30 50 Q45 44 60 50 L76 60 L80 76 L72 76 L68 64 L22 64 L18 76 L10 76 L14 60 Z" fill="url(#body-lev)" stroke="#3a4f6f" stroke-width="1"/>
        <path d="M34 40 L38 40 L40 70 L35 70 Z" fill="url(#muscle-lev)" opacity="0.95"/>
        <path d="M52 40 L56 40 L55 70 L50 70 Z" fill="url(#muscle-lev)" opacity="0.95"/>
        <path d="M34 38 L38 38" fill="none" stroke="#ffd93a" stroke-width="1.5" opacity="0.4"/>
        <path d="M52 38 L56 38" fill="none" stroke="#ffd93a" stroke-width="1.5" opacity="0.4"/>
      </svg>
    `,
  },

  'neck_scm': {
    name: 'SCM (Sternocléidomastoïdien)',
    color: '#ff7043',
    colorDark: '#d84315',
    glow: '#ff572244',
    description: 'Muscle sur le côté du cou',
    svg: `
      <svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="glow-scm" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stop-color="#ff572244"/>
            <stop offset="100%" stop-color="#ff572200"/>
          </radialGradient>
          <linearGradient id="body-scm" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2a3e5c"/>
            <stop offset="100%" stop-color="#1a2a42"/>
          </linearGradient>
          <linearGradient id="muscle-scm" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ff7043"/>
            <stop offset="100%" stop-color="#d84315"/>
          </linearGradient>
        </defs>
        <rect width="90" height="110" fill="url(#glow-scm)"/>
        <ellipse cx="45" cy="22" rx="16" ry="18" fill="url(#body-scm)" stroke="#3a4f6f" stroke-width="1"/>
        <path d="M36 38 L54 38 L56 50 L34 50 Z" fill="url(#body-scm)" stroke="#3a4f6f" stroke-width="1"/>
        <path d="M30 50 Q45 44 60 50 L76 60 L80 76 L72 76 L68 64 L22 64 L18 76 L10 76 L14 60 Z" fill="url(#body-scm)" stroke="#3a4f6f" stroke-width="1"/>
        <path d="M34 40 L38 40 L44 62 L40 64 Z" fill="url(#muscle-scm)" opacity="0.95"/>
        <path d="M56 40 L52 40 L46 62 L50 64 Z" fill="url(#muscle-scm)" opacity="0.95"/>
        <rect x="44" y="62" width="2" height="8" fill="#3a4f6f" opacity="0.5"/>
      </svg>
    `,
  },

  'neck_cervicals': {
    name: 'Cervicales générales',
    color: '#f06292',
    colorDark: '#c2185b',
    glow: '#e91e6355',
    description: 'Tension globale de la nuque',
    svg: `
      <svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="glow-cerv" cx="50%" cy="30%" r="55%">
            <stop offset="0%" stop-color="#e91e6355"/>
            <stop offset="100%" stop-color="#e91e6300"/>
          </radialGradient>
          <linearGradient id="body-cerv" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2a3e5c"/>
            <stop offset="100%" stop-color="#1a2a42"/>
          </linearGradient>
          <linearGradient id="muscle-cerv" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f06292"/>
            <stop offset="100%" stop-color="#c2185b"/>
          </linearGradient>
        </defs>
        <rect width="90" height="110" fill="url(#glow-cerv)"/>
        <ellipse cx="45" cy="22" rx="16" ry="18" fill="url(#body-cerv)" stroke="#3a4f6f" stroke-width="1"/>
        <path d="M36 38 L54 38 L56 50 L34 50 Z" fill="url(#body-cerv)" stroke="#3a4f6f" stroke-width="1"/>
        <path d="M30 50 Q45 44 60 50 L76 60 L80 76 L72 76 L68 64 L22 64 L18 76 L10 76 L14 60 Z" fill="url(#body-cerv)" stroke="#3a4f6f" stroke-width="1"/>
        <rect x="38" y="40" width="14" height="22" rx="4" fill="url(#muscle-cerv)" opacity="0.95"/>
        <line x1="45" y1="43" x2="45" y2="59" stroke="#fff" stroke-width="0.5" opacity="0.25"/>
        <line x1="41" y1="47" x2="49" y2="47" stroke="#fff" stroke-width="0.5" opacity="0.25"/>
        <line x1="41" y1="52" x2="49" y2="52" stroke="#fff" stroke-width="0.5" opacity="0.25"/>
        <line x1="41" y1="57" x2="49" y2="57" stroke="#fff" stroke-width="0.5" opacity="0.25"/>
      </svg>
    `,
  },

  'neck_suboccipital': {
    name: 'Sous-occipitaux',
    color: '#ba68c8',
    colorDark: '#7b1fa2',
    glow: '#ce93d844',
    description: 'Base du crâne et haute nuque',
    svg: `
      <svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="glow-subocc" cx="50%" cy="25%" r="50%">
            <stop offset="0%" stop-color="#ce93d844"/>
            <stop offset="100%" stop-color="#ce93d800"/>
          </radialGradient>
          <linearGradient id="body-subocc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2a3e5c"/>
            <stop offset="100%" stop-color="#1a2a42"/>
          </linearGradient>
          <linearGradient id="muscle-subocc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ba68c8"/>
            <stop offset="100%" stop-color="#7b1fa2"/>
          </linearGradient>
        </defs>
        <rect width="90" height="110" fill="url(#glow-subocc)"/>
        <ellipse cx="45" cy="22" rx="16" ry="18" fill="url(#body-subocc)" stroke="#3a4f6f" stroke-width="1"/>
        <path d="M36 38 L54 38 L56 50 L34 50 Z" fill="url(#body-subocc)" stroke="#3a4f6f" stroke-width="1"/>
        <path d="M30 50 Q45 44 60 50 L76 60 L80 76 L72 76 L68 64 L22 64 L18 76 L10 76 L14 60 Z" fill="url(#body-subocc)" stroke="#3a4f6f" stroke-width="1"/>
        <ellipse cx="45" cy="30" rx="12" ry="8" fill="url(#muscle-subocc)" opacity="0.9"/>
        <path d="M38 32 L40 34 M52 32 L50 34" fill="none" stroke="#fff" stroke-width="0.8" opacity="0.3"/>
      </svg>
    `,
  },

  'neck_jaw': {
    name: 'Mâchoire & Tempes',
    color: '#29b6f6',
    colorDark: '#0277bd',
    glow: '#4fc3f74d',
    description: 'Tension de la mâchoire et tempes',
    svg: `
      <svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="glow-jaw" cx="50%" cy="30%" r="55%">
            <stop offset="0%" stop-color="#4fc3f74d"/>
            <stop offset="100%" stop-color="#4fc3f700"/>
          </radialGradient>
          <linearGradient id="body-jaw" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2a3e5c"/>
            <stop offset="100%" stop-color="#1a2a42"/>
          </linearGradient>
          <linearGradient id="muscle-jaw" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#29b6f6"/>
            <stop offset="100%" stop-color="#0277bd"/>
          </linearGradient>
        </defs>
        <rect width="90" height="110" fill="url(#glow-jaw)"/>
        <ellipse cx="45" cy="22" rx="16" ry="18" fill="url(#body-jaw)" stroke="#3a4f6f" stroke-width="1"/>
        <path d="M28 20 L35 24 L35 32 L28 28 Z" fill="url(#muscle-jaw)" opacity="0.85"/>
        <path d="M62 20 L55 24 L55 32 L62 28 Z" fill="url(#muscle-jaw)" opacity="0.85"/>
        <path d="M35 24 L40 28 L38 36 L33 32 Z" fill="url(#muscle-jaw)" opacity="0.75"/>
        <path d="M55 24 L50 28 L52 36 L57 32 Z" fill="url(#muscle-jaw)" opacity="0.75"/>
        <path d="M42 36 L45 42 L48 36 Z" fill="url(#muscle-jaw)" opacity="0.8"/>
      </svg>
    `,
  },

  // SHOULDER - Épaule
  'shoulder_front': {
    name: 'Avant de l\'épaule',
    color: '#f97316',
    colorDark: '#ea580c',
    glow: '#fed7aa55',
    description: 'Avant de l\'épaule',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-sh-f" cx="50%" cy="40%"><stop offset="0%" stop-color="#fed7aa55"/><stop offset="100%" stop-color="#fed7aa00"/></radialGradient><linearGradient id="body-sh-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-sh-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f97316"/><stop offset="100%" stop-color="#ea580c"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-sh-f)"/><ellipse cx="45" cy="30" rx="20" ry="22" fill="url(#body-sh-f)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 50 Q45 45 70 50 L80 70 L70 75 L45 65 L20 75 L10 70 Z" fill="url(#body-sh-f)" stroke="#3a4f6f" stroke-width="1"/><ellipse cx="30" cy="58" rx="12" ry="14" fill="url(#muscle-sh-f)" opacity="0.9"/><path d="M28 52 L32 52" fill="none" stroke="#fff" stroke-width="1" opacity="0.3"/></svg>`,
  },

  'shoulder_top': {
    name: 'Haut de l\'épaule',
    color: '#fb923c',
    colorDark: '#f97316',
    glow: '#fed7aa66',
    description: 'Haut de l\'épaule',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-sh-t" cx="50%" cy="35%"><stop offset="0%" stop-color="#fed7aa66"/><stop offset="100%" stop-color="#fed7aa00"/></radialGradient><linearGradient id="body-sh-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-sh-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb923c"/><stop offset="100%" stop-color="#f97316"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-sh-t)"/><ellipse cx="45" cy="30" rx="20" ry="22" fill="url(#body-sh-t)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 50 Q45 45 70 50 L80 70 L70 75 L45 65 L20 75 L10 70 Z" fill="url(#body-sh-t)" stroke="#3a4f6f" stroke-width="1"/><ellipse cx="45" cy="48" rx="18" ry="12" fill="url(#muscle-sh-t)" opacity="0.95"/><path d="M32 46 L58 46" fill="none" stroke="#fff" stroke-width="1.5" opacity="0.2"/></svg>`,
  },

  'shoulder_back': {
    name: 'Arrière de l\'épaule',
    color: '#fdba74',
    colorDark: '#fb923c',
    glow: '#fef3c744',
    description: 'Arrière de l\'épaule',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-sh-b" cx="50%" cy="40%"><stop offset="0%" stop-color="#fef3c744"/><stop offset="100%" stop-color="#fef3c700"/></radialGradient><linearGradient id="body-sh-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-sh-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fdba74"/><stop offset="100%" stop-color="#fb923c"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-sh-b)"/><ellipse cx="45" cy="30" rx="20" ry="22" fill="url(#body-sh-b)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 50 Q45 45 70 50 L80 70 L70 75 L45 65 L20 75 L10 70 Z" fill="url(#body-sh-b)" stroke="#3a4f6f" stroke-width="1"/><ellipse cx="60" cy="58" rx="12" ry="14" fill="url(#muscle-sh-b)" opacity="0.9"/><path d="M58 52 L62 52" fill="none" stroke="#fff" stroke-width="1" opacity="0.3"/></svg>`,
  },

  // UPPER BACK - Haut du dos
  'upper_back_mid': {
    name: 'Milieu du dos',
    color: '#a78bfa',
    colorDark: '#9333ea',
    glow: '#ddd6fe55',
    description: 'Milieu du dos',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-ub-m" cx="50%" cy="50%"><stop offset="0%" stop-color="#ddd6fe55"/><stop offset="100%" stop-color="#ddd6fe00"/></radialGradient><linearGradient id="body-ub-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-ub-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#9333ea"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-ub-m)"/><ellipse cx="45" cy="35" rx="20" ry="20" fill="url(#body-ub-m)" stroke="#3a4f6f" stroke-width="1"/><path d="M15 55 Q45 50 75 55 L80 80 L10 80 Z" fill="url(#body-ub-m)" stroke="#3a4f6f" stroke-width="1"/><rect x="40" y="50" width="10" height="20" rx="2" fill="url(#muscle-ub-m)" opacity="0.9"/><line x1="45" y1="52" x2="45" y2="68" stroke="#fff" stroke-width="0.5" opacity="0.25"/></svg>`,
  },

  'upper_back_traps': {
    name: 'Trapèzes',
    color: '#d8b4fe',
    colorDark: '#a855f7',
    glow: '#f3e8ff66',
    description: 'Trapèzes du dos',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-ub-t" cx="50%" cy="40%"><stop offset="0%" stop-color="#f3e8ff66"/><stop offset="100%" stop-color="#f3e8ff00"/></radialGradient><linearGradient id="body-ub-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-ub-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d8b4fe"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-ub-t)"/><ellipse cx="45" cy="35" rx="20" ry="20" fill="url(#body-ub-t)" stroke="#3a4f6f" stroke-width="1"/><path d="M15 55 Q45 50 75 55 L80 80 L10 80 Z" fill="url(#body-ub-t)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 55 L30 70 L60 70 L70 55 Z" fill="url(#muscle-ub-t)" opacity="0.85"/></svg>`,
  },

  'upper_back_scapula': {
    name: 'Omoplate',
    color: '#c084fc',
    colorDark: '#7c3aed',
    glow: '#ede9fe44',
    description: 'Région de l\'omoplate',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-ub-s" cx="50%" cy="50%"><stop offset="0%" stop-color="#ede9fe44"/><stop offset="100%" stop-color="#ede9fe00"/></radialGradient><linearGradient id="body-ub-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-ub-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c084fc"/><stop offset="100%" stop-color="#7c3aed"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-ub-s)"/><ellipse cx="45" cy="35" rx="20" ry="20" fill="url(#body-ub-s)" stroke="#3a4f6f" stroke-width="1"/><path d="M15 55 Q45 50 75 55 L80 80 L10 80 Z" fill="url(#body-ub-s)" stroke="#3a4f6f" stroke-width="1"/><path d="M28 60 L35 65 L38 75 L28 72 Z" fill="url(#muscle-ub-s)" opacity="0.9"/><path d="M62 60 L55 65 L52 75 L62 72 Z" fill="url(#muscle-ub-s)" opacity="0.9"/></svg>`,
  },

  // LOWER BACK - Bas du dos
  'lower_back_left': {
    name: 'Bas du dos gauche',
    color: '#fbbf24',
    colorDark: '#f59e0b',
    glow: '#fef08a55',
    description: 'Gauche du bas du dos',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-lb-l" cx="40%" cy="60%"><stop offset="0%" stop-color="#fef08a55"/><stop offset="100%" stop-color="#fef08a00"/></radialGradient><linearGradient id="body-lb-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-lb-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-lb-l)"/><path d="M15 40 Q45 35 75 40 L80 90 L10 90 Z" fill="url(#body-lb-l)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 50 L30 55 L28 85 L18 80 Z" fill="url(#muscle-lb-l)" opacity="0.9"/><line x1="24" y1="55" x2="24" y2="80" stroke="#fff" stroke-width="0.5" opacity="0.2"/></svg>`,
  },

  'lower_back_center': {
    name: 'Centre bas du dos',
    color: '#facc15',
    colorDark: '#eab308',
    glow: '#fef3c744',
    description: 'Centre du bas du dos',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-lb-c" cx="50%" cy="60%"><stop offset="0%" stop-color="#fef3c744"/><stop offset="100%" stop-color="#fef3c700"/></radialGradient><linearGradient id="body-lb-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-lb-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#facc15"/><stop offset="100%" stop-color="#eab308"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-lb-c)"/><path d="M15 40 Q45 35 75 40 L80 90 L10 90 Z" fill="url(#body-lb-c)" stroke="#3a4f6f" stroke-width="1"/><rect x="38" y="50" width="14" height="35" rx="2" fill="url(#muscle-lb-c)" opacity="0.9"/><line x1="45" y1="52" x2="45" y2="82" stroke="#fff" stroke-width="0.5" opacity="0.2"/></svg>`,
  },

  'lower_back_right': {
    name: 'Bas du dos droit',
    color: '#fcd34d',
    colorDark: '#fbbf24',
    glow: '#fef3c755',
    description: 'Droit du bas du dos',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-lb-r" cx="60%" cy="60%"><stop offset="0%" stop-color="#fef3c755"/><stop offset="100%" stop-color="#fef3c700"/></radialGradient><linearGradient id="body-lb-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-lb-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fcd34d"/><stop offset="100%" stop-color="#fbbf24"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-lb-r)"/><path d="M15 40 Q45 35 75 40 L80 90 L10 90 Z" fill="url(#body-lb-r)" stroke="#3a4f6f" stroke-width="1"/><path d="M70 50 L60 55 L62 85 L72 80 Z" fill="url(#muscle-lb-r)" opacity="0.9"/><line x1="66" y1="55" x2="66" y2="80" stroke="#fff" stroke-width="0.5" opacity="0.2"/></svg>`,
  },

  // ELBOW - Coude
  'elbow_inner': {
    name: 'Intérieur du coude',
    color: '#06b6d4',
    colorDark: '#0891b2',
    glow: '#cffafe55',
    description: 'Face interne du coude',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-el-i" cx="45%" cy="50%"><stop offset="0%" stop-color="#cffafe55"/><stop offset="100%" stop-color="#cffafe00"/></radialGradient><linearGradient id="body-el-i" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-el-i" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#06b6d4"/><stop offset="100%" stop-color="#0891b2"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-el-i)"/><path d="M25 20 L35 20 L40 50 Q45 60 42 85 L30 85 Q32 60 25 50 Z" fill="url(#body-el-i)" stroke="#3a4f6f" stroke-width="1"/><path d="M32 48 Q38 55 36 75 L32 75 Q33 60 32 48 Z" fill="url(#muscle-el-i)" opacity="0.9"/><path d="M55 20 L65 20 L70 50 Q65 60 68 85 L60 85 Q62 60 65 50 Z" fill="url(#body-el-i)" stroke="#3a4f6f" stroke-width="1"/></svg>`,
  },

  // WRIST - Poignet
  'wrist_front': {
    name: 'Face avant du poignet',
    color: '#3b82f6',
    colorDark: '#1e40af',
    glow: '#bfdbfe55',
    description: 'Flexors et muscles de la face antérieure',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-wr-f" cx="50%" cy="50%"><stop offset="0%" stop-color="#bfdbfe55"/><stop offset="100%" stop-color="#bfdbfe00"/></radialGradient><linearGradient id="body-wr-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-wr-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1e40af"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-wr-f)"/><path d="M15 15 L75 15 L75 50 Q45 55 15 50 Z" fill="url(#body-wr-f)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 50 L80 50 L82 85 Q45 90 8 85 Z" fill="url(#body-wr-f)" stroke="#3a4f6f" stroke-width="1"/><path d="M25 48 Q45 45 65 48 L65 70 Q45 75 25 70 Z" fill="url(#muscle-wr-f)" opacity="0.95"/><path d="M30 70 Q45 72 60 70 L62 85 Q45 88 28 85 Z" fill="url(#muscle-wr-f)" opacity="0.7"/><path d="M25 48 Q35 46 45 46 Q55 46 65 48" fill="none" stroke="#fff" stroke-width="1.5" opacity="0.2"/></svg>`,
  },

  'wrist_back': {
    name: 'Face arrière du poignet',
    color: '#06b6d4',
    colorDark: '#0369a1',
    glow: '#cffafe55',
    description: 'Extensors et muscles de la face postérieure',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-wr-b" cx="50%" cy="50%"><stop offset="0%" stop-color="#cffafe55"/><stop offset="100%" stop-color="#cffafe00"/></radialGradient><linearGradient id="body-wr-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-wr-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#06b6d4"/><stop offset="100%" stop-color="#0369a1"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-wr-b)"/><path d="M15 15 L75 15 L75 50 Q45 55 15 50 Z" fill="url(#body-wr-b)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 50 L80 50 L82 85 Q45 90 8 85 Z" fill="url(#body-wr-b)" stroke="#3a4f6f" stroke-width="1"/><path d="M28 48 Q45 45 62 48 L60 68 Q45 72 30 68 Z" fill="url(#muscle-wr-b)" opacity="0.95"/><path d="M32 68 Q45 70 58 68 L60 82 Q45 86 30 82 Z" fill="url(#muscle-wr-b)" opacity="0.7"/><path d="M35 48 L35 85 M45 46 L45 88 M55 48 L55 82" fill="none" stroke="#06b6d4" stroke-width="1.5" opacity="0.4"/></svg>`,
  },

  'wrist_side': {
    name: 'Côtés du poignet',
    color: '#8b5cf6',
    colorDark: '#6d28d9',
    glow: '#ede9fe55',
    description: 'Muscles radial et ulnaire',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-wr-s" cx="50%" cy="50%"><stop offset="0%" stop-color="#ede9fe55"/><stop offset="100%" stop-color="#ede9fe00"/></radialGradient><linearGradient id="body-wr-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-wr-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#6d28d9"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-wr-s)"/><path d="M15 15 L75 15 L75 50 Q45 55 15 50 Z" fill="url(#body-wr-s)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 50 L80 50 L82 85 Q45 90 8 85 Z" fill="url(#body-wr-s)" stroke="#3a4f6f" stroke-width="1"/><ellipse cx="22" cy="65" rx="6" ry="12" fill="url(#muscle-wr-s)" opacity="0.9"/><ellipse cx="68" cy="65" rx="6" ry="12" fill="url(#muscle-wr-s)" opacity="0.9"/><path d="M18 50 Q22 55 22 80" fill="none" stroke="#8b5cf6" stroke-width="1.5" opacity="0.5"/><path d="M72 50 Q68 55 68 80" fill="none" stroke="#8b5cf6" stroke-width="1.5" opacity="0.5"/></svg>`,
  },

  // HIP - Hanche
  'hip_front': {
    name: 'Avant de la hanche',
    color: '#f43f5e',
    colorDark: '#be123c',
    glow: '#ffe4e6cc',
    description: 'Fléchisseurs de hanche (iliopsoas, rectus femoris)',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-hp-f" cx="50%" cy="40%"><stop offset="0%" stop-color="#ffe4e655"/><stop offset="100%" stop-color="#ffe4e600"/></radialGradient><linearGradient id="body-hp-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-hp-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#be123c"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-hp-f)"/><ellipse cx="30" cy="25" rx="12" ry="14" fill="url(#body-hp-f)" stroke="#3a4f6f" stroke-width="1"/><ellipse cx="60" cy="25" rx="12" ry="14" fill="url(#body-hp-f)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 38 L40 38 L42 95 L18 95 Z" fill="url(#body-hp-f)" stroke="#3a4f6f" stroke-width="1"/><path d="M50 38 L70 38 L72 95 L48 95 Z" fill="url(#body-hp-f)" stroke="#3a4f6f" stroke-width="1"/><path d="M23 40 L37 40 L38 70 L22 70 Z" fill="url(#muscle-hp-f)" opacity="0.95"/><path d="M53 40 L67 40 L68 70 L52 70 Z" fill="url(#muscle-hp-f)" opacity="0.95"/><path d="M22 70 L38 72 L38 90 L22 88 Z" fill="url(#muscle-hp-f)" opacity="0.6"/></svg>`,
  },

  'hip_back': {
    name: 'Arrière de la hanche',
    color: '#d946ef',
    colorDark: '#9333ea',
    glow: '#f3e8ff55',
    description: 'Extenseurs et glutéaux',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-hp-b" cx="50%" cy="40%"><stop offset="0%" stop-color="#f3e8ff55"/><stop offset="100%" stop-color="#f3e8ff00"/></radialGradient><linearGradient id="body-hp-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-hp-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d946ef"/><stop offset="100%" stop-color="#9333ea"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-hp-b)"/><ellipse cx="30" cy="25" rx="12" ry="14" fill="url(#body-hp-b)" stroke="#3a4f6f" stroke-width="1"/><ellipse cx="60" cy="25" rx="12" ry="14" fill="url(#body-hp-b)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 38 L40 38 L42 95 L18 95 Z" fill="url(#body-hp-b)" stroke="#3a4f6f" stroke-width="1"/><path d="M50 38 L70 38 L72 95 L48 95 Z" fill="url(#body-hp-b)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 38 Q30 45 40 50 L40 85 Q30 88 20 85 Z" fill="url(#muscle-hp-b)" opacity="0.95"/><path d="M50 38 Q60 45 70 50 L70 85 Q60 88 50 85 Z" fill="url(#muscle-hp-b)" opacity="0.95"/></svg>`,
  },

  'hip_side': {
    name: 'Côtés de la hanche',
    color: '#06b6d4',
    colorDark: '#0369a1',
    glow: '#cffafe55',
    description: 'Abducteurs et adducteurs',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-hp-s" cx="50%" cy="40%"><stop offset="0%" stop-color="#cffafe55"/><stop offset="100%" stop-color="#cffafe00"/></radialGradient><linearGradient id="body-hp-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-hp-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#06b6d4"/><stop offset="100%" stop-color="#0369a1"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-hp-s)"/><ellipse cx="30" cy="25" rx="12" ry="14" fill="url(#body-hp-s)" stroke="#3a4f6f" stroke-width="1"/><ellipse cx="60" cy="25" rx="12" ry="14" fill="url(#body-hp-s)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 38 L40 38 L42 95 L18 95 Z" fill="url(#body-hp-s)" stroke="#3a4f6f" stroke-width="1"/><path d="M50 38 L70 38 L72 95 L48 95 Z" fill="url(#body-hp-s)" stroke="#3a4f6f" stroke-width="1"/><path d="M15 48 L25 48 L28 85 L12 85 Z" fill="url(#muscle-hp-s)" opacity="0.95"/><path d="M65 48 L75 48 L78 85 L62 85 Z" fill="url(#muscle-hp-s)" opacity="0.95"/></svg>`,
  },

  // KNEE - Genou
  'knee_front': {
    name: 'Avant du genou',
    color: '#ec4899',
    colorDark: '#be185d',
    glow: '#fce7f3cc',
    description: 'Quadriceps et muscles antérieurs',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-kn-f" cx="50%" cy="50%"><stop offset="0%" stop-color="#fce7f355"/><stop offset="100%" stop-color="#fce7f300"/></radialGradient><linearGradient id="body-kn-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-kn-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ec4899"/><stop offset="100%" stop-color="#be185d"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-kn-f)"/><path d="M25 15 L65 15 L70 45 L20 45 Z" fill="url(#body-kn-f)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 45 L70 45 L65 85 L25 85 Z" fill="url(#body-kn-f)" stroke="#3a4f6f" stroke-width="1"/><path d="M28 18 L62 18 L65 42 L25 42 Z" fill="url(#muscle-kn-f)" opacity="0.95"/><circle cx="45" cy="62" r="8" fill="url(#muscle-kn-f)" opacity="0.7"/></svg>`,
  },

  'knee_back': {
    name: 'Arrière du genou',
    color: '#f59e0b',
    colorDark: '#d97706',
    glow: '#fef3c7cc',
    description: 'Ischio-jambiers et muscles postérieurs',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-kn-b" cx="50%" cy="50%"><stop offset="0%" stop-color="#fef3c755"/><stop offset="100%" stop-color="#fef3c700"/></radialGradient><linearGradient id="body-kn-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-kn-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-kn-b)"/><path d="M25 15 L65 15 L70 45 L20 45 Z" fill="url(#body-kn-b)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 45 L70 45 L65 85 L25 85 Z" fill="url(#body-kn-b)" stroke="#3a4f6f" stroke-width="1"/><path d="M28 48 Q35 50 45 55 Q55 50 62 48 L60 80 Q45 85 30 80 Z" fill="url(#muscle-kn-b)" opacity="0.95"/></svg>`,
  },

  'knee_side': {
    name: 'Côtés du genou',
    color: '#10b981',
    colorDark: '#047857',
    glow: '#d1fae555',
    description: 'Muscles latéraux et médians',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-kn-s" cx="50%" cy="50%"><stop offset="0%" stop-color="#d1fae555"/><stop offset="100%" stop-color="#d1fae500"/></radialGradient><linearGradient id="body-kn-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-kn-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#047857"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-kn-s)"/><path d="M25 15 L65 15 L70 45 L20 45 Z" fill="url(#body-kn-s)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 45 L70 45 L65 85 L25 85 Z" fill="url(#body-kn-s)" stroke="#3a4f6f" stroke-width="1"/><path d="M18 50 L25 50 L25 80 L15 80 Z" fill="url(#muscle-kn-s)" opacity="0.95"/><path d="M65 50 L72 50 L75 80 L65 80 Z" fill="url(#muscle-kn-s)" opacity="0.95"/></svg>`,
  },

  // ANKLE - Cheville
  'ankle_front': {
    name: 'Avant de la cheville',
    color: '#14b8a6',
    colorDark: '#0d9488',
    glow: '#ccfbf1cc',
    description: 'Tibia antérieur et muscles antérieurs',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-an-f" cx="50%" cy="60%"><stop offset="0%" stop-color="#ccfbf155"/><stop offset="100%" stop-color="#ccfbf100"/></radialGradient><linearGradient id="body-an-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-an-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#14b8a6"/><stop offset="100%" stop-color="#0d9488"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-an-f)"/><path d="M28 10 L62 10 L65 50 L25 50 Z" fill="url(#body-an-f)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 50 L70 50 L68 95 L22 95 Z" fill="url(#body-an-f)" stroke="#3a4f6f" stroke-width="1"/><path d="M32 48 L38 48 L38 90 L32 90 Z" fill="url(#muscle-an-f)" opacity="0.95"/><path d="M52 48 L58 48 L58 90 L52 90 Z" fill="url(#muscle-an-f)" opacity="0.95"/></svg>`,
  },

  'ankle_back': {
    name: 'Arrière de la cheville',
    color: '#6366f1',
    colorDark: '#4f46e5',
    glow: '#e0e7ff55',
    description: 'Mollet et muscles postérieurs',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-an-b" cx="50%" cy="60%"><stop offset="0%" stop-color="#e0e7ff55"/><stop offset="100%" stop-color="#e0e7ff00"/></radialGradient><linearGradient id="body-an-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-an-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6366f1"/><stop offset="100%" stop-color="#4f46e5"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-an-b)"/><path d="M28 10 L62 10 L65 50 L25 50 Z" fill="url(#body-an-b)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 50 L70 50 L68 95 L22 95 Z" fill="url(#body-an-b)" stroke="#3a4f6f" stroke-width="1"/><path d="M30 50 Q45 55 60 50 L60 90 Q45 95 30 90 Z" fill="url(#muscle-an-b)" opacity="0.95"/></svg>`,
  },

  'ankle_side': {
    name: 'Côtés de la cheville',
    color: '#8b5cf6',
    colorDark: '#7c3aed',
    glow: '#ede9fe55',
    description: 'Muscles latéraux et médians',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-an-s" cx="50%" cy="60%"><stop offset="0%" stop-color="#ede9fe55"/><stop offset="100%" stop-color="#ede9fe00"/></radialGradient><linearGradient id="body-an-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-an-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#7c3aed"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-an-s)"/><path d="M28 10 L62 10 L65 50 L25 50 Z" fill="url(#body-an-s)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 50 L70 50 L68 95 L22 95 Z" fill="url(#body-an-s)" stroke="#3a4f6f" stroke-width="1"/><path d="M18 55 L25 55 L28 92 L15 90 Z" fill="url(#muscle-an-s)" opacity="0.95"/><path d="M65 55 L72 55 L75 92 L68 90 Z" fill="url(#muscle-an-s)" opacity="0.95"/></svg>`,
  },

  // FOOT - Pied
  'foot_top': {
    name: 'Dessus du pied',
    color: '#f97316',
    colorDark: '#ea580c',
    glow: '#fed7aa55',
    description: 'Muscles du dessus (extenseurs)',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-ft-t" cx="50%" cy="60%"><stop offset="0%" stop-color="#fed7aa55"/><stop offset="100%" stop-color="#fed7aa00"/></radialGradient><linearGradient id="body-ft-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-ft-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f97316"/><stop offset="100%" stop-color="#ea580c"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-ft-t)"/><path d="M25 20 L65 20 L70 50 L20 50 Z" fill="url(#body-ft-t)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 50 L78 55 L75 100 L23 100 Z" fill="url(#body-ft-t)" stroke="#3a4f6f" stroke-width="1"/><path d="M28 52 L35 52 L38 95 L28 95 Z" fill="url(#muscle-ft-t)" opacity="0.9"/><path d="M42 52 L48 52 L50 95 L42 95 Z" fill="url(#muscle-ft-t)" opacity="0.9"/><path d="M56 52 L62 52 L62 95 L56 95 Z" fill="url(#muscle-ft-t)" opacity="0.9"/></svg>`,
  },

  'foot_bottom': {
    name: 'Plante du pied',
    color: '#06b6d4',
    colorDark: '#0369a1',
    glow: '#cffafe55',
    description: 'Plante et arche du pied',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-ft-b" cx="50%" cy="60%"><stop offset="0%" stop-color="#cffafe55"/><stop offset="100%" stop-color="#cffafe00"/></radialGradient><linearGradient id="body-ft-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-ft-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#06b6d4"/><stop offset="100%" stop-color="#0369a1"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-ft-b)"/><path d="M25 20 L65 20 L70 50 L20 50 Z" fill="url(#body-ft-b)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 50 L78 55 L75 100 L23 100 Z" fill="url(#body-ft-b)" stroke="#3a4f6f" stroke-width="1"/><path d="M28 55 L72 58 L70 98 L30 98 Z" fill="url(#muscle-ft-b)" opacity="0.95"/><path d="M32 65 Q45 68 58 65" fill="none" stroke="#06b6d4" stroke-width="1.5" opacity="0.4"/></svg>`,
  },

  'foot_heel': {
    name: 'Talon',
    color: '#10b981',
    colorDark: '#059669',
    glow: '#d1fae555',
    description: 'Calcanéum et talon d\'Achille',
    svg: `<svg viewBox="0 0 90 110" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow-ft-h" cx="50%" cy="80%"><stop offset="0%" stop-color="#d1fae555"/><stop offset="100%" stop-color="#d1fae500"/></radialGradient><linearGradient id="body-ft-h" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a3e5c"/><stop offset="100%" stop-color="#1a2a42"/></linearGradient><linearGradient id="muscle-ft-h" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs><rect width="90" height="110" fill="url(#glow-ft-h)"/><path d="M25 20 L65 20 L70 50 L20 50 Z" fill="url(#body-ft-h)" stroke="#3a4f6f" stroke-width="1"/><path d="M20 50 L78 55 L75 100 L23 100 Z" fill="url(#body-ft-h)" stroke="#3a4f6f" stroke-width="1"/><path d="M30 75 L60 75 L62 102 L28 102 Z" fill="url(#muscle-ft-h)" opacity="0.95"/><path d="M32 48 L58 48 L60 75 L30 75 Z" fill="url(#muscle-ft-h)" opacity="0.6"/></svg>`,
  },
};

/**
 * Get SVG illustration for a subzone by ID
 * @param {string} subzoneId - The subzone ID
 * @returns {object|null} SVG illustration object or null if not found
 */
export function getPhysioSVG(subzoneId) {
  return PHYSIO_SVG_ILLUSTRATIONS[subzoneId] || null;
}

/**
 * Check if a subzone has a custom SVG illustration
 * @param {string} subzoneId - The subzone ID
 * @returns {boolean}
 */
export function hasPhysioSVG(subzoneId) {
  return !!PHYSIO_SVG_ILLUSTRATIONS[subzoneId];
}
