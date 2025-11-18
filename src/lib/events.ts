// Domain events system for extensibility

export type DomainEventType =
  | 'meme.created'
  | 'meme.updated'
  | 'meme.archived'
  | 'occurrence.logged'
  | 'occurrence.bulk_logged'
  | 'metrics.computed'
  | 'collection.created'
  | 'collection.updated'
  | 'tag.assigned'
  | 'relationship.created'
  | 'user.activity'
  | 'export.requested'
  | 'export.completed';

export interface DomainEvent<T = any> {
  type: DomainEventType;
  timestamp: Date;
  data: T;
  metadata?: Record<string, unknown>;
}

export type EventHandler<T = any> = (event: DomainEvent<T>) => Promise<void> | void;

class EventBus {
  private handlers: Map<DomainEventType, EventHandler[]> = new Map();

  on(eventType: DomainEventType, handler: EventHandler): void {
    const existing = this.handlers.get(eventType) || [];
    this.handlers.set(eventType, [...existing, handler]);
  }

  off(eventType: DomainEventType, handler: EventHandler): void {
    const existing = this.handlers.get(eventType) || [];
    this.handlers.set(
      eventType,
      existing.filter((h) => h !== handler)
    );
  }

  async emit<T>(event: DomainEvent<T>): Promise<void> {
    const handlers = this.handlers.get(event.type) || [];

    await Promise.allSettled(
      handlers.map(async (handler) => {
        try {
          await handler(event);
        } catch (error) {
          console.error(`Error in event handler for ${event.type}:`, error);
        }
      })
    );
  }

  clear(): void {
    this.handlers.clear();
  }
}

export const eventBus = new EventBus();

// Convenience functions for emitting common events
export const events = {
  memeCreated: (data: any) =>
    eventBus.emit({ type: 'meme.created', timestamp: new Date(), data }),

  memeUpdated: (data: any) =>
    eventBus.emit({ type: 'meme.updated', timestamp: new Date(), data }),

  occurrenceLogged: (data: any) =>
    eventBus.emit({ type: 'occurrence.logged', timestamp: new Date(), data }),

  bulkOccurrencesLogged: (data: any) =>
    eventBus.emit({ type: 'occurrence.bulk_logged', timestamp: new Date(), data }),

  metricsComputed: (data: any) =>
    eventBus.emit({ type: 'metrics.computed', timestamp: new Date(), data }),

  collectionCreated: (data: any) =>
    eventBus.emit({ type: 'collection.created', timestamp: new Date(), data }),

  relationshipCreated: (data: any) =>
    eventBus.emit({ type: 'relationship.created', timestamp: new Date(), data }),

  exportRequested: (data: any) =>
    eventBus.emit({ type: 'export.requested', timestamp: new Date(), data }),

  exportCompleted: (data: any) =>
    eventBus.emit({ type: 'export.completed', timestamp: new Date(), data }),
};
