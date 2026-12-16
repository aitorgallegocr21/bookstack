import {
  ReadingAnnotationSchema,
  parseStoredReadingAnnotations,
} from './reading-annotation.schema';

describe('ReadingAnnotationSchema', () => {
  const baseValid = {
    id: 'ann-1',
    bookId: 'book-1',
    type: 'quote' as const,
    content: 'En un lugar de la Mancha, de cuyo nombre no quiero acordarme.',
    createdAt: '2026-12-15T10:00:00.000Z',
    updatedAt: '2026-12-15T10:00:00.000Z',
  };

  it('validates valid quote, note, and bookmark payloads with optional fields', () => {
    const parsedQuote = ReadingAnnotationSchema.parse({
      ...baseValid,
      commentary: 'Iconic opening line',
      pageNumber: 1,
      chapter: 'Capítulo I',
      favorite: true,
    });
    expect(parsedQuote.type).toBe('quote');
    expect(parsedQuote.favorite).toBe(true);

    const parsedBookmark = ReadingAnnotationSchema.parse({
      ...baseValid,
      id: 'ann-2',
      type: 'bookmark',
      content: 'Capítulo III',
      cfi: 'epubcfi(/6/8!/4/2/1:0)',
      progressFraction: 0.42,
    });
    expect(parsedBookmark.cfi).toBe('epubcfi(/6/8!/4/2/1:0)');
    expect(parsedBookmark.progressFraction).toBe(0.42);
  });

  it('rejects out-of-bounds strings and numbers', () => {
    expect(ReadingAnnotationSchema.safeParse({ ...baseValid, content: '' }).success).toBe(false);
    expect(
      ReadingAnnotationSchema.safeParse({ ...baseValid, content: 'x'.repeat(10_001) }).success
    ).toBe(false);
    expect(
      ReadingAnnotationSchema.safeParse({ ...baseValid, commentary: 'x'.repeat(4_001) }).success
    ).toBe(false);
    expect(
      ReadingAnnotationSchema.safeParse({ ...baseValid, chapter: 'x'.repeat(201) }).success
    ).toBe(false);
    expect(
      ReadingAnnotationSchema.safeParse({ ...baseValid, cfi: 'x'.repeat(1_001) }).success
    ).toBe(false);
    expect(ReadingAnnotationSchema.safeParse({ ...baseValid, pageNumber: -1 }).success).toBe(false);
    expect(ReadingAnnotationSchema.safeParse({ ...baseValid, pageNumber: 100_001 }).success).toBe(
      false
    );
    expect(ReadingAnnotationSchema.safeParse({ ...baseValid, pageNumber: 12.5 }).success).toBe(
      false
    );
    expect(
      ReadingAnnotationSchema.safeParse({ ...baseValid, progressFraction: 1.05 }).success
    ).toBe(false);
    expect(
      ReadingAnnotationSchema.safeParse({ ...baseValid, progressFraction: -0.1 }).success
    ).toBe(false);
  });

  it('discards invalid records in parseStoredReadingAnnotations while preserving valid ones', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const result = parseStoredReadingAnnotations([
      baseValid,
      { id: 'bad', bookId: 'book-1', type: 'unknown', content: '' },
      null,
    ]);

    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe('ann-1');
    expect(warnSpy).toHaveBeenCalledTimes(2);
    warnSpy.mockRestore();
  });
});
