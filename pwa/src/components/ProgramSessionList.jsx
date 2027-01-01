import { useEffect, useRef, useState } from 'react';
import { GripVertical, Pencil, Trash2 } from 'lucide-react';
import { arrayMove } from '@dnd-kit/sortable';
import { Icon } from './SvgIcons';

function SessionCard({ session, latest, active, onOpen, onDelete, dragProps, dragging }) {
  const [offset, setOffset] = useState(0);
  const [swiping, setSwiping] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(session.name);
  const gesture = useRef(null);
  const root = useRef(null);
  const timer = useRef(null);
  const cancelledEdit = useRef(false);
  const suppressClick = useRef(false);
  const onDeleteRef = useRef(onDelete);
  onDeleteRef.current = onDelete;

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const element = root.current;
    const preventHorizontal = (event) => {
      if (gesture.current?.horizontal && event.cancelable) event.preventDefault();
    };
    element.addEventListener('touchmove', preventHorizontal, { passive: false });
    return () => element.removeEventListener('touchmove', preventHorizontal);
  }, []);

  const remove = () => {
    if (deleting) return;
    setSwiping(false);
    setDeleting(true);
    setOffset(-110);
    timer.current = setTimeout(() => {
      if (!onDeleteRef.current()) {
        setDeleting(false);
        setOffset(0);
      }
    }, 200);
  };
  const finishRename = () => {
    if (cancelledEdit.current) {
      cancelledEdit.current = false;
      return;
    }
    if (name.trim() === session.name || dragProps.onRename(name)) setEditing(false);
  };
  const pointerDown = (event) => {
    if (event.button !== 0 || deleting || editing || event.target.closest('.handle-btn, .edit-btn, input')) return;
    suppressClick.current = false;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
  };
  const pointerMove = (event) => {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.horizontal && Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) {
      gesture.current = null;
      return;
    }
    if (!current.horizontal && dx < -10 && Math.abs(dx) > Math.abs(dy)) {
      current.horizontal = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setSwiping(true);
    }
    if (current.horizontal) {
      if (event.cancelable) event.preventDefault();
      setOffset(Math.max(-110, Math.min(0, dx)));
    }
  };
  const pointerEnd = (event, cancelled = false) => {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    gesture.current = null;
    if (!cancelled && current.horizontal && event.clientX - current.x < -60) remove();
    else { setSwiping(false); setOffset(0); }
  };
  return <div ref={root} className={`session-wrap ${swiping ? 'swiping' : ''} ${deleting ? 'swiped' : ''} ${dragging ? 'dragging' : ''}`} data-session-id={session.id}>
    <div className="session-swipe-bg" aria-hidden="true"><Trash2 size={17} /> Suppr.</div>
    <div className="session-card" style={{ transform: `translateX(${offset}px)`, transition: swiping ? 'none' : undefined }}
      onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd}
      onPointerCancel={(event) => pointerEnd(event, true)}
      onClickCapture={(event) => { if (suppressClick.current) { event.preventDefault(); event.stopPropagation(); suppressClick.current = false; } }}>
      <div className="session-header">
        <div className="session-left">
          <button type="button" className="handle-btn" aria-label={`Réordonner ${session.name}`} {...dragProps.handle}><GripVertical size={20} /></button>
          <span className="session-icon"><Icon name="dumbbell" size={22} /></span>
          {editing ? <input className="session-name-input" aria-label="Nom de la séance" value={name} autoFocus maxLength={70}
            onChange={(event) => setName(event.target.value)} onBlur={finishRename}
            onKeyDown={(event) => {
              if (event.key === 'Enter') { event.preventDefault(); event.currentTarget.blur(); }
              if (event.key === 'Escape') { cancelledEdit.current = true; setName(session.name); setEditing(false); }
            }} />
            : <><b>{session.name}</b><button type="button" className="edit-btn icon-button" aria-label={`Renommer ${session.name}`} onClick={() => { cancelledEdit.current = false; setName(session.name); setEditing(true); }}><Pencil size={15} /></button></>}
        </div>
        {active ? <span className="active-session-badge">En cours</span> : latest && <span className="latest-session-badge">✓ Dernier fait</span>}
      </div>
      <small>{session.duration_min} min · {session.exercises.length} exercices</small>
      <div className="session-actions">
        <button type="button" className="button secondary" onClick={onOpen}>{active ? 'Reprendre la séance' : 'Ouvrir la séance'} <Icon name="arrow" size={15} /></button>
        <button type="button" className="icon-button destructive-icon" aria-label={`Supprimer ${session.name}`} onClick={remove}><Trash2 size={16} /></button>
      </div>
    </div>
  </div>;
}

export function ProgramSessionList({ sessions, workouts, latestId, activeId, onOpen, onDelete, onRename, onReorder, readOnly = false }) {
  // Support two input types: sessions (with complex structure) or workouts (simple read-only)
  const items = sessions || workouts || [];
  const isReadOnly = readOnly || !sessions;
  
  if (isReadOnly && !items.length) {
    return <p className="muted">Aucun entraînement enregistré.</p>;
  }
  if (!isReadOnly && !items.length) {
    return <p className="muted">Aucune séance. Clique sur « + Ajouter » pour en créer une.</p>;
  }

  // Read-only mode: simple display for public profile
  if (isReadOnly) {
    return <div className="program-session-list">
      {items.map((workout) => (
        <div key={workout.id} className="session-wrap">
          <div className="session-card">
            <div className="session-header">
              <div className="session-left">
                <span className="session-icon"><Icon name="dumbbell" size={22} /></span>
                <b>{workout.title || 'Séance sans titre'}</b>
              </div>
            </div>
            <small>{workout.duration_min || 0} min · {new Date(workout.created_at).toLocaleDateString('fr-FR')}</small>
          </div>
        </div>
      ))}
    </div>;
  }

  // Editable mode: full interactive session list
  const [ordered, setOrdered] = useState(items);
  const [draggingId, setDraggingId] = useState(null);
  const list = useRef(null);
  const orderRef = useRef(items);
  const drag = useRef(null);
  useEffect(() => { orderRef.current = items; setOrdered(items); }, [items]);
  const setOrder = (items) => { orderRef.current = items; setOrdered(items); };
  const finishDrag = (cancelled) => {
    const current = drag.current;
    if (!current) return;
    drag.current = null;
    setDraggingId(null);
    const changed = current.initial.some((session, index) => session.id !== orderRef.current[index]?.id);
    if (cancelled || (changed && !onReorder(orderRef.current))) setOrder(current.initial);
  };
  const handle = (session) => ({
    onPointerDown: (event) => {
      if (event.button !== 0 || drag.current) return;
      event.preventDefault();
      list.current.setPointerCapture(event.pointerId);
      drag.current = { id: session.id, pointerId: event.pointerId, initial: orderRef.current };
      setDraggingId(session.id);
    },
    onKeyDown: (event) => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      const from = orderRef.current.findIndex((item) => item.id === session.id);
      const to = from + (event.key === 'ArrowUp' ? -1 : 1);
      if (to < 0 || to >= orderRef.current.length) return;
      const next = arrayMove(orderRef.current, from, to);
      if (onReorder(next)) setOrder(next);
    },
  });
  return <div className="program-session-list" ref={list}
    onPointerMove={(event) => {
      if (!drag.current || drag.current.pointerId !== event.pointerId) return;
      const wrappers = [...list.current.querySelectorAll('.session-wrap')];
      const target = wrappers.find((node) => {
        const rect = node.getBoundingClientRect();
        return event.clientY >= rect.top && event.clientY <= rect.bottom;
      });
      if (!target) return;
      const from = orderRef.current.findIndex((item) => item.id === drag.current.id);
      const to = orderRef.current.findIndex((item) => item.id === target.dataset.sessionId);
      if (from >= 0 && to >= 0 && from !== to) setOrder(arrayMove(orderRef.current, from, to));
    }}
    onPointerUp={(event) => { if (drag.current?.pointerId === event.pointerId) finishDrag(false); }}
    onPointerCancel={(event) => { if (drag.current?.pointerId === event.pointerId) finishDrag(true); }}
    onLostPointerCapture={(event) => { if (drag.current?.pointerId === event.pointerId) finishDrag(true); }}>
    {ordered.map((session) => <SessionCard key={session.id} session={session}
    latest={session.id === latestId} active={session.id === activeId} dragging={draggingId === session.id} onOpen={() => onOpen(session)}
    onDelete={() => onDelete(session.id)}
    dragProps={{ handle: handle(session), onRename: (name) => onRename(session.id, name) }} />)}</div>;
}
