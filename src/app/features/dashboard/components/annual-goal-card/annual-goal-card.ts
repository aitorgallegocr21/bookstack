import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { UiStateService } from '../../../../core/services/ui-state.service';
import { AnnualProgress, ReadingGoals } from '../../../books/models/book.model';

/**
 * Parses an annual goal string into a non-negative integer, stripping locale grouping
 * separators (dots, commas, spaces) without mutating or clamping while typing.
 */
export function parseGoalInteger(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return null;
  }

  const normalized = trimmed.replace(/[\s.,_]/g, '');
  if (!/^\d+$/.test(normalized)) {
    return null;
  }

  const parsed = Number.parseInt(normalized, 10);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

@Component({
  selector: 'app-annual-goal-card',
  standalone: true,
  templateUrl: './annual-goal-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block h-full w-full',
    '(document:keydown.escape)': 'handleEscape()',
  },
})
export class AnnualGoalCardComponent implements OnDestroy {
  protected readonly i18n = inject(I18nService);
  private readonly uiState = inject(UiStateService);

  readonly goals = input.required<ReadingGoals>();
  readonly annualProgress = input.required<AnnualProgress>();

  readonly goalsUpdated = output<ReadingGoals>();

  protected readonly isEditModalOpen = signal<boolean>(false);
  protected readonly booksGoalRaw = signal<string>('');
  protected readonly pagesGoalRaw = signal<string>('');

  protected readonly parsedBooksGoal = computed<number | null>(() =>
    parseGoalInteger(this.booksGoalRaw())
  );
  protected readonly parsedPagesGoal = computed<number | null>(() =>
    parseGoalInteger(this.pagesGoalRaw())
  );
  protected readonly isBooksGoalValid = computed<boolean>(() => {
    const val = this.parsedBooksGoal();
    return val !== null && val >= 1 && val <= 1000;
  });
  protected readonly isPagesGoalValid = computed<boolean>(() => {
    const val = this.parsedPagesGoal();
    return val !== null && val >= 10 && val <= 1_000_000;
  });
  protected readonly areGoalInputsValid = computed<boolean>(
    () => this.isBooksGoalValid() && this.isPagesGoalValid()
  );

  protected readonly booksPercentage = computed<number>(() => {
    const target = this.goals().targetBooks;
    if (target <= 0) {
      return 0;
    }
    return Math.min(100, Math.round((this.annualProgress().completedBooks / target) * 100));
  });

  protected readonly pagesPercentage = computed<number>(() => {
    const target = this.goals().targetPages;
    if (target <= 0) {
      return 0;
    }
    return Math.min(100, Math.round((this.annualProgress().pagesRead / target) * 100));
  });

  protected readonly remainingBooks = computed<number>(() => {
    return Math.max(0, this.goals().targetBooks - this.annualProgress().completedBooks);
  });

  protected readonly remainingPages = computed<number>(() => {
    return Math.max(0, this.goals().targetPages - this.annualProgress().pagesRead);
  });

  protected readonly areAllGoalsCompleted = computed<boolean>(() => {
    return this.remainingBooks() === 0 && this.remainingPages() === 0;
  });

  ngOnDestroy(): void {
    if (this.isEditModalOpen()) {
      this.uiState.releaseScrollLock();
    }
  }

  protected openEditModal(): void {
    this.booksGoalRaw.set(String(this.goals().targetBooks));
    this.pagesGoalRaw.set(String(this.goals().targetPages));
    this.uiState.acquireScrollLock();
    this.isEditModalOpen.set(true);
  }

  protected closeEditModal(): void {
    if (this.isEditModalOpen()) {
      this.uiState.releaseScrollLock();
      this.isEditModalOpen.set(false);
    }
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeEditModal();
    }
  }

  protected saveGoals(): void {
    const booksVal = this.parsedBooksGoal();
    const pagesVal = this.parsedPagesGoal();
    if (booksVal === null || pagesVal === null || !this.areGoalInputsValid()) {
      return;
    }

    const targetBooks = Math.max(1, Math.min(1000, booksVal));
    const targetPages = Math.max(10, Math.min(1_000_000, pagesVal));

    this.goalsUpdated.emit({
      year: this.goals().year,
      targetBooks,
      targetPages,
    });
    this.closeEditModal();
  }

  protected handleEscape(): void {
    if (this.isEditModalOpen()) {
      this.closeEditModal();
    }
  }

  protected onBooksInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.booksGoalRaw.set(target.value);
  }

  protected onPagesInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.pagesGoalRaw.set(target.value);
  }
}
