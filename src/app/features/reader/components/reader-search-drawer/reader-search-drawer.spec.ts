import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReaderSearchMatch } from '../../models/reader.model';
import { ReaderSearchDrawerComponent } from './reader-search-drawer';

describe('ReaderSearchDrawerComponent', () => {
  let fixture: ComponentFixture<ReaderSearchDrawerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReaderSearchDrawerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ReaderSearchDrawerComponent);
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();
  });

  it('streams search results, highlights matching term, and emits matchSelected on click', async () => {
    const selectSpy = vi.fn();
    fixture.componentInstance.matchSelected.subscribe(selectSpy);

    fixture.componentRef.setInput('searchFn', async function* (): AsyncIterable<
      ReaderSearchMatch[]
    > {
      yield [
        {
          cfi: 'epubcfi(/6/4!/4/2)',
          chapterLabel: 'Chapter 1',
          excerpt: 'Fear is the mind-killer in the desert.',
        },
      ];
    });
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector(
      '[data-testid="reader-search-input"]'
    ) as HTMLInputElement;
    input.value = 'mind-killer';
    input.dispatchEvent(new Event('input'));

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));

    await new Promise((resolve) => setTimeout(resolve, 20));
    fixture.detectChanges();

    const items = fixture.nativeElement.querySelectorAll(
      '[data-testid="reader-search-item"]'
    ) as NodeListOf<HTMLButtonElement>;
    expect(items.length).toBe(1);
    expect(items[0].querySelector('mark')?.textContent).toBe('mind-killer');

    items[0].click();
    expect(selectSpy).toHaveBeenCalledWith('epubcfi(/6/4!/4/2)');
  });

  it('clears results and emits searchCleared when clear button is clicked', async () => {
    const clearSpy = vi.fn();
    fixture.componentInstance.searchCleared.subscribe(clearSpy);

    const input = fixture.nativeElement.querySelector(
      '[data-testid="reader-search-input"]'
    ) as HTMLInputElement;
    input.value = 'arrakis';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const clearBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-search-clear-btn"]'
    ) as HTMLButtonElement;
    clearBtn.click();
    fixture.detectChanges();

    expect(input.value).toBe('');
    expect(clearSpy).toHaveBeenCalled();
  });
});
