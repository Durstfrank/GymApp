export function cursorFilter(cursor, ascending = false) {
  const operator = ascending ? 'gt' : 'lt';
  return `created_at.${operator}.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.${operator}.${cursor.id})`;
}

export function mergeMessagePages(current, incoming) {
  const messages = new Map(current.map((message) => [message.id, message]));
  for (const message of incoming) messages.set(message.id, { ...messages.get(message.id), ...message });
  return [...messages.values()].sort((left, right) => left.created_at.localeCompare(right.created_at) || left.id.localeCompare(right.id));
}