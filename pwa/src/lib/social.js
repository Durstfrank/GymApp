export const reactions = ['❤️', '🔥', '💪', '😂'];

export function activeStoryGroups(groups, now = Date.now()) {
  return groups.map((group) => ({
    ...group,
    stories: group.stories.filter((story) => Date.parse(story.expires_at) > now),
  })).filter((group) => group.stories.length);
}

export function splitSocialText(text = '') {
  const pattern = /(^|[^\p{L}\p{N}_.@#-])(@[\p{L}\p{N}_-]+(?:\.[\p{L}\p{N}_-]+)*|#[\p{L}\p{N}_]+)/gu;
  const parts = [];
  let end = 0;
  for (const match of text.matchAll(pattern)) {
    const start = match.index + match[1].length;
    if (start > end) parts.push({ type: 'text', value: text.slice(end, start) });
    parts.push({ type: match[2][0] === '@' ? 'mention' : 'tag', value: match[2] });
    end = start + match[2].length;
  }
  if (end < text.length) parts.push({ type: 'text', value: text.slice(end) });
  return parts;
}

export function localDay(value) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function workoutStreak(dates, now = new Date()) {
  const days = new Set(dates.map(localDay));
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(localDay(day))) day.setDate(day.getDate() - 1);
  let count = 0;
  while (days.has(localDay(day))) {
    count += 1;
    day.setDate(day.getDate() - 1);
  }
  return count;
}
