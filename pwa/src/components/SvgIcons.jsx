const symbols = (
  <>
    <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></symbol>
    <symbol id="i-msg" viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-8 8H7l-4 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z"/></symbol>
    <symbol id="i-bell" viewBox="0 0 24 24"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/></symbol>
    <symbol id="i-back" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7"/></symbol>
    <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></symbol>
    <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
    <symbol id="i-folder" viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></symbol>
    <symbol id="i-edit" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></symbol>
    <symbol id="i-trash" viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></symbol>
    <symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></symbol>
    <symbol id="i-record" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor"/></symbol>
    <symbol id="i-barbell" viewBox="0 0 24 24"><path d="M2 12h20M5 8v8M19 8v8M8 5v14M16 5v14"/></symbol>
    <symbol id="i-bench" viewBox="0 0 24 24"><path d="M4 7h16M6 5v4M18 5v4"/><path d="M3 15h18M6 15v4M18 15v4"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></symbol>
    <symbol id="i-deadlift" viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><path d="M12 8l-2 6 4 3-2 4"/><path d="M10 14H6M14 17H18"/><path d="M4 18h16M6 16v4M18 16v4"/></symbol>
    <symbol id="i-squat" viewBox="0 0 24 24"><circle cx="13" cy="4.5" r="2"/><path d="M13 7l-3 4 2 4"/><path d="M10 11l-4 2"/><path d="M12 15l-4 3v3"/><path d="M12 15h4l3 3"/></symbol>
    <symbol id="i-pullup" viewBox="0 0 24 24"><path d="M3 4h18"/><circle cx="12" cy="9" r="2"/><path d="M8 4l2.5 4M16 4l-2.5 4"/><path d="M12 11v5M12 16l-2 4M12 16l2 4"/></symbol>
    <symbol id="i-pushup" viewBox="0 0 24 24"><circle cx="17" cy="9" r="2"/><path d="M4 15l5-4h6l2 3"/><path d="M6 19v-3M18 18v-3"/><path d="M3 19h18"/></symbol>
    <symbol id="i-lunge" viewBox="0 0 24 24"><circle cx="13" cy="4.5" r="2"/><path d="M13 7v5l-4 3v4"/><path d="M13 12l4 2 2 3"/><path d="M7 19h4M16 19h4"/></symbol>
    <symbol id="i-stretch" viewBox="0 0 24 24"><circle cx="12" cy="4" r="2"/><path d="M12 6v6"/><path d="M12 9L6 7M12 9l6-2"/><path d="M12 12l-2 5-2 2M12 12l2 5 2 2"/></symbol>
    <symbol id="i-arms" viewBox="0 0 24 24"><circle cx="12" cy="4.5" r="2"/><path d="M12 7v6"/><path d="M9 9l3 3 3-3"/><path d="M9 20v-3l3-4 3 4v3"/></symbol>
    <symbol id="i-fullbody" viewBox="0 0 24 24"><circle cx="12" cy="4" r="2"/><path d="M12 6v6"/><path d="M5 9h14"/><path d="M12 12l-3 4 1 4M12 12l3 4-1 4"/></symbol>
    <symbol id="i-pulse" viewBox="0 0 24 24"><path d="M2 12h4l2-6 4 12 2-6h8"/></symbol>
    <symbol id="i-dumbbell" viewBox="0 0 24 24"><path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/></symbol>
    <symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/></symbol>
  </>
);

export function SvgSprite() {
  return <svg aria-hidden="true" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>{symbols}</svg>;
}

export function Icon({ name, size = 20, className = '' }) {
  return <svg className={`svg-icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><use href={`#i-${name}`} xlinkHref={`#i-${name}`} /></svg>;
}
