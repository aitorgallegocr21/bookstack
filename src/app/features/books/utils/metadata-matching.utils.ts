import { BookMetadataCandidate } from '../models/book-metadata.model';

export interface CandidateRankingContext {
  query?: string;
  title?: string;
  author?: string;
  preferredLanguage?: string;
}

const EDITION_NOISE_REGEX =
  /\s*[\(\[][^)\]]*(?:edici[oó]n|edition|ilustrad[oa]|tapa\s+(?:dura|blanda)|pocket|bolsillo|reimpresi[oó]n|aniversario|special|deluxe|illustrated|hardcover|paperback|spanish|english|espa[nñ]ol|\d+(?:\.|ª|a)?\s*ed\.?)[^)\]]*[\)\]]/gi;

const BRACKET_TAG_REGEX = /\s*\[[^\]\n]+\]/g;
const LEADING_ARTICLE_REGEX = /^(?:el|la|los|las|un|una|unos|unas|the|a|an)\s+(.{3,})$/;

export function normalizeTextForComparison(value?: string | null): string {
  if (!value) return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripEditionNoise(rawTitle: string): string {
  return rawTitle.replace(EDITION_NOISE_REGEX, ' ').replace(BRACKET_TAG_REGEX, ' ').trim();
}

function normalizeTitleWithoutNoiseAndArticle(rawTitle: string): string {
  const normalized = normalizeTextForComparison(stripEditionNoise(rawTitle));
  const match = LEADING_ARTICLE_REGEX.exec(normalized);
  return match ? match[1] : normalized;
}

function extractPrimaryTitle(rawTitle: string): string {
  const withoutNoise = stripEditionNoise(rawTitle);
  const primarySegment = withoutNoise.split(/\s*[:–—]\s*|\s+-\s+/)[0] ?? withoutNoise;
  return normalizeTitleWithoutNoiseAndArticle(primarySegment);
}

export function isStrictTitleMatch(bookTitle: string, candidateTitle: string): boolean {
  const normBook = normalizeTextForComparison(bookTitle);
  const normCandidate = normalizeTextForComparison(candidateTitle);
  if (!normBook || !normCandidate) return false;
  if (normBook === normCandidate) return true;

  const cleanBook = normalizeTitleWithoutNoiseAndArticle(bookTitle);
  const cleanCandidate = normalizeTitleWithoutNoiseAndArticle(candidateTitle);
  if (cleanBook && cleanBook === cleanCandidate) return true;

  const primaryBook = extractPrimaryTitle(bookTitle);
  const primaryCandidate = extractPrimaryTitle(candidateTitle);
  return primaryBook.length >= 4 && primaryBook === primaryCandidate;
}

function matchesAbbreviatedAuthor(
  shorterTokens: readonly string[],
  longerTokens: readonly string[]
): boolean {
  const sigShorter = shorterTokens.filter((token) => token.length >= 2);
  const initials = shorterTokens.filter((token) => token.length === 1);
  if (sigShorter.length !== 1 || initials.length === 0) {
    return false;
  }

  const surname = sigShorter[0];
  if (!longerTokens.includes(surname)) {
    return false;
  }

  return initials.some((initial) =>
    longerTokens.some((token) => token !== surname && token.startsWith(initial))
  );
}

export function isStrictAuthorMatch(bookAuthor: string, candidateAuthor: string): boolean {
  const normBook = normalizeTextForComparison(bookAuthor);
  const normCandidate = normalizeTextForComparison(candidateAuthor);
  if (!normBook || !normCandidate) return false;
  if (normBook === normCandidate) return true;

  const bookTokens = normBook.split(' ').filter(Boolean);
  const candTokens = normCandidate.split(' ').filter(Boolean);
  const sigBook = bookTokens.filter((token) => token.length >= 2);
  const sigCand = candTokens.filter((token) => token.length >= 2);

  const bookSet = new Set(bookTokens);
  const candSet = new Set(candTokens);

  if (sigBook.length > 0 && sigBook.every((token) => candSet.has(token))) {
    return true;
  }
  if (sigCand.length > 0 && sigCand.every((token) => bookSet.has(token))) {
    return true;
  }

  return (
    matchesAbbreviatedAuthor(bookTokens, candTokens) ||
    matchesAbbreviatedAuthor(candTokens, bookTokens)
  );
}

export function computeTitleSimilarityScore(queryTitle: string, candidateTitle: string): number {
  const normQuery = normalizeTextForComparison(queryTitle);
  const normCand = normalizeTextForComparison(candidateTitle);
  if (!normQuery || !normCand) return 0;
  if (normQuery === normCand) return 10;

  const cleanQuery = normalizeTitleWithoutNoiseAndArticle(queryTitle);
  const cleanCand = normalizeTitleWithoutNoiseAndArticle(candidateTitle);
  if (cleanQuery && cleanQuery === cleanCand) return 9;

  const primaryQuery = extractPrimaryTitle(queryTitle);
  const primaryCand = extractPrimaryTitle(candidateTitle);
  if (primaryQuery.length >= 3 && primaryQuery === primaryCand) return 7;

  const queryTokens = cleanQuery.split(' ').filter((t) => t.length >= 2);
  const candTokens = cleanCand.split(' ').filter((t) => t.length >= 2);
  if (queryTokens.length === 0 || candTokens.length === 0) return 0;

  const candSet = new Set(candTokens);
  let overlap = 0;
  for (const token of queryTokens) {
    if (candSet.has(token)) overlap++;
  }

  const ratio = overlap / Math.max(queryTokens.length, candTokens.length);
  return Math.round(ratio * 60) / 10;
}

export function computeAuthorSimilarityScore(queryAuthor: string, candidateAuthor: string): number {
  const normQuery = normalizeTextForComparison(queryAuthor);
  const normCand = normalizeTextForComparison(candidateAuthor);
  if (!normQuery || !normCand) return 0;
  if (normQuery === normCand) return 6;
  if (isStrictAuthorMatch(queryAuthor, candidateAuthor)) return 5;

  const queryTokens = normQuery.split(' ').filter((t) => t.length >= 2);
  const candTokens = normCand.split(' ').filter((t) => t.length >= 2);
  if (queryTokens.length === 0 || candTokens.length === 0) return 0;

  const candSet = new Set(candTokens);
  let overlap = 0;
  for (const token of queryTokens) {
    if (candSet.has(token)) overlap++;
  }

  const ratio = overlap / Math.max(queryTokens.length, candTokens.length);
  return Math.round(ratio * 40) / 10;
}

export function scoreCandidateCompleteness(candidate: BookMetadataCandidate): number {
  let score = 0;
  if (candidate.coverUrl) score += 3;
  if (candidate.totalPages && candidate.totalPages > 1) score += 2;
  if (candidate.isbn) score += 2;
  if (candidate.synopsis?.trim()) score += 2;
  if (candidate.publisher) score += 1;
  if (candidate.publicationYear) score += 1;
  if (candidate.seriesName) score += 1;
  if (candidate.genre && candidate.genre.length > 0) score += 1;
  if (candidate.source === 'merged') score += 1;
  return score;
}

export function scoreCandidateRelevance(
  candidate: BookMetadataCandidate,
  context?: CandidateRankingContext
): number {
  let score = scoreCandidateCompleteness(candidate);

  if (context?.title) {
    score += computeTitleSimilarityScore(context.title, candidate.title);
  } else if (context?.query) {
    score += computeTitleSimilarityScore(context.query, candidate.title) * 0.6;
  }

  if (context?.author) {
    score += computeAuthorSimilarityScore(context.author, candidate.author);
  }

  if (context?.preferredLanguage && candidate.language) {
    if (candidate.language.toLowerCase() === context.preferredLanguage.toLowerCase()) {
      score += 2.5;
    }
  }

  return score;
}
