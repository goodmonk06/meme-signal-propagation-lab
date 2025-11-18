// Notification adapter interface for extensibility

export interface NotificationPayload {
  title: string;
  message: string;
  data?: Record<string, unknown>;
  recipients?: string[];
}

export interface INotificationAdapter {
  send(payload: NotificationPayload): Promise<void>;
  sendBatch(payloads: NotificationPayload[]): Promise<void>;
}

// No-op implementation (default)
export class NoOpNotificationAdapter implements INotificationAdapter {
  async send(payload: NotificationPayload): Promise<void> {
    console.log('[NoOpNotification] Would send:', payload.title);
  }

  async sendBatch(payloads: NotificationPayload[]): Promise<void> {
    console.log(`[NoOpNotification] Would send ${payloads.length} notifications`);
  }
}

// Webhook implementation
export class WebhookNotificationAdapter implements INotificationAdapter {
  constructor(private webhookUrl: string) {}

  async send(payload: NotificationPayload): Promise<void> {
    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Webhook failed: ${response.statusText}`);
      }
    } catch (error) {
      console.error('[WebhookNotification] Error:', error);
      throw error;
    }
  }

  async sendBatch(payloads: NotificationPayload[]): Promise<void> {
    await Promise.allSettled(payloads.map((p) => this.send(p)));
  }
}

// Singleton instance
let notificationAdapter: INotificationAdapter = new NoOpNotificationAdapter();

export const setNotificationAdapter = (adapter: INotificationAdapter) => {
  notificationAdapter = adapter;
};

export const getNotificationAdapter = (): INotificationAdapter => {
  return notificationAdapter;
};
