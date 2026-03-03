export interface ExtractedTask {
  id: string;
  title: string;
  description?: string;
  dueDate?: string | null;
  suggestedTags: string[];
  confidence?: number; // 0-1, only set by AI extraction
}

export type ExtractionMethod = 'pattern' | 'ai';

export interface ExtractionResult {
  tasks: ExtractedTask[];
  documentName: string;
  method: ExtractionMethod;
  rawTextLength: number;
}

export type DocumentInputType = 'url' | 'file' | 'paste';

export interface DocumentInput {
  type: DocumentInputType;
  content: string | File;
  name: string;
}
