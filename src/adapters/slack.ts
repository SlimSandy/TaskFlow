import { TaskSource, type AdapterResult, type RawTaskData, type CreateTaskInput } from '@/types';
import { BaseTaskSourceAdapter } from './base';

export class SlackTaskAdapter extends BaseTaskSourceAdapter {
  readonly name = 'slack';
  readonly sourceType = TaskSource.Slack;

  async fetchNewTasks(): Promise<AdapterResult<RawTaskData[]>> {
    // Stub: will connect to Slack API in the future
    return { success: true, data: [] };
  }

  transformToTask(raw: RawTaskData): CreateTaskInput {
    const payload = raw.payload as { text?: string; channel?: string; threadUrl?: string };
    return {
      title: (payload.text as string) ?? 'Slack task',
      description: payload.threadUrl ? `From Slack: ${payload.threadUrl}` : '',
      source: TaskSource.Slack,
      sourceMetadata: {
        sourceId: raw.sourceId,
        sourceType: TaskSource.Slack,
        importedAt: raw.receivedAt,
        rawData: raw.payload,
      },
    };
  }
}
