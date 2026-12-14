import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { describe, expect, it, beforeEach } from 'vitest';
import { BooksService } from '@domain/books/services/books.service';
import { TagChipsInputComponent } from './tag-chips-input';

describe('TagChipsInputComponent', () => {
  let fixture: ComponentFixture<TagChipsInputComponent>;
  let component: TagChipsInputComponent;

  const mockBooks = signal([
    {
      id: 'b1',
      title: 'Dune',
      author: 'Frank Herbert',
      totalPages: 412,
      currentPage: 100,
      status: 'reading' as const,
      genre: ['Space Opera', 'Classic'],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ]);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TagChipsInputComponent],
      providers: [
        {
          provide: BooksService,
          useValue: {
            books: mockBooks.asReadonly(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TagChipsInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('adds normalized tags via Enter key and comma input', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[type="text"]');

    input.value = '  #Cyberpunk  ';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(component.tags()).toEqual(['Cyberpunk']);

    input.value = 'Mystery, ';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.tags()).toEqual(['Cyberpunk', 'Mystery']);
  });

  it('removes tags via Backspace on empty input and chip remove button', () => {
    component.tags.set(['Fantasy', 'Sci-Fi']);
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[type="text"]');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
    fixture.detectChanges();

    expect(component.tags()).toEqual(['Fantasy']);

    const removeButtons = fixture.nativeElement.querySelectorAll('span[role="listitem"] button');
    expect(removeButtons.length).toBe(1);
    (removeButtons[0] as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(component.tags()).toEqual([]);
  });

  it('filters autocomplete suggestions from library books and excludes already selected tags', () => {
    component.tags.set(['Classic']);
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[type="text"]');
    input.dispatchEvent(new Event('focus'));
    input.value = 'Space';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const options = Array.from(
      fixture.nativeElement.querySelectorAll('ul[role="listbox"] li[role="option"]')
    ) as HTMLElement[];

    expect(options.some((el) => el.textContent?.includes('Space Opera'))).toBe(true);
    expect(options.some((el) => el.textContent?.includes('Classic'))).toBe(false);
  });

  it('supports keyboard ArrowDown and Enter selection from autocomplete dropdown', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[type="text"]');
    input.dispatchEvent(new Event('focus'));
    input.value = 'Space Opera';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(component.tags()).toEqual(['Space Opera']);
  });
});
