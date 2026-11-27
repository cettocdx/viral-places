import type { PlaceDetailDto, SourcePostDto } from '@viral-places/contracts';

/**
 * Paylaşım sayfalarının (/p/:id, /c/:id) saf yardımcıları. Sayfa yalnız herkese açık DTO'yu okur; hak kuralı
 * DTO'da uygulanmıştır (render_mode → media.*). Burada yeni bir görünürlük kararı verilmez.
 */

export const APP_SCHEME = 'viralplaces';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: string) => UUID.test(s);

export const appLink = (kind: 'places' | 'creators', id: string) => `${APP_SCHEME}://${kind}/${id}`;
export const directionsUrl = (lat: number, lng: number) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

/** "… Mahallesi" eki paylaşım metninde kısaltılır (uygulamadaki kartlarla aynı). */
export const shortNeighborhood = (n: string | null | undefined) => (n ?? '').replace(/\s+Mahallesi$/i, '').trim() || null;

export type HeroMedia =
  | { kind: 'video'; videoUrl: string; posterUrl: string | null }
  | { kind: 'embed'; embedUrl: string }
  | { kind: 'image'; posterUrl: string }
  | { kind: 'none' };

/**
 * Ürün sahibi kararı (ADR-023, 27.10.2026; web sayfası için 27.11.2026'da yinelendi): depolanmış dosya varsa oradan
 * oynatılır, yoksa platformun resmi oynatıcısı. Uygulamadaki `playStoredVideoFiles` ile aynı; geri almak için false.
 */
export const PLAY_STORED_VIDEO_FILES = true;

/**
 * Sayfanın üstündeki medya, uygulamayla aynı sırayla seçilir: depolanmış dosya → resmi oynatıcı → yalnız kapak.
 * `unavailable` kaynakta hiçbir şey gösterilmez (DTO zaten adresleri boşaltır). Sahte oynatıcı yok.
 */
export function heroMedia(source: SourcePostDto | undefined): HeroMedia {
  const m = source?.media;
  if (!m || m.mode === 'unavailable') return { kind: 'none' };
  if (m.videoUrl && (PLAY_STORED_VIDEO_FILES || m.mode === 'licensed_native')) return { kind: 'video', videoUrl: m.videoUrl, posterUrl: m.thumbnailUrl ?? null };
  if (m.mode === 'official_embed' && m.embedUrl) return { kind: 'embed', embedUrl: m.embedUrl };
  return m.thumbnailUrl ? { kind: 'image', posterUrl: m.thumbnailUrl } : { kind: 'none' };
}

/** Depodaki kapakların küçük sürümü (uygulamadaki thumbUrl ile aynı, ADR-027): özgün dosyalar ~480 KB. */
export function thumbUrl(url: string | null | undefined, width: number): string | null {
  if (!url) return null;
  const marker = '/storage/v1/object/public/';
  if (!url.includes('.supabase.co' + marker)) return url;
  return `${url.replace(marker, '/storage/v1/render/image/public/')}?width=${width}&resize=contain&quality=70`;
}

/** Gösterilebilir ilk kaynak (sıra API'deki rank sırasıdır). */
export const leadSource = (p: PlaceDetailDto) => p.sources.find((s) => s.media.mode !== 'unavailable');

const CATEGORY_TR: Record<string, string> = { food: 'Yemek', coffee: 'Kahve', nightlife: 'Gece', culture: 'Kültür', sightseeing: 'Gezi' };
export const categoryLabel = (c: string) => CATEGORY_TR[c] ?? null;

export const CLAIM_TR: Record<string, string> = { try: 'Denenebilir', visit_time: 'Ziyaret zamanı', reservation: 'Rezervasyon', atmosphere: 'Ortam', family_note: 'Aile notu', uncertainty: 'Belirsizlik' };

export const placeSubtitle = (p: PlaceDetailDto) => [categoryLabel(p.category), shortNeighborhood(p.neighborhood), p.city.name].filter(Boolean).join(' · ');

/** Önizleme kartı açıklaması: özet varsa ilk madde, yoksa öneren creator; uydurma metin yok. */
export function placeDescription(p: PlaceDetailDto): string {
  const first = p.summary.items[0]?.text;
  if (first) return first;
  const s = leadSource(p);
  return s ? `@${s.creator.handle} önerdi · ${placeSubtitle(p)}` : placeSubtitle(p);
}

/** 3100000 → "3,1 Mn", 38400 → "38 B"; sayı değilse null. */
export function compactCount(v: string | null | undefined): string | null {
  const n = Number(v);
  if (v == null || v === '' || !Number.isFinite(n) || n < 0) return null;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.', ',').replace(',0', '')} Mn`;
  if (n >= 1_000) return `${Math.round(n / 1_000)} B`;
  return String(n);
}
