import { Pipe, PipeTransform, inject } from '@angular/core';
import { CoverBlobService } from '../../core/services/cover-blob.service';

@Pipe({
  name: 'resolveCover',
  standalone: true,
  pure: false,
})
export class ResolveCoverPipe implements PipeTransform {
  private readonly coverBlob = inject(CoverBlobService);

  transform(coverUrl?: string | null, bookId?: string): string {
    return this.coverBlob.getResolvedCover(coverUrl ?? undefined, bookId);
  }
}
