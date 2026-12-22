export function cursorFilter(cursor, ascending = false) {
  const operator = ascending ? 'gt' : 'lt';
  return `created_at.${operator}.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.${operator}.${cursor.id})`;
}