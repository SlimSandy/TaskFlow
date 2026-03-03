/**
 * Extract the Google Doc ID from a URL.
 * Supports formats:
 *   https://docs.google.com/document/d/{ID}/edit
 *   https://docs.google.com/document/d/{ID}/
 *   https://docs.google.com/document/d/{ID}
 */
export function extractGoogleDocId(url: string): string | null {
  try {
    const match = url.match(
      /docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/,
    );
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

/**
 * Check if a URL looks like a Google Doc link.
 */
export function isGoogleDocUrl(url: string): boolean {
  return extractGoogleDocId(url) !== null;
}

/**
 * Fetch the plain text content of a Google Doc via the Vite dev proxy.
 * The proxy route `/api/gdoc` handles CORS by fetching server-side.
 *
 * Only works for docs shared as "Anyone with the link".
 */
export async function fetchGoogleDocText(url: string): Promise<string> {
  const docId = extractGoogleDocId(url);
  if (!docId) {
    throw new Error(
      'Invalid Google Doc URL. Expected format: https://docs.google.com/document/d/{ID}/edit',
    );
  }

  const response = await fetch(`/api/gdoc?id=${encodeURIComponent(docId)}`);

  if (!response.ok) {
    if (response.status === 403 || response.status === 401) {
      throw new Error(
        'This Google Doc is not publicly shared. Please set sharing to "Anyone with the link" or paste the content manually.',
      );
    }
    throw new Error(
      `Failed to fetch Google Doc (${response.status}). Try pasting the content manually instead.`,
    );
  }

  const text = await response.text();
  if (!text.trim()) {
    throw new Error('The Google Doc appears to be empty.');
  }

  return text;
}
