import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EbookExtractorError } from '@domain/books/models/ebook.model';
import { EbookMetadataExtractorService } from './ebook-metadata-extractor.service';
import { ImageOptimizerService } from './image-optimizer.service';

const makeBookMock = vi.fn();
const zipConfigureMock = vi.fn();
const zipGetEntriesMock = vi.fn();
const zipCloseMock = vi.fn();

vi.mock('foliate-js/view.js', () => ({
  makeBook: (...args: unknown[]) => makeBookMock(...args),
}));

vi.mock('foliate-js/vendor/zip.js', () => ({
  configure: (...args: unknown[]) => zipConfigureMock(...args),
  BlobReader: class {
    constructor(public readonly blob: Blob) {}
  },
  TextWriter: class {},
  BlobWriter: class {},
  ZipReader: class {
    getEntries() {
      return zipGetEntriesMock();
    }
    close() {
      return zipCloseMock();
    }
  },
}));

describe('EbookMetadataExtractorService', () => {
  let service: EbookMetadataExtractorService;
  let optimizeSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    optimizeSpy = vi.fn().mockResolvedValue('data:image/webp;base64,optimized');
    zipGetEntriesMock.mockResolvedValue([]);
    zipCloseMock.mockResolvedValue(undefined);

    TestBed.configureTestingModule({
      providers: [
        EbookMetadataExtractorService,
        {
          provide: ImageOptimizerService,
          useValue: { optimize: optimizeSpy },
        },
      ],
    });

    service = TestBed.inject(EbookMetadataExtractorService);
  });

  it('rejects unsupported file extensions before loading foliate-js', async () => {
    const pdfFile = new File(['%PDF-1.7'], 'document.pdf', { type: 'application/pdf' });

    await expect(service.extract(pdfFile)).rejects.toMatchObject({
      name: 'EbookExtractorError',
      code: 'UNSUPPORTED_FORMAT',
    });
    expect(makeBookMock).not.toHaveBeenCalled();
  });

  it('extracts normalized metadata, cover data URL, series, genres, and pageList count from EPUB', async () => {
    const coverBlob = new Blob(['fake-image'], { type: 'image/jpeg' });
    const destroySpy = vi.fn();

    makeBookMock.mockResolvedValue({
      metadata: {
        title: { en: 'Mistborn: The Final Empire' },
        author: [{ name: 'Brandon Sanderson' }],
        publisher: { name: 'Tor Books' },
        published: '2006-07-17',
        identifier: 'urn:isbn:0-7653-1178-X',
        language: ['en'],
        description: '<p>In a world of ash and <strong>mist</strong>.</p>',
        subject: ['Fantasy', 'High Fantasy', 'fantasy'],
        belongsTo: {
          series: { name: 'Mistborn', position: 1 },
        },
      },
      pageList: new Array(541).fill({ label: '1' }),
      toc: [
        { label: 'Prologue', href: 'prologue.xhtml' },
        { label: 'Chapter 1', href: 'ch1.xhtml' },
      ],
      sections: [{ size: 24000 }],
      getCover: vi.fn().mockResolvedValue(coverBlob),
      destroy: destroySpy,
    });

    const epubFile = new File(['PK\x03\x04'], 'mistborn.epub', {
      type: 'application/epub+zip',
    });

    const result = await service.extract(epubFile);

    expect(result).toEqual({
      format: 'epub',
      title: 'Mistborn: The Final Empire',
      author: 'Brandon Sanderson',
      publisher: 'Tor Books',
      publicationYear: 2006,
      isbn: '9780765311788',
      language: 'en',
      description: 'In a world of ash and mist.',
      genres: ['Fantasy', 'High Fantasy'],
      seriesName: 'Mistborn',
      seriesVolume: 1,
      coverDataUrl: 'data:image/webp;base64,optimized',
      estimatedPages: 541,
      totalChapters: 2,
      toc: [
        { label: 'Prologue', href: 'prologue.xhtml' },
        { label: 'Chapter 1', href: 'ch1.xhtml' },
      ],
    });
    expect(optimizeSpy).toHaveBeenCalledTimes(1);
    expect(destroySpy).toHaveBeenCalledTimes(1);
  });

  it('allows EPUBs with standard IDPF/Adobe font obfuscation in META-INF/encryption.xml', async () => {
    const fontObfuscationXml = `<?xml version="1.0" encoding="UTF-8"?>
      <encryption xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
        <EncryptedData xmlns="http://www.w3.org/2001/04/xmlenc#">
          <EncryptionMethod Algorithm="http://www.idpf.org/2008/embedding"/>
          <CipherData><CipherReference URI="OEBPS/Fonts/custom.ttf"/></CipherData>
        </EncryptedData>
      </encryption>`;

    zipGetEntriesMock.mockResolvedValue([
      {
        filename: 'META-INF/encryption.xml',
        getData: vi.fn().mockResolvedValue(fontObfuscationXml),
      },
    ]);

    makeBookMock.mockResolvedValue({
      metadata: { title: 'Obfuscated Font Book' },
      sections: [{ size: 3600 }],
      getCover: vi.fn().mockResolvedValue(null),
    });

    const epubFile = new File(['PK\x03\x04'], 'fonts.epub');
    const result = await service.extract(epubFile);

    expect(result.title).toBe('Obfuscated Font Book');
    expect(result.estimatedPages).toBe(3);
  });

  it('rejects EPUBs with content DRM encryption algorithms with DRM_PROTECTED', async () => {
    const drmEncryptionXml = `<?xml version="1.0" encoding="UTF-8"?>
      <encryption xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
        <EncryptedData xmlns="http://www.w3.org/2001/04/xmlenc#">
          <EncryptionMethod Algorithm="http://www.w3.org/2001/04/xmlenc#aes128-cbc"/>
          <CipherData><CipherReference URI="OEBPS/Text/ch1.xhtml"/></CipherData>
        </EncryptedData>
      </encryption>`;

    zipGetEntriesMock.mockResolvedValue([
      {
        filename: 'META-INF/encryption.xml',
        getData: vi.fn().mockResolvedValue(drmEncryptionXml),
      },
    ]);

    const epubFile = new File(['PK\x03\x04'], 'locked.epub');

    await expect(service.extract(epubFile)).rejects.toThrowError(EbookExtractorError);
    await expect(service.extract(epubFile)).rejects.toMatchObject({
      code: 'DRM_PROTECTED',
    });
    expect(makeBookMock).not.toHaveBeenCalled();
  });

  it('rejects MOBI/AZW3 files with non-zero PalmDOC encryption flags with DRM_PROTECTED', async () => {
    const bytes = new Uint8Array(128);
    const view = new DataView(bytes.buffer);
    view.setUint16(76, 1, false); // numRecords = 1
    view.setUint32(78, 84, false); // record0Offset = 84
    view.setUint16(84 + 12, 2, false); // PalmDOC encryption = 2 (Mobipocket DRM)

    const mobiFile = new File([bytes], 'protected.azw3');

    await expect(service.extract(mobiFile)).rejects.toMatchObject({
      code: 'DRM_PROTECTED',
    });
    expect(makeBookMock).not.toHaveBeenCalled();
  });

  it('gracefully omits coverDataUrl if ImageOptimizerService throws', async () => {
    optimizeSpy.mockRejectedValue(new Error('Canvas failure'));
    makeBookMock.mockResolvedValue({
      metadata: { title: 'Resilient Book' },
      sections: [{ size: 2400 }],
      getCover: vi.fn().mockResolvedValue(new Blob(['img'], { type: 'image/png' })),
    });

    const cbzFile = new File(['PK\x03\x04'], 'comic.cbz');
    const result = await service.extract(cbzFile);

    expect(result.format).toBe('cbz');
    expect(result.title).toBe('Resilient Book');
    expect(result.coverDataUrl).toBeUndefined();
    expect(result.estimatedPages).toBe(1);
  });
});
