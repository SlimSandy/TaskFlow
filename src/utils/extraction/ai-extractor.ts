import type { ExtractedTask } from '@/types/extraction';
import { generateId } from '@/utils/ids';

const EXTRACTION_PROMPT = `You are a task extraction assistant. Analyze the following document and extract all action items, tasks, deliverables, to-dos, and follow-ups.

For each task, provide:
- "title": A concise, actionable title (imperative mood, e.g., "Review budget proposal")
- "description": Additional context from the document (1-2 sentences, optional)
- "dueDate": ISO date string if a deadline is mentioned (e.g., "2026-03-15"), or null
- "suggestedTags": Array of 1-3 short category tags (e.g., ["finance", "review"])

Return ONLY a JSON array of task objects. No markdown, no explanation, just the JSON array.
If no tasks are found, return an empty array: []

Example output:
[
  {
    "title": "Review Q1 budget proposal",
    "description": "Go through the budget numbers and provide feedback to the finance team",
    "dueDate": "2026-03-15",
    "suggestedTags": ["finance", "review"]
  }
]

DOCUMENT:
`;

interface ClaudeMessage {
  content: Array<{ type: string; text?: string }>;
}

/**
 * Extract tasks using the Anthropic API (Claude).
 * Calls through the Vite dev proxy at /api/anthropic to avoid CORS.
 */
export async function extractTasksWithAI(
  text: string,
  apiKey: string,
): Promise<ExtractedTask[]> {
  // Truncate very long documents to avoid token limits
  const maxChars = 80_000;
  const truncated = text.length > maxChars ? text.slice(0, maxChars) + '\n\n[...document truncated]' : text;

  const response = await fetch('/api/anthropic/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: EXTRACTION_PROMPT + truncated,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    if (response.status === 401) {
      throw new Error('Invalid API key. Please check your Anthropic API key in Settings.');
    }
    throw new Error(`Anthropic API error (${response.status}): ${errorBody}`);
  }

  const data = (await response.json()) as ClaudeMessage;
  const textBlock = data.content?.find((c) => c.type === 'text');
  if (!textBlock?.text) {
    throw new Error('No response from Claude');
  }

  // Parse JSON from response — handle potential markdown code blocks
  let jsonStr = textBlock.text.trim();
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }

  const parsed = JSON.parse(jsonStr) as Array<{
    title?: string;
    description?: string;
    dueDate?: string | null;
    suggestedTags?: string[];
  }>;

  if (!Array.isArray(parsed)) {
    throw new Error('AI response was not a valid task array');
  }

  return parsed
    .filter((t) => t.title && typeof t.title === 'string')
    .map((t) => ({
      id: generateId(),
      title: t.title!,
      description: t.description ?? undefined,
      dueDate: t.dueDate ?? null,
      suggestedTags: Array.isArray(t.suggestedTags) ? t.suggestedTags : [],
      confidence: 0.9,
    }));
}

/**
 * Test if an API key is valid by making a minimal request.
 */
export async function testApiKey(apiKey: string): Promise<boolean> {
  try {
    const response = await fetch('/api/anthropic/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Say "ok"' }],
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}
