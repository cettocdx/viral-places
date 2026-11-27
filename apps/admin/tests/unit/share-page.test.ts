import { describe, expect, it } from 'vitest';
import { appLink, compactCount, heroMedia, isUuid, placeDescription, shortNeighborhood, thumbUrl } from '@/lib/share-page';

const src = (media: Record<string, unknown>) => ({ creator: { handle: 'abartitesti' }, media: { mode: 'licensed_native', thumbnailUrl: null, embedUrl: null, videoUrl: null, sourceUrl: null, ...media } }) as never;

describe('heroMedia', () => {
  it('plays the stored file when there is one, like the app (ADR-023)', () => {
    expect(heroMedia(src({ videoUrl: 'https://x/v.mp4', thumbnailUrl: 'https://x/t.jpg' }))).toEqual({ kind: 'video', videoUrl: 'https://x/v.mp4', posterUrl: 'https://x/t.jpg' });
    expect(heroMedia(src({ mode: 'official_embed', videoUrl: 'https://x/v.mp4', embedUrl: 'https://www.tiktok.com/embed/v2/1' })).kind).toBe('video');
  });
  it('shows only the cover when there is neither a file nor a player', () => {
    expect(heroMedia(src({ mode: 'link_only', thumbnailUrl: 'https://x/t.jpg' }))).toEqual({ kind: 'image', posterUrl: 'https://x/t.jpg' });
  });
  it('resizes stored covers and passes other hosts through', () => {
    expect(thumbUrl('https://a.supabase.co/storage/v1/object/public/media/t.jpg', 400)).toBe('https://a.supabase.co/storage/v1/render/image/public/media/t.jpg?width=400&resize=contain&quality=70');
    expect(thumbUrl('https://cdn.example/t.jpg', 400)).toBe('https://cdn.example/t.jpg');
    expect(thumbUrl(null, 400)).toBeNull();
  });
  it('uses the platform player for official_embed', () => {
    expect(heroMedia(src({ mode: 'official_embed', embedUrl: 'https://www.tiktok.com/embed/v2/1' }))).toEqual({ kind: 'embed', embedUrl: 'https://www.tiktok.com/embed/v2/1' });
  });
  it('shows nothing when unavailable, missing or empty', () => {
    expect(heroMedia(src({ mode: 'unavailable', videoUrl: 'https://x/v.mp4' }))).toEqual({ kind: 'none' });
    expect(heroMedia(undefined)).toEqual({ kind: 'none' });
    expect(heroMedia(src({ mode: 'link_only' }))).toEqual({ kind: 'none' });
  });
});

describe('placeDescription', () => {
  const base = { category: 'food', neighborhood: 'Levent Mahallesi', city: { name: 'İstanbul' }, sources: [src({})], summary: { items: [] } };
  it('prefers the first summary item', () => {
    expect(placeDescription({ ...base, summary: { items: [{ text: 'Lahmacun beğenildi.' }] } } as never)).toBe('Lahmacun beğenildi.');
  });
  it('falls back to the recommending creator, then to the subtitle', () => {
    expect(placeDescription(base as never)).toBe('@abartitesti önerdi · Yemek · Levent · İstanbul');
    expect(placeDescription({ ...base, sources: [] } as never)).toBe('Yemek · Levent · İstanbul');
  });
});

describe('small helpers', () => {
  it('validates ids before they reach the database', () => {
    expect(isUuid('b13ba7d2-35e3-4429-8f7f-a107b88d6786')).toBe(true);
    expect(isUuid("1' or '1'='1")).toBe(false);
  });
  it('builds app links and trims the neighbourhood suffix', () => {
    expect(appLink('places', 'abc')).toBe('viralplaces://places/abc');
    expect(shortNeighborhood('Levent Mahallesi')).toBe('Levent');
    expect(shortNeighborhood(null)).toBeNull();
  });
  it('formats counts and rejects non-numbers', () => {
    expect(compactCount('3100000')).toBe('3,1 Mn');
    expect(compactCount('2000000')).toBe('2 Mn');
    expect(compactCount('38400')).toBe('38 B');
    expect(compactCount('412')).toBe('412');
    expect(compactCount(null)).toBeNull();
    expect(compactCount('abc')).toBeNull();
  });
});
