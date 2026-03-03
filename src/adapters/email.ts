import { TaskSource, type AdapterResult, type RawTaskData, type CreateTaskInput } from '@/types';
import { BaseTaskSourceAdapter } from './base';

export class EmailTaskAdapter extends BaseTaskSourceAdapter {
  readonly name = 'email';
  readonly sourceType = TaskSource.Email;

  async fetchNewTasks(): Promise<AdapterResult<RawTaskData[]>> {
    // Stub: will connect to IMAP/email API in the future
    return { success: true, data: [] };
  }

  transformToTask(raw: RawTaskData): CreateTaskInput {
    const payload = raw.payload as { subject?: string; body?: string; date?: string };
    return {
      title: (payload.subject as string) ?? 'Email task',
      description: (payload.body as string) ?? '',
      dueDate: (payload.date as string) ?? null,
      source: TaskSource.Email,
      sourceMetadata: {
        sourceId: raw.sourceId,
        sourceType: TaskSource.Email,
        importedAt: raw.receivedAt,
        rawData: raw.payload,
      },
    };
  }
}
