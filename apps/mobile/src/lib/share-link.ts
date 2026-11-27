import { appConfig } from '@/lib/config';
import { directionsUrl } from '@/lib/directions';

/**
 * Paylaşım metni (27.11.2026). Önceden yalnız yol tarifi gidiyordu; alıcı Elsewhere'i hiç görmüyordu. Artık mekanın
 * web sayfası (/p/:id) gider: uygulaması olmayan da videoyu ve özeti görür. API adresi yoksa (DEMO) eski davranış.
 */
export function webBase(apiBaseUrl: string | null = appConfig.apiBaseUrl): string | null {
  if (!apiBaseUrl) return null;
  return apiBaseUrl.replace(/\/+$/, '').replace(/\/api\/v\d+$/, '');
}

export function placeShareMessage(p: { id: string; name: string; neighborhood?: string | null; location: { lat: number; lng: number } }, base: string | null = webBase()): string {
  const nb = (p.neighborhood ?? '').replace(/\s+Mahallesi$/i, '').trim();
  const title = nb ? `${p.name} · ${nb}` : p.name;
  return `${title}\n${base ? `${base}/p/${p.id}` : directionsUrl(p.location.lat, p.location.lng)}`;
}

export function creatorShareMessage(c: { id: string; displayName: string }, base: string | null = webBase()): string {
  return base ? `${c.displayName} · Elsewhere\n${base}/c/${c.id}` : `${c.displayName} · Elsewhere`;
}
