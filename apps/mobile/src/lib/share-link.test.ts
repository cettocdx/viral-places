import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/config', () => ({ appConfig: { apiBaseUrl: null } }));
import { creatorShareMessage, placeShareMessage, webBase } from './share-link';

const place = { id: 'p1', name: 'CZN Burak', neighborhood: 'Levent Mahallesi', location: { lat: 41.07, lng: 29.01 } };

describe('share links', () => {
  it('derives the web address from the API address', () => {
    expect(webBase('https://example.test/api/v1')).toBe('https://example.test');
    expect(webBase('https://example.test/api/v1/')).toBe('https://example.test');
    expect(webBase(null)).toBeNull();
  });
  it('shares the place page with a short neighbourhood', () => {
    expect(placeShareMessage(place, 'https://example.test')).toBe('CZN Burak · Levent\nhttps://example.test/p/p1');
    expect(placeShareMessage({ ...place, neighborhood: null }, 'https://example.test')).toBe('CZN Burak\nhttps://example.test/p/p1');
  });
  it('falls back to directions when there is no API (demo mode)', () => {
    expect(placeShareMessage(place, null)).toBe('CZN Burak · Levent\nhttps://www.google.com/maps/dir/?api=1&destination=41.07,29.01');
    expect(creatorShareMessage({ id: 'c1', displayName: 'Abartı' }, null)).toBe('Abartı · Elsewhere');
  });
  it('shares the creator page', () => {
    expect(creatorShareMessage({ id: 'c1', displayName: 'Abartı' }, 'https://example.test')).toBe('Abartı · Elsewhere\nhttps://example.test/c/c1');
  });
});
