export const UTF8_BOM = '\uFEFF';
const FORMULA_PREFIX_CHARS = new Set(['=', '+', '-', '@', '\t', '\r']);

export function sanitizeCsvFormula(value: string): string {
  if (value.length === 0) return value;
  const firstChar = value.charAt(0);
  const trimmedFirstChar = value.trimStart().charAt(0);
  if (FORMULA_PREFIX_CHARS.has(firstChar) || FORMULA_PREFIX_CHARS.has(trimmedFirstChar)) {
    return `'${value}`;
  }
  return value;
}

export function stripCsvFormulaGuard(value: string): string {
  if (value.length >= 2 && value.startsWith("'")) {
    const nextChar = value.charAt(1);
    const nextTrimmedChar = value.slice(1).trimStart().charAt(0);
    if (FORMULA_PREFIX_CHARS.has(nextChar) || FORMULA_PREFIX_CHARS.has(nextTrimmedChar)) {
      return value.slice(1);
    }
  }
  return value;
}

export function serializeCsvCell(rawValue: string): string {
  const sanitized = sanitizeCsvFormula(rawValue);
  if (
    sanitized.includes(',') ||
    sanitized.includes('"') ||
    sanitized.includes('\n') ||
    sanitized.includes('\r')
  ) {
    return `"${sanitized.replace(/"/g, '""')}"`;
  }
  return sanitized;
}

export function parseRfc4180Rows(input: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    const nextChar = input[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          currentField += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      currentRow.push(stripCsvFormulaGuard(currentField));
      currentField = '';
    } else if (char === '\r' && nextChar === '\n') {
      currentRow.push(stripCsvFormulaGuard(currentField));
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i++;
    } else if (char === '\n' || char === '\r') {
      currentRow.push(stripCsvFormulaGuard(currentField));
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(stripCsvFormulaGuard(currentField));
    rows.push(currentRow);
  }

  return rows;
}
