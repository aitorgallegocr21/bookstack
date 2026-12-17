import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { BooksService } from '@domain/books/services/books.service';
import {
  CURATED_GENRE_SUGGESTIONS,
  MAX_GENRE_TAGS_COUNT,
  normalizeGenreKey,
  normalizeGenreList,
  parseRawGenreInput,
} from '@domain/books/utils/tag-normalization.utils';

@Component({
  selector: 'app-tag-chips-input',
  standalone: true,
  imports: [],
  templateUrl: './tag-chips-input.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class TagChipsInputComponent {
  protected readonly i18n = inject(I18nService);
  private readonly booksService = inject(BooksService);
  private readonly destroyRef = inject(DestroyRef);
  private blurTimerId: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.blurTimerId !== null) {
        clearTimeout(this.blurTimerId);
        this.blurTimerId = null;
      }
    });
  }

  readonly tags = model<string[]>([]);
  readonly suggestions = input<readonly string[]>([]);
  readonly includeGenreSuggestions = input<boolean>(true);
  readonly maxTags = input<number>(MAX_GENRE_TAGS_COUNT);
  readonly inputId = input<string>('tag-chips-input');
  readonly placeholder = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly listAriaLabel = input<string | undefined>(undefined);

  protected readonly draftInput = signal('');
  protected readonly isDropdownOpen = signal(false);
  protected readonly activeOptionIndex = signal<number>(-1);

  private readonly textInput = viewChild<ElementRef<HTMLInputElement>>('textInput');

  protected readonly isAtLimit = computed(() => this.tags().length >= this.maxTags());

  protected readonly mergedSuggestions = computed(() => {
    if (!this.includeGenreSuggestions()) {
      return normalizeGenreList([...this.suggestions()]);
    }

    const libraryGenres: string[] = [];
    for (const book of this.booksService.books()) {
      if (book.genre) {
        libraryGenres.push(...book.genre);
      }
    }

    const locale = this.i18n.locale();
    const curated = CURATED_GENRE_SUGGESTIONS[locale] ?? CURATED_GENRE_SUGGESTIONS.es;

    return normalizeGenreList([...this.suggestions(), ...libraryGenres, ...curated]);
  });

  protected readonly filteredSuggestions = computed(() => {
    if (this.isAtLimit()) {
      return [];
    }

    const selectedKeys = new Set(this.tags().map((tag) => normalizeGenreKey(tag)));
    const queryKey = normalizeGenreKey(this.draftInput());

    return this.mergedSuggestions()
      .filter((candidate) => {
        const key = normalizeGenreKey(candidate);
        if (selectedKeys.has(key)) {
          return false;
        }
        return !queryKey || key.includes(queryKey);
      })
      .slice(0, 12);
  });

  protected onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (value.includes(',') || value.includes(';')) {
      const parts = value.split(/[,;]/);
      const trailing = parts.pop() ?? '';
      const completed = parts.join(',');
      if (completed.trim()) {
        this.commitRawTags(completed);
      }
      this.draftInput.set(trailing);
      this.isDropdownOpen.set(true);
      this.activeOptionIndex.set(-1);
      return;
    }

    this.draftInput.set(value);
    this.isDropdownOpen.set(true);
    this.activeOptionIndex.set(-1);
  }

  protected onFocus(): void {
    if (this.blurTimerId !== null) {
      clearTimeout(this.blurTimerId);
      this.blurTimerId = null;
    }
    if (!this.isAtLimit()) {
      this.isDropdownOpen.set(true);
    }
  }

  protected onBlur(): void {
    // Defer closing slightly so mousedown/click on dropdown options fires before hide.
    if (this.blurTimerId !== null) {
      clearTimeout(this.blurTimerId);
    }
    this.blurTimerId = setTimeout(() => {
      this.blurTimerId = null;
      this.isDropdownOpen.set(false);
      this.activeOptionIndex.set(-1);
    }, 120);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const options = this.filteredSuggestions();

    switch (event.key) {
      case 'ArrowDown': {
        if (!this.isDropdownOpen()) {
          this.isDropdownOpen.set(true);
        }
        if (options.length > 0) {
          event.preventDefault();
          this.activeOptionIndex.update((idx) => (idx + 1) % options.length);
        }
        break;
      }
      case 'ArrowUp': {
        if (options.length > 0) {
          event.preventDefault();
          this.activeOptionIndex.update((idx) => (idx <= 0 ? options.length - 1 : idx - 1));
        }
        break;
      }
      case 'Escape': {
        if (this.isDropdownOpen()) {
          event.preventDefault();
          event.stopPropagation();
          this.isDropdownOpen.set(false);
          this.activeOptionIndex.set(-1);
        }
        break;
      }
      case 'Enter': {
        const activeIdx = this.activeOptionIndex();
        if (this.isDropdownOpen() && activeIdx >= 0 && activeIdx < options.length) {
          event.preventDefault();
          this.selectSuggestion(options[activeIdx]);
          return;
        }
        if (this.draftInput().trim()) {
          event.preventDefault();
          this.commitDraft();
        }
        break;
      }
      case ',': {
        if (this.draftInput().trim()) {
          event.preventDefault();
          this.commitDraft();
        }
        break;
      }
      case 'Backspace': {
        if (!this.draftInput() && this.tags().length > 0) {
          event.preventDefault();
          this.removeTagAt(this.tags().length - 1);
        }
        break;
      }
    }
  }

  protected commitDraft(): void {
    const raw = this.draftInput();
    if (!raw.trim()) {
      return;
    }

    this.commitRawTags(raw);
    this.draftInput.set('');
    this.activeOptionIndex.set(-1);
  }

  protected selectSuggestion(suggestion: string): void {
    this.commitRawTags(suggestion);
    this.draftInput.set('');
    this.activeOptionIndex.set(-1);
    this.textInput()?.nativeElement.focus();
  }

  protected removeTagAt(index: number): void {
    const current = this.tags();
    if (index < 0 || index >= current.length) {
      return;
    }

    this.tags.set(current.filter((_, idx) => idx !== index));
  }

  private commitRawTags(raw: string): void {
    const parsed = parseRawGenreInput(raw);
    if (parsed.length === 0) {
      return;
    }

    const limit = Math.max(1, this.maxTags());
    const merged = normalizeGenreList([...this.tags(), ...parsed]).slice(0, limit);
    this.tags.set(merged);
  }
}
