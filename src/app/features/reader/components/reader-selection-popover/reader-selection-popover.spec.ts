import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { ReaderTextSelection } from '../../models/reader.model';
import {
  ReaderSelectionNoteSubmit,
  ReaderSelectionPopoverComponent,
} from './reader-selection-popover';

const SAMPLE_SELECTION: ReaderTextSelection = {
  text: 'Fear is the mind-killer.',
  cfi: 'epubcfi(/6/8!/4/2/10)',
  chapterLabel: 'Chapter 1',
  progressFraction: 0.25,
  anchorRect: {
    top: 220,
    left: 120,
    width: 160,
    height: 24,
  },
};

@Component({
  standalone: true,
  imports: [ReaderSelectionPopoverComponent],
  template: `
    <app-reader-selection-popover
      [selection]="selection()"
      [reducedMotion]="reducedMotion()"
      (saveQuote)="onSaveQuote($event)"
      (saveNote)="onSaveNote($event)"
      (saveBookmark)="onSaveBookmark($event)"
      (dismissed)="onDismissed()"
    />
  `,
})
class TestHostComponent {
  readonly selection = signal<ReaderTextSelection | null>(SAMPLE_SELECTION);
  readonly reducedMotion = signal<boolean>(false);
  readonly onSaveQuote = vi.fn();
  readonly onSaveNote = vi.fn<(event: ReaderSelectionNoteSubmit) => void>();
  readonly onSaveBookmark = vi.fn();
  readonly onDismissed = vi.fn();
}

describe('ReaderSelectionPopoverComponent', () => {
  async function setup() {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('emits saveQuote and saveBookmark actions with the active selection', async () => {
    const fixture = await setup();
    const host = fixture.componentInstance;

    const quoteBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-selection-quote-btn"]'
    ) as HTMLButtonElement;
    quoteBtn.click();
    expect(host.onSaveQuote).toHaveBeenCalledWith(SAMPLE_SELECTION);

    const bookmarkBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-selection-bookmark-btn"]'
    ) as HTMLButtonElement;
    bookmarkBtn.click();
    expect(host.onSaveBookmark).toHaveBeenCalledWith(SAMPLE_SELECTION);
  });

  it('expands quick note textarea with explicit id/name and emits saveNote', async () => {
    const fixture = await setup();
    const host = fixture.componentInstance;

    const noteBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-selection-note-btn"]'
    ) as HTMLButtonElement;
    noteBtn.click();
    fixture.detectChanges();

    const textarea = fixture.nativeElement.querySelector(
      '#reader-selection-note'
    ) as HTMLTextAreaElement | null;
    expect(textarea).not.toBeNull();
    expect(textarea?.getAttribute('name')).toBe('readerSelectionNote');

    if (textarea) {
      textarea.value = 'Bene Gesserit litany';
      textarea.dispatchEvent(new Event('input'));
    }
    fixture.detectChanges();

    const saveBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-selection-note-save-btn"]'
    ) as HTMLButtonElement;
    saveBtn.click();

    expect(host.onSaveNote).toHaveBeenCalledWith({
      selection: SAMPLE_SELECTION,
      note: 'Bene Gesserit litany',
    });
  });

  it('dismisses note mode first and then the popover on Escape key', async () => {
    const fixture = await setup();
    const host = fixture.componentInstance;

    const noteBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-selection-note-btn"]'
    ) as HTMLButtonElement;
    noteBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#reader-selection-note')).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#reader-selection-note')).toBeNull();
    expect(host.onDismissed).not.toHaveBeenCalled();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(host.onDismissed).toHaveBeenCalledTimes(1);
  });
});
