// Adapter for pulling data from external sources (Discord, Slack, etc.)

export interface ExternalMessage {
  id: string;
  userId: string;
  username?: string;
  text: string;
  timestamp: Date;
  channelId: string;
  channelName?: string;
  metadata?: Record<string, unknown>;
}

export interface IExternalSourceAdapter {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  fetchMessages(channelId: string, since?: Date): Promise<ExternalMessage[]>;
  subscribeToChannel(channelId: string, callback: (message: ExternalMessage) => void): void;
}

// No-op implementation
export class NoOpExternalSourceAdapter implements IExternalSourceAdapter {
  async connect(): Promise<void> {
    console.log('[NoOpExternalSource] Connected');
  }

  async disconnect(): Promise<void> {
    console.log('[NoOpExternalSource] Disconnected');
  }

  async fetchMessages(_channelId: string, _since?: Date): Promise<ExternalMessage[]> {
    console.log('[NoOpExternalSource] Would fetch messages');
    return [];
  }

  subscribeToChannel(_channelId: string, _callback: (message: ExternalMessage) => void): void {
    console.log('[NoOpExternalSource] Would subscribe to channel');
  }
}

// Discord adapter (stub)
export class DiscordSourceAdapter implements IExternalSourceAdapter {
  constructor(private token: string) {}

  async connect(): Promise<void> {
    console.log('[DiscordSource] Connecting...');
    // Would initialize Discord client
  }

  async disconnect(): Promise<void> {
    console.log('[DiscordSource] Disconnecting...');
  }

  async fetchMessages(channelId: string, since?: Date): Promise<ExternalMessage[]> {
    console.log(`[DiscordSource] Fetching from channel ${channelId} since ${since}`);
    // Would fetch from Discord API
    return [];
  }

  subscribeToChannel(channelId: string, callback: (message: ExternalMessage) => void): void {
    console.log(`[DiscordSource] Subscribing to ${channelId}`);
    // Would set up Discord event listener
  }
}

// Slack adapter (stub)
export class SlackSourceAdapter implements IExternalSourceAdapter {
  constructor(private token: string) {}

  async connect(): Promise<void> {
    console.log('[SlackSource] Connecting...');
  }

  async disconnect(): Promise<void> {
    console.log('[SlackSource] Disconnecting...');
  }

  async fetchMessages(channelId: string, since?: Date): Promise<ExternalMessage[]> {
    console.log(`[SlackSource] Fetching from channel ${channelId} since ${since}`);
    return [];
  }

  subscribeToChannel(channelId: string, callback: (message: ExternalMessage) => void): void {
    console.log(`[SlackSource] Subscribing to ${channelId}`);
  }
}

// Registry
const sourceAdapters: Map<string, IExternalSourceAdapter> = new Map();

export const registerSourceAdapter = (name: string, adapter: IExternalSourceAdapter) => {
  sourceAdapters.set(name, adapter);
};

export const getSourceAdapter = (name: string): IExternalSourceAdapter | undefined => {
  return sourceAdapters.get(name);
};

export const listSourceAdapters = (): string[] => {
  return Array.from(sourceAdapters.keys());
};
