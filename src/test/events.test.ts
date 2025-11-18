import { describe, it, expect, beforeEach } from 'vitest';
import { eventBus, events } from '../lib/events';

describe('Event System', () => {
  beforeEach(() => {
    eventBus.clear();
  });

  it('should emit and handle events', async () => {
    let eventReceived = false;

    eventBus.on('meme.created', () => {
      eventReceived = true;
    });

    await events.memeCreated({ id: 'test-meme' });

    expect(eventReceived).toBe(true);
  });

  it('should handle multiple handlers', async () => {
    const calls: number[] = [];

    eventBus.on('meme.created', () => calls.push(1));
    eventBus.on('meme.created', () => calls.push(2));

    await events.memeCreated({ id: 'test-meme' });

    expect(calls).toEqual([1, 2]);
  });

  it('should remove handlers', async () => {
    let count = 0;
    const handler = () => count++;

    eventBus.on('meme.created', handler);
    await events.memeCreated({});
    expect(count).toBe(1);

    eventBus.off('meme.created', handler);
    await events.memeCreated({});
    expect(count).toBe(1); // Should not increment
  });

  it('should handle async handlers', async () => {
    let resolved = false;

    eventBus.on('meme.created', async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      resolved = true;
    });

    await events.memeCreated({});
    expect(resolved).toBe(true);
  });
});
