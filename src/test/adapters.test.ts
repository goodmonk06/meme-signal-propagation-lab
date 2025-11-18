import { describe, it, expect } from 'vitest';
import {
  InMemoryExportAdapter,
  CloudStorageExportAdapter,
} from '../lib/adapters/export.adapter';
import {
  NoOpNotificationAdapter,
  WebhookNotificationAdapter,
} from '../lib/adapters/notification.adapter';

describe('Export Adapters', () => {
  it('should export to JSON', async () => {
    const adapter = new InMemoryExportAdapter();
    const data = [
      { id: 1, name: 'Test' },
      { id: 2, name: 'Another' },
    ];

    const result = await adapter.export(data, { format: 'json' });

    expect(result.rowCount).toBe(2);
    expect(result.data).toContain('Test');
    expect(result.data).toContain('Another');
  });

  it('should export to CSV', async () => {
    const adapter = new InMemoryExportAdapter();
    const data = [
      { id: 1, name: 'Test' },
      { id: 2, name: 'Another' },
    ];

    const result = await adapter.export(data, { format: 'csv' });

    expect(result.rowCount).toBe(2);
    expect(result.data).toContain('id,name');
    expect(result.data).toContain('Test');
  });

  it('should simulate cloud storage export', async () => {
    const adapter = new CloudStorageExportAdapter('test-bucket', 'https://storage.example.com');
    const data = [{ id: 1, name: 'Test' }];

    const result = await adapter.export(data, {
      format: 'json',
      filename: 'test-export.json',
    });

    expect(result.url).toContain('test-bucket');
    expect(result.url).toContain('test-export.json');
    expect(result.rowCount).toBe(1);
  });
});

describe('Notification Adapters', () => {
  it('should handle no-op notifications', async () => {
    const adapter = new NoOpNotificationAdapter();

    // Should not throw
    await adapter.send({
      title: 'Test',
      message: 'Test message',
    });

    await adapter.sendBatch([
      { title: 'Test 1', message: 'Message 1' },
      { title: 'Test 2', message: 'Message 2' },
    ]);
  });

  it('should handle webhook notifications', async () => {
    const adapter = new WebhookNotificationAdapter('https://example.com/webhook');

    // Mock fetch globally
    global.fetch = async () => ({
      ok: true,
      statusText: 'OK',
    }) as any;

    await adapter.send({
      title: 'Test',
      message: 'Test message',
    });
  });
});
