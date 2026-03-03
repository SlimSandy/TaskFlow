import type { ExtractedTask } from '@/types/extraction';
import { generateId } from '@/utils/ids';

/** Patterns that identify task-like lines in text */
const TASK_PATTERNS: { regex: RegExp; group: number }[] = [
  // Markdown checkboxes: - [ ] Task text  or  * [ ] Task text
  { regex: /^[\s]*[-*]\s*\[\s*\]\s+(.+)$/gm, group: 1 },
  // TODO patterns
  { regex: /^[\s]*(?:TODO|todo|Todo)\s*[:–\-]\s*(.+)$/gm, group: 1 },
  // Action item patterns
  { regex: /^[\s]*(?:Action\s*[Ii]tem|ACTION\s*ITEM)\s*[:–\-]\s*(.+)$/gm, group: 1 },
  // Deliverable patterns
  { regex: /^[\s]*(?:Deliverable|DELIVERABLE)\s*[:–\-]\s*(.+)$/gm, group: 1 },
  // TASK patterns
  { regex: /^[\s]*TASK\s*[:–\-]\s*(.+)$/gm, group: 1 },
  // @task patterns
  { regex: /^[\s]*@task\s+(.+)$/gim, group: 1 },
  // Follow-up / follow up patterns
  { regex: /^[\s]*(?:Follow[\s-]?up|FOLLOW[\s-]?UP)\s*[:–\-]\s*(.+)$/gm, group: 1 },
  // Next step patterns
  { regex: /^[\s]*(?:Next\s*step|NEXT\s*STEP)\s*[:–\-]\s*(.+)$/gm, group: 1 },
];

/** Date patterns embedded in task text: (by March 5), (due 2026-03-01), (deadline: Friday) */
const DATE_PATTERN =
  /\((?:by|due|deadline|before)[\s:]*([^)]+)\)/i;

/** ISO date pattern: 2026-03-01 */
const ISO_DATE = /\b(\d{4}-\d{2}-\d{2})\b/;

/**
 * Try to extract a due date string from task text.
 * Returns an ISO date string or null.
 */
function extractDueDate(text: string): string | null {
  // Check for ISO date first
  const isoMatch = text.match(ISO_DATE);
  if (isoMatch) {
    const d = new Date(isoMatch[1]!);
    if (!isNaN(d.getTime())) return isoMatch[1]!;
  }

  // Check for natural language date in parentheses
  const dateMatch = text.match(DATE_PATTERN);
  if (dateMatch) {
    const dateStr = dateMatch[1]!.trim();
    // Try parsing directly
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      // If no year was explicitly in the string, Date defaults to 2001.
      // Detect that and use the current (or next) year instead.
      const hasExplicitYear = /\b\d{4}\b/.test(dateStr);
      if (!hasExplicitYear) {
        const now = new Date();
        d.setFullYear(now.getFullYear());
        // If the date has already passed this year, assume next year
        if (d.getTime() < now.getTime() - 86400000) {
          d.setFullYear(now.getFullYear() + 1);
        }
      }
      return d.toISOString().split('T')[0]!;
    }
  }

  return null;
}

/**
 * Remove date annotations from task title for cleaner display.
 */
function cleanTitle(text: string): string {
  return text
    .replace(DATE_PATTERN, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Extract tasks from plain text using regex patterns.
 * This is the default extraction method that requires no API key.
 */
export function extractTasksByPattern(text: string): ExtractedTask[] {
  const found = new Map<string, ExtractedTask>();

  for (const { regex, group } of TASK_PATTERNS) {
    // Reset regex state
    regex.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const rawTitle = match[group]?.trim();
      if (!rawTitle || rawTitle.length < 3) continue;

      // Deduplicate by normalized title
      const key = rawTitle.toLowerCase();
      if (found.has(key)) continue;

      const dueDate = extractDueDate(rawTitle);
      const title = cleanTitle(rawTitle);

      found.set(key, {
        id: generateId(),
        title,
        dueDate,
        suggestedTags: [],
      });
    }
  }

  return Array.from(found.values());
}
