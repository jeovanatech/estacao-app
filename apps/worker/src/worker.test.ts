import { describe, expect, it } from 'vitest';
import { isStale, nextRetryDelay } from './retry';

describe('falhas de sincronização', () => {
  it('tenta de novo em 5, 15 e 60 minutos e depois desiste', () => {
    expect([1, 2, 3, 4].map(nextRetryDelay)).toEqual([5, 15, 60, null]);
  });
  it('marca dados como desatualizados após o prazo', () => {
    const now = new Date('2026-12-08T12:00:00Z');
    expect(isStale(new Date('2026-12-08T11:50:00Z'), now, 30)).toBe(false);
    expect(isStale(new Date('2026-12-08T11:00:00Z'), now, 30)).toBe(true);
    expect(isStale(null, now, 30)).toBe(true);
  });
});
