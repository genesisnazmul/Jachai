export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

// Accepts [..] or { data: [..] } and always returns an array.
export function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  const inner = (value as { data?: unknown } | null)?.data;
  return Array.isArray(inner) ? (inner as T[]) : [];
}

// Pulls the server's error message out of an axios error.
export function errMsg(e: unknown, fallback: string) {
  const m = (e as { response?: { data?: { message?: string | string[] } } })
    ?.response?.data?.message;
  return Array.isArray(m) ? m.join(', ') : m || fallback;
}

export function formatDate(value: string) {
  const d = new Date(value);
  return isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function initials(name: string) {
  return (
    name
      .split(/[\s_.-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join('') || '?'
  );
}