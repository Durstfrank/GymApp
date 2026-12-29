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
