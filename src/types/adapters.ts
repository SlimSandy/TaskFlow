import type { CreateTaskInput, TaskSource } from './task';

export interface RawTaskData {
  sourceType: TaskSource;
  sourceId: string;
  payload: Record<string, unknown>;
  receivedAt: string;
}

export interface AdapterConfig {
  enabled: boolean;
  [key: string]: unknown;
}

export interface AdapterResult<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface ITaskSourceAdapter {
  readonly name: string;
  readonly sourceType: TaskSource;
  initialize(config: AdapterConfig): Promise<AdapterResult<void>>;
  healthCheck(): Promise<AdapterResult<{ connected: boolean }>>;
  fetchNewTasks(): Promise<AdapterResult<RawTaskData[]>>;
  transformToTask(raw: RawTaskData): CreateTaskInput;
  disconnect(): Promise<void>;
}

export interface IAdapterRegistry {
  register(adapter: ITaskSourceAdapter): void;
  unregister(sourceType: TaskSource): void;
  getAdapter(sourceType: TaskSource): ITaskSourceAdapter | undefined;
  getAllAdapters(): ITaskSourceAdapter[];
  pollAll(): Promise<AdapterResult<CreateTaskInput[]>>;
}

export interface EmailAdapterConfig extends AdapterConfig {
  imapHost?: string;
  imapPort?: number;
  username?: string;
  filterLabel?: string;
}

export interface SlackAdapterConfig extends AdapterConfig {
  workspaceId?: string;
  channelIds?: string[];
  triggerEmoji?: string;
}

export interface DocumentAdapterConfig extends AdapterConfig {
  watchPaths?: string[];
  supportedFormats?: string[];
  extractionPattern?: string;
}
