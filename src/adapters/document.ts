import { TaskSource, type AdapterResult, type RawTaskData, type CreateTaskInput } from '@/types';
import { BaseTaskSourceAdapter } from './base';

export class DocumentTaskAdapter extends BaseTaskSourceAdapter {
  readonly name = 'document';
  readonly sourceType = TaskSource.Document;

  async fetchNewTasks(): Promise<AdapterResult<RawTaskData[]>> {
    // Stub: will parse documents for tasks in the future
    return { success: true, data: [] };
  }

  transformToTask(raw: RawTaskData): CreateTaskInput {
    const payload = raw.payload as { text?: string; documentName?: string };
    return {
      title: (payload.text as string) ?? 'Document task',
      description: payload.documentName ? `From: ${payload.documentName}` : '',
      source: TaskSource.Document,
      sourceMetadata: {
        sourceId: raw.sourceId,
        sourceType: TaskSource.Document,
        importedAt: raw.receivedAt,
        rawData: raw.payload,
      },
    };
  }
}
