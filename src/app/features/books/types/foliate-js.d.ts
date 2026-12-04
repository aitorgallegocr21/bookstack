declare module 'foliate-js/view.js' {
  export interface FoliateContributor {
    name?: string | Record<string, string>;
  }

  export interface FoliateSeriesEntry {
    name?: string | Record<string, string>;
    position?: number;
  }

  export interface FoliateAltIdentifier {
    value?: string;
    scheme?: string;
  }

  export interface FoliateMetadata {
    identifier?: string;
    title?: string | Record<string, string>;
    author?: string | FoliateContributor | Array<string | FoliateContributor>;
    publisher?: string | FoliateContributor;
    published?: string;
    language?: string | string[];
    description?: string;
    subject?: Array<string | FoliateContributor>;
    belongsTo?: {
      series?: FoliateSeriesEntry | FoliateSeriesEntry[] | null;
      collection?: FoliateSeriesEntry | FoliateSeriesEntry[] | null;
    };
    altIdentifier?: Array<string | FoliateAltIdentifier>;
  }

  export interface FoliateTocItem {
    label?: string;
    href?: string;
    subitems?: FoliateTocItem[];
  }

  export interface FoliateSection {
    id?: string | number;
    size?: number;
  }

  export interface FoliateBook {
    metadata?: FoliateMetadata;
    toc?: FoliateTocItem[] | null;
    pageList?: unknown[] | null;
    sections?: Array<FoliateSection | null> | null;
    getCover?: () => Promise<Blob | null>;
    destroy?: () => void;
  }

  export function makeBook(file: File | Blob | string): Promise<FoliateBook>;
}

declare module 'foliate-js/vendor/zip.js' {
  export interface ZipEntry {
    filename: string;
    getData<T>(writer: T): Promise<T extends ZipTextWriter ? string : Blob>;
  }

  export class BlobReader {
    constructor(blob: Blob);
  }

  export class TextWriter {}

  export class BlobWriter {
    constructor(mimeType?: string);
  }

  export class ZipReader {
    constructor(reader: BlobReader);
    getEntries(): Promise<ZipEntry[]>;
    close?: () => Promise<void>;
  }

  export function configure(options: { useWebWorkers?: boolean }): void;
}
