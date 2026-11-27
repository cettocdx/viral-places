import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { anonClient } from '@/lib/supabase';
import { loadPlaceDetail } from '@/lib/place-detail';
import { CLAIM_TR, appLink, compactCount, directionsUrl, heroMedia, isUuid, leadSource, placeDescription, placeSubtitle, thumbUrl } from '@/lib/share-page';
import { C, ShareShell, pill } from '@/components/share-shell';

// Supabase (Frankfurt) yanında çalış.
export const preferredRegion = 'fra1';

type Props = { params: Promise<{ id: string }> };

/** Paylaşılan mekan sayfası: uygulaması olmayan da videoyu, özeti ve konumu görür. Gizli/kaldırılmış mekan 404. */
const load = cache(async (id: string) => (isUuid(id) ? loadPlaceDetail(anonClient(), id, 'share-page') : null));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const place = await load((await params).id);
  if (!place) return { title: 'Elsewhere', robots: { index: false } };
  const title = `${place.name} · Elsewhere`;
  const description = placeDescription(place);
  const image = leadSource(place)?.media.thumbnailUrl ?? null;
  return {
    title,
    description,
    openGraph: { title, description, type: 'website', siteName: 'Elsewhere', locale: 'tr_TR', ...(image ? { images: [{ url: image }] } : {}) },
    twitter: { card: image ? 'summary_large_image' : 'summary', title, description, ...(image ? { images: [image] } : {}) },
  };
}

export default async function PlaceSharePage({ params }: Props) {
  const { id } = await params;
  const place = await load(id);
  if (!place) notFound();
  const source = leadSource(place);
  const hero = heroMedia(source);
  const views = compactCount(source?.views);
  const frame = { width: '100%', aspectRatio: '9 / 14', objectFit: 'cover', display: 'block', background: '#000', border: 0 } as const;
  return (
    <ShareShell>
      {hero.kind === 'video' ? (
        <video src={hero.videoUrl} poster={thumbUrl(hero.posterUrl, 960) ?? undefined} controls playsInline muted preload="metadata" style={frame} />
      ) : hero.kind === 'embed' ? (
        <iframe src={hero.embedUrl} title={place.name} allow="encrypted-media; fullscreen" style={frame} />
      ) : hero.kind === 'image' ? (
        // eslint-disable-next-line @next/next/no-img-element -- kapak uzak depodan gelir; görüntü optimizasyonu kapsam dışı
        <img src={thumbUrl(hero.posterUrl, 960) ?? undefined} alt="" style={frame} />
      ) : null}

      <section style={{ padding: '20px 20px 0' }}>
        <h1 style={{ margin: 0, fontSize: 32, lineHeight: 1.1, fontWeight: 800, letterSpacing: -0.5 }}>{place.name}</h1>
        <p style={{ margin: '8px 0 0', color: C.muted, fontSize: 17 }}>{placeSubtitle(place)}</p>

        {source ? (
          <p style={{ margin: '16px 0 0', fontSize: 15, color: C.muted }}>
            Öneren:{' '}
            {source.media.sourceUrl ? (
              <a href={source.media.sourceUrl} rel="noopener noreferrer" style={{ color: C.text, fontWeight: 600 }}>@{source.creator.handle}</a>
            ) : (
              <strong style={{ color: C.text }}>@{source.creator.handle}</strong>
            )}
            {views ? ` · ${views} izlenme` : ''}
            {source.media.sourceUrl ? ' · asıl video' : ''}
          </p>
        ) : null}

        <div style={{ display: 'grid', gap: 12, marginTop: 20 }}>
          <a href={appLink('places', place.id)} style={{ ...pill, background: C.paper, color: C.ink }}>Elsewhere&apos;de aç</a>
          <a href={directionsUrl(place.location.lat, place.location.lng)} rel="noopener noreferrer" style={{ ...pill, border: `1px solid ${C.line}`, color: C.text }}>Yol tarifi al</a>
        </div>

        {place.summary.items.length ? (
          <div style={{ marginTop: 24, padding: 20, borderRadius: 20, background: C.surface, border: `1px solid ${C.line}` }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Öne çıkanlar</h2>
            {place.summary.items.map((it, i) => (
              <p key={i} style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.45 }}>
                <strong>{CLAIM_TR[it.claimType] ?? 'Not'}:</strong> {it.text}
              </p>
            ))}
            <p style={{ margin: '14px 0 0', fontSize: 13, color: C.muted }}>Creator&apos;ın videoda söylediklerinden derlendi.</p>
          </div>
        ) : null}
      </section>
      <div style={{ height: 32 }} />
    </ShareShell>
  );
}
