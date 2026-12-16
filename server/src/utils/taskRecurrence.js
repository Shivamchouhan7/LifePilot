export function getNextDueDate(dueAt, recurring) {
  if (!dueAt || !recurring) return null;
  const date = new Date(dueAt);
  if (Number.isNaN(date.getTime())) return null;
  if (recurring === 'daily') date.setDate(date.getDate() + 1);
  else if (recurring === 'weekly') date.setDate(date.getDate() + 7);
  else if (recurring === 'monthly') {
    const day = date.getDate();
    date.setDate(1);
    date.setMonth(date.getMonth() + 1);
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    date.setDate(Math.min(day, lastDay));
  } else return null;
  return date;
}
