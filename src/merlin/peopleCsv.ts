import type { PeopleListRow } from "./types";

export type Row = PeopleListRow;

export const PEOPLE_CSV_HEADER = [
  "name",
  "occupation",
  "first_met",
  "last_met",
  "good_1",
  "good_2",
  "bad_1",
  "bad_2",
  "something_else",
] as const;

const EXAMPLE_ROW_PREFIX = "example person";

interface FieldRule {
  key: keyof PeopleListRow;
  required: boolean;
  maxLength: number;
}

const FIELD_RULES: readonly FieldRule[] = [
  { key: "name", required: true, maxLength: 120 },
  { key: "occupation", required: true, maxLength: 120 },
  { key: "first_met", required: true, maxLength: 60 },
  { key: "last_met", required: true, maxLength: 60 },
  { key: "good_1", required: true, maxLength: 200 },
  { key: "good_2", required: true, maxLength: 200 },
  { key: "bad_1", required: true, maxLength: 200 },
  { key: "bad_2", required: true, maxLength: 200 },
  { key: "something_else", required: false, maxLength: 1000 },
];

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildTemplateCsv(): string {
  const rows: string[][] = [
    [...PEOPLE_CSV_HEADER],
    [
      "Example Person One",
      "Software engineer",
      "2019-08",
      "2025-11",
      "Calm under pressure",
      "Explains complex ideas clearly",
      "Overcommits to deadlines",
      "Slow to ask for help",
      "Former lab partner. No contact or ID numbers.",
    ],
    [
      "Example Person Two",
      "High school teacher",
      "Summer 2016, hometown",
      "Last month",
      "Patient listener",
      "Generous with time",
      "Can be stubborn",
      "Avoids difficult conversations",
      "Family friend outside Merlin.",
    ],
    [
      "Example Person (Note: delete these example rows)",
      "Delete these 3 example rows before or after adding yours",
      "e.g. 2019-08",
      "e.g. 2026-01",
      "Required",
      "Required",
      "Required",
      "Required",
      "Optional. Add at least 10 real people outside Merlin (do not list the First Friend or any Archmage).",
    ],
  ];

  return rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n") + "\r\n";
}

interface RawRecord {
  rowNum: number;
  cells: string[];
}

function parseRfc4180Records(rawText: string): {
  records: RawRecord[];
  syntaxErrors: Map<number, string[]>;
} {
  const text = rawText.charCodeAt(0) === 0xfeff ? rawText.slice(1) : rawText;
  const records: RawRecord[] = [];
  const syntaxErrors = new Map<number, string[]>();

  let cells: string[] = [];
  let field = "";
  let inQuotes = false;
  let atFieldStart = true;
  let afterClosingQuote = false;
  let logicalRowNum = 1;

  function addSyntaxError(rowNum: number, message: string) {
    const existing = syntaxErrors.get(rowNum);
    if (existing) {
      if (!existing.includes(message)) existing.push(message);
    } else {
      syntaxErrors.set(rowNum, [message]);
    }
  }

  function finishRecord() {
    cells.push(field);
    const isBlank = cells.every((cell) => cell.trim() === "");
    if (!isBlank) {
      records.push({ rowNum: logicalRowNum, cells });
      logicalRowNum += 1;
    }
    cells = [];
    field = "";
    atFieldStart = true;
    afterClosingQuote = false;
  }

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
          afterClosingQuote = true;
        }
      } else if (ch === "\r") {
        field += "\n";
        if (text[i + 1] === "\n") {
          i += 1;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (atFieldStart) {
      if (ch === '"') {
        inQuotes = true;
        atFieldStart = false;
      } else if (ch === ",") {
        cells.push(field);
        field = "";
      } else if (ch === "\r" || ch === "\n") {
        if (ch === "\r" && text[i + 1] === "\n") {
          i += 1;
        }
        finishRecord();
      } else {
        field += ch;
        atFieldStart = false;
      }
      continue;
    }

    if (afterClosingQuote) {
      if (ch === ",") {
        cells.push(field);
        field = "";
        atFieldStart = true;
        afterClosingQuote = false;
      } else if (ch === "\r" || ch === "\n") {
        if (ch === "\r" && text[i + 1] === "\n") {
          i += 1;
        }
        finishRecord();
      } else if (ch === " " || ch === "\t") {
        // Ignore trailing whitespace between closing quote and delimiter.
      } else {
        addSyntaxError(logicalRowNum, `Row ${logicalRowNum}: unexpected character after closing quote`);
        field += ch;
      }
      continue;
    }

    if (ch === ",") {
      cells.push(field);
      field = "";
      atFieldStart = true;
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") {
        i += 1;
      }
      finishRecord();
    } else if (ch === '"') {
      addSyntaxError(logicalRowNum, `Row ${logicalRowNum}: unexpected quote in unquoted field`);
      field += ch;
    } else {
      field += ch;
    }
  }

  if (inQuotes) {
    addSyntaxError(logicalRowNum, `Row ${logicalRowNum}: unclosed quote`);
  }

  if (!atFieldStart || cells.length > 0 || field.length > 0) {
    finishRecord();
  }

  return { records, syntaxErrors };
}

export function parsePeopleCsv(text: string): {
  rows: PeopleListRow[];
  errors: string[];
} {
  const { records, syntaxErrors } = parseRfc4180Records(text);
  const errors: string[] = [];

  if (records.length === 0) {
    for (const rowErrs of syntaxErrors.values()) {
      errors.push(...rowErrs);
    }
    if (errors.length === 0) {
      errors.push("CSV file is empty.");
    }
    return { rows: [], errors };
  }

  const headerRecord = records[0];
  const headerSyntax = syntaxErrors.get(headerRecord.rowNum);
  if (headerSyntax) {
    errors.push(...headerSyntax);
  }

  const headerCells = headerRecord.cells.map((c) => c.trim());
  const headerMatches =
    headerCells.length === PEOPLE_CSV_HEADER.length &&
    PEOPLE_CSV_HEADER.every((col, idx) => headerCells[idx].toLowerCase() === col);

  if (!headerMatches) {
    errors.push(`Header row must match exactly: ${PEOPLE_CSV_HEADER.join(",")}`);
    return { rows: [], errors };
  }

  const rows: PeopleListRow[] = [];
  const seenNames = new Map<string, number>();

  for (const record of records.slice(1)) {
    const trimmed = record.cells.map((c) => c.trim());
    if ((trimmed[0] ?? "").toLowerCase().startsWith(EXAMPLE_ROW_PREFIX)) {
      continue;
    }

    const rowErrors: string[] = [...(syntaxErrors.get(record.rowNum) ?? [])];

    if (trimmed.length !== PEOPLE_CSV_HEADER.length) {
      rowErrors.push(
        `Row ${record.rowNum}: expected ${PEOPLE_CSV_HEADER.length} columns, found ${trimmed.length}`,
      );
      errors.push(...rowErrors);
      continue;
    }

    const row: PeopleListRow = {
      name: trimmed[0],
      occupation: trimmed[1],
      first_met: trimmed[2],
      last_met: trimmed[3],
      good_1: trimmed[4],
      good_2: trimmed[5],
      bad_1: trimmed[6],
      bad_2: trimmed[7],
      something_else: trimmed[8],
    };

    for (const rule of FIELD_RULES) {
      const val = row[rule.key];
      if (rule.required && val.length === 0) {
        rowErrors.push(`Row ${record.rowNum}: ${rule.key} is empty`);
      } else if (val.length > rule.maxLength) {
        rowErrors.push(
          `Row ${record.rowNum}: ${rule.key} exceeds ${rule.maxLength} characters (${val.length})`,
        );
      }
    }

    if (row.name.length > 0) {
      const nameKey = row.name.toLowerCase();
      const firstRow = seenNames.get(nameKey);
      if (firstRow !== undefined) {
        rowErrors.push(
          `Row ${record.rowNum}: duplicate name "${row.name}" (already listed on row ${firstRow})`,
        );
      } else {
        seenNames.set(nameKey, record.rowNum);
      }
    }

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
    } else {
      rows.push(row);
    }
  }

  return { rows, errors };
}
