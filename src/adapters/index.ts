import type {
  IAdapterRegistry,
  ITaskSourceAdapter,
  AdapterResult,
  CreateTaskInput,
  TaskSource,
} from '@/types';

export class AdapterRegistry implements IAdapterRegistry {
  private adapters = new Map<TaskSource, ITaskSourceAdapter>();

  register(adapter: ITaskSourceAdapter): void {
    this.adapters.set(adapter.sourceType, adapter);
  }

  unregister(sourceType: TaskSource): void {
    this.adapters.delete(sourceType);
  }

  getAdapter(sourceType: TaskSource): ITaskSourceAdapter | undefined {
    return this.adapters.get(sourceType);
  }

  getAllAdapters(): ITaskSourceAdapter[] {
    return Array.from(this.adapters.values());
  }

  async pollAll(): Promise<AdapterResult<CreateTaskInput[]>> {
    const results: CreateTaskInput[] = [];
    for (const adapter of this.adapters.values()) {
      const health = await adapter.healthCheck();
      if (!health.success || !health.data?.connected) continue;
      const fetched = await adapter.fetchNewTasks();
      if (fetched.success && fetched.data) {
        for (const raw of fetched.data) {
          results.push(adapter.transformToTask(raw));
        }
      }
    }
    return { success: true, data: results };
  }
}

export { EmailTaskAdapter } from './email';
export { SlackTaskAdapter } from './slack';
export { DocumentTaskAdapter } from './document';
export { BaseTaskSourceAdapter } from './base';
