import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialogService } from '@core/services/confirm-dialog.service';
import {
  CreateReadingAnnotationInput,
  ReadingAnnotation,
} from '@domain/books/models/reading-annotation.model';
import { ReadingAnnotationsService } from '@domain/books/services/reading-annotations.service';
import { BookAnnotationsSectionComponent } from './book-annotations-section';

describe('BookAnnotationsSectionComponent', () => {
  function setup(initialAnnotations: ReadingAnnotation[] = []) {
    const annotationsSignal = signal<ReadingAnnotation[]>(initialAnnotations);
    const addAnnotation = vi.fn(async (input: CreateReadingAnnotationInput) => {
      const created: ReadingAnnotation = {
        id: `ann-${annotationsSignal().length + 1}`,
        bookId: input.bookId,
        type: input.type,
        content: input.content,
        commentary: input.commentary,
        pageNumber: input.pageNumber,
        chapter: input.chapter,
        cfi: input.cfi,
        progressFraction: input.progressFraction,
        favorite: input.favorite ?? false,
        createdAt: '2026-12-10T10:00:00.000Z',
        updatedAt: '2026-12-10T10:00:00.000Z',
      };
      annotationsSignal.update((list) => [created, ...list]);
      return created;
    });
    const updateAnnotation = vi.fn(async (id: string, patch: Partial<ReadingAnnotation>) => {
      let updated: ReadingAnnotation | null = null;
      annotationsSignal.update((list) =>
        list.map((item) => {
          if (item.id !== id) return item;
          updated = { ...item, ...patch, updatedAt: '2026-12-11T10:00:00.000Z' };
          return updated;
        })
      );
      return updated;
    });
    const deleteAnnotation = vi.fn(async (id: string) => {
      annotationsSignal.update((list) => list.filter((item) => item.id !== id));
    });
    const confirm = vi.fn(async () => true);

    TestBed.configureTestingModule({
      imports: [BookAnnotationsSectionComponent],
      providers: [
        {
          provide: ReadingAnnotationsService,
          useValue: {
            annotations: annotationsSignal,
            addAnnotation,
            updateAnnotation,
            deleteAnnotation,
          },
        },
        {
          provide: ConfirmDialogService,
          useValue: { confirm },
        },
      ],
    });

    const fixture = TestBed.createComponent(BookAnnotationsSectionComponent);
    fixture.componentRef.setInput('bookId', 'book-1');
    fixture.componentRef.setInput('totalPages', 300);
    fixture.componentRef.setInput('hasEbook', true);
    fixture.detectChanges();

    return {
      fixture,
      annotationsSignal,
      addAnnotation,
      updateAnnotation,
      deleteAnnotation,
      confirm,
    };
  }

  it('filters annotations by type and shows live counts', () => {
    const { fixture } = setup([
      {
        id: 'q-1',
        bookId: 'book-1',
        type: 'quote',
        content: 'So it goes.',
        pageNumber: 42,
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
      },
      {
        id: 'n-1',
        bookId: 'book-1',
        type: 'note',
        content: 'Check motif in chapter 3',
        createdAt: '2026-12-02T10:00:00.000Z',
        updatedAt: '2026-12-02T10:00:00.000Z',
      },
      {
        id: 'b-other',
        bookId: 'book-2',
        type: 'bookmark',
        content: 'Other book bookmark',
        createdAt: '2026-12-03T10:00:00.000Z',
        updatedAt: '2026-12-03T10:00:00.000Z',
      },
    ]);

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('[data-testid^="annotation-item-"]').length).toBe(2);

    (root.querySelector('[data-testid="annotations-filter-quote"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(root.querySelectorAll('[data-testid^="annotation-item-"]').length).toBe(1);
    expect(root.querySelector('[data-testid="annotation-item-q-1"]')).not.toBeNull();

    (root.querySelector('[data-testid="annotations-filter-note"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(root.querySelectorAll('[data-testid^="annotation-item-"]').length).toBe(1);
    expect(root.querySelector('[data-testid="annotation-item-n-1"]')).not.toBeNull();
  });

  it('validates composer inputs and creates a new annotation', async () => {
    const { fixture, addAnnotation } = setup();
    const root = fixture.nativeElement as HTMLElement;

    (root.querySelector('[data-testid="annotations-add-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    (root.querySelector('[data-testid="annotations-save-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(root.querySelector('[data-testid="annotations-form-error"]')).not.toBeNull();
    expect(addAnnotation).not.toHaveBeenCalled();

    const pageInput = root.querySelector('#annotation-page-input') as HTMLInputElement;
    pageInput.value = '999';
    pageInput.dispatchEvent(new Event('input'));

    const contentArea = root.querySelector('#annotation-content-textarea') as HTMLTextAreaElement;
    contentArea.value = 'Fear is the mind-killer.';
    contentArea.dispatchEvent(new Event('input'));

    (root.querySelector('[data-testid="annotations-save-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(root.querySelector('[data-testid="annotations-form-error"]')).not.toBeNull();

    pageInput.value = '120';
    pageInput.dispatchEvent(new Event('input'));
    (root.querySelector('[data-testid="annotations-save-btn"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(addAnnotation).toHaveBeenCalledWith(
      expect.objectContaining({
        bookId: 'book-1',
        type: 'quote',
        content: 'Fear is the mind-killer.',
        pageNumber: 120,
      })
    );
    expect(root.querySelector('[data-testid="annotations-composer"]')).toBeNull();
  });

  it('toggles favorite, edits, deletes, and emits CFI navigation and quote card events', async () => {
    const { fixture, updateAnnotation, deleteAnnotation } = setup([
      {
        id: 'q-1',
        bookId: 'book-1',
        type: 'quote',
        content: 'Original quote',
        cfi: 'epubcfi(/6/8!/2/12)',
        favorite: false,
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
      },
    ]);

    const emittedCfis: string[] = [];
    const emittedCards: ReadingAnnotation[] = [];
    fixture.componentInstance.navigateToCfi.subscribe((cfi) => emittedCfis.push(cfi));
    fixture.componentInstance.exportQuoteCard.subscribe((ann) => emittedCards.push(ann));

    const root = fixture.nativeElement as HTMLElement;

    (root.querySelector('[data-testid="annotation-fav-q-1"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(updateAnnotation).toHaveBeenCalledWith('q-1', { favorite: true });

    (root.querySelector('[data-testid="annotation-reader-jump-q-1"]') as HTMLButtonElement).click();
    expect(emittedCfis).toEqual(['epubcfi(/6/8!/2/12)']);

    (root.querySelector('[data-testid="annotation-export-card-q-1"]') as HTMLButtonElement).click();
    expect(emittedCards.length).toBe(1);
    expect(emittedCards[0].id).toBe('q-1');

    (root.querySelector('[data-testid="annotation-edit-q-1"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    const contentArea = root.querySelector('#annotation-content-textarea') as HTMLTextAreaElement;
    contentArea.value = 'Edited quote';
    contentArea.dispatchEvent(new Event('input'));
    (root.querySelector('[data-testid="annotations-save-btn"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(updateAnnotation).toHaveBeenCalledWith(
      'q-1',
      expect.objectContaining({ content: 'Edited quote' })
    );

    (root.querySelector('[data-testid="annotation-delete-q-1"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(deleteAnnotation).toHaveBeenCalledWith('q-1');
  });
});
