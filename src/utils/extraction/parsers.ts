import type { DocumentInput } from '@/types/extraction';

/**
 * Read a text or markdown file as plain text.
 */
export function parseTextFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read text file'));
    reader.readAsText(file);
  });
}

/**
 * Parse a .docx file to plain text using mammoth.
 */
export async function parseDocxFile(file: File): Promise<string> {
  const mammoth = await import('mammoth');
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

/**
 * Parse a .pdf file to plain text using pdfjs-dist.
 */
export async function parsePdfFile(file: File): Promise<string> {
  const pdfjsLib = await import('pdfjs-dist');

  // Set the worker source to the bundled worker
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const pages: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item: unknown) => (item as { str?: string }).str ?? '')
      .join(' ');
    pages.push(pageText);
  }

  return pages.join('\n\n');
}

/**
 * Get file extension from filename.
 */
function getExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() ?? '';
}

/**
 * Dispatch to the correct parser based on file type.
 */
async function parseFile(file: File): Promise<string> {
  const ext = getExtension(file.name);
  switch (ext) {
    case 'txt':
    case 'md':
    case 'markdown':
      return parseTextFile(file);
    case 'docx':
      return parseDocxFile(file);
    case 'pdf':
      return parsePdfFile(file);
    default:
      // Try as plain text
      return parseTextFile(file);
  }
}

/**
 * Parse a DocumentInput to plain text regardless of input type.
 */
export async function parseDocumentInput(
  input: DocumentInput,
): Promise<string> {
  switch (input.type) {
    case 'paste':
      return input.content as string;
    case 'file':
      return parseFile(input.content as File);
    case 'url':
      // URL content is fetched separately via fetchGoogleDocText
      // and passed as a paste-type input after fetching
      return input.content as string;
    default:
      throw new Error(`Unknown input type: ${input.type}`);
  }
}

/**
 * Get supported file extensions for the file picker.
 */
export const SUPPORTED_EXTENSIONS = ['.txt', '.md', '.markdown', '.docx', '.pdf'];
export const SUPPORTED_MIME_TYPES =
  'text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf';
