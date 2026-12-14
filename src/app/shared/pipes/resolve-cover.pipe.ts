import { DestroyRef, Pipe, PipeTransform, inject } from '@angular/core';
import { CoverBlobService } from '../../core/services/cover-blob.service';
import { extractIdbCoverBookId, isIdbCoverUrl } from '../../core/utils/cover-blob.utils';

@Pipe({
  name: 'resolveCover',
  standalone: true,
  pure: false,
})
export class ResolveCoverPipe implements PipeTransform {
  private readonly coverBlob = inject(CoverBlobService);
  private readonly destroyRef = inject(DestroyRef);
  private retainedBookId: string | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.retainedBookId) {
        this.coverBlob.releaseCover(this.retainedBookId);
        this.retainedBookId = null;
      }
    });
  }

  transform(coverUrl?: string | null, bookId?: string): string {
    const trimmed = coverUrl?.trim() ?? '';
    const nextBookId = isIdbCoverUrl(trimmed)
      ? (extractIdbCoverBookId(trimmed) ?? bookId ?? null)
      : null;

    if (nextBookId !== this.retainedBookId) {
      if (this.retainedBookId) {
        this.coverBlob.releaseCover(this.retainedBookId);
      }
      if (nextBookId) {
        this.coverBlob.retainCover(nextBookId);
      }
      this.retainedBookId = nextBookId;
    }

    return this.coverBlob.getResolvedCover(trimmed || undefined, bookId);
  }
}
