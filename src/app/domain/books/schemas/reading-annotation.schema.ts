import '../../../core/zod-config';
import * as z from 'zod';
import { ReadingAnnotation } from '@domain/books/models/reading-annotation.model';

export const ReadingAnnotationTypeSchema = z.enum(['note', 'quote', 'bookmark']);

export const ReadingAnnotationSchema = z.object({
  id: z.string().min(1).max(128),
  bookId: z.string().min(1).max(128),
  type: ReadingAnnotationTypeSchema,
  content: z.string().min(1).max(10_000),
  commentary: z.string().max(4_000).optional(),
  pageNumber: z.number().int().min(0).max(100_000).optional(),
  chapter: z.string().max(200).optional(),
  cfi: z.string().max(1_000).optional(),
  progressFraction: z.number().min(0).max(1).optional(),
  favorite: z.boolean().optional(),
  createdAt: z.string().min(1).max(64),
  updatedAt: z.string().min(1).max(64),
});

/**
 * Validates raw persisted reading annotation records with Zod, discarding corrupted items safely.
 */
export function parseStoredReadingAnnotations(records: unknown[]): ReadingAnnotation[] {
  const validAnnotations: ReadingAnnotation[] = [];

  for (const record of records) {
    const parsed = ReadingAnnotationSchema.safeParse(record);
    if (parsed.success) {
      validAnnotations.push(parsed.data);
    } else {
      console.warn(
        '[ReadingAnnotationSchema] Discarded invalid persisted annotation record:',
        parsed.error.issues
      );
    }
  }

  return validAnnotations;
}
