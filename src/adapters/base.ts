import type {
  ITaskSourceAdapter,
  AdapterConfig,
  AdapterResult,
  RawTaskData,
} from '@/types';
import type { CreateTaskInput, TaskSource } from '@/types';

export abstract class BaseTaskSourceAdapter implements ITaskSourceAdapter {
  abstract readonly name: string;
  abstract readonly sourceType: TaskSource;

  protected config: AdapterConfig | null = null;
  protected isInitialized = false;

  async initialize(config: AdapterConfig): Promise<AdapterResult<void>> {
    this.config = config;
    this.isInitialized = true;
    return { success: true };
  }

  async healthCheck(): Promise<AdapterResult<{ connected: boolean }>> {
    return { success: true, data: { connected: this.isInitialized } };
  }

  abstract fetchNewTasks(): Promise<AdapterResult<RawTaskData[]>>;
  abstract transformToTask(raw: RawTaskData): CreateTaskInput;

  async disconnect(): Promise<void> {
    this.config = null;
    this.isInitialized = false;
  }
}
