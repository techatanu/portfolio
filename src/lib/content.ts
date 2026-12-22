/** Copy helpers. Unresolved `TODO(atanu)` notes are never rendered, in dev or production. */
const TODO = "TODO(atanu)";

/** The string without its TODO note (sourced text before the note is kept), or null when nothing is left. */
export function copy(s: string | undefined): string | null {
  if (!s) return null;
  const at = s.indexOf(TODO);
  return (at < 0 ? s : s.slice(0, at)).trim() || null;
}

export const copyList = (items: string[]) => items.flatMap((s) => copy(s) ?? []);
