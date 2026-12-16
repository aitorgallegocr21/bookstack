export type ReadingAnnotationType = 'note' | 'quote' | 'bookmark';

export interface ReadingAnnotation {
  id: string;
  bookId: string;
  type: ReadingAnnotationType;
  content: string;
  commentary?: string;
  pageNumber?: number;
  chapter?: string;
  cfi?: string;
  progressFraction?: number;
  favorite?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CreateReadingAnnotationInput = Omit<
  ReadingAnnotation,
  'id' | 'createdAt' | 'updatedAt'
> & {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
};
