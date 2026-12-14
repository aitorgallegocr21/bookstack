/**
 * Normalizes free-text queries and metadata strings by stripping diacritics,
 * lowercasing, and trimming outer whitespace.
 */
export function normalizeSearchText(text: string | null | undefined): string {
  if (!text) return '';
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}
