import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { anonClient } from '@/lib/supabase';
import { loadCreatorDetail } from '@/lib/creator-detail';
import { appLink, isUuid, shortNeighborhood, thumbUrl } from '@/lib/share-page';
import { C, ShareShell, pill } from '@/components/share-shell';

export const preferredRegion = 'fra1';

type Props = { params: Promise<{ id: string }> };

/** Paylaşılan creator sayfası: creator'ın yayındaki mekanları; her biri kendi paylaşım sayfasına gider. */
const load = cache(async (id: string) => (isUuid(id) ? loadCreatorDetail(anonClient(), id, 'share-page') : null));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const creator = await load((await params).id);
  if (!creator) return { title: 'Elsewhere', robots: { index: false } };
  const title = `@${creator.handle} · Elsewhere`;
  const description = `@${creator.handle} hesabının önerdiği ${creator.places.length} mekan.`;
  const image = creator.places.find((p) => p.media.thumbnailUrl)?.media.thumbnailUrl ?? null;
  return { title, description, openGraph: { title, description, type: 'profile', siteName: 'Elsewhere', locale: 'tr_TR', ...(image ? { images: [{ url: image }] } : {}) } };
}

export default async function CreatorSharePage({ params }: Props) {
  const { id } = await params;
  const creator = await load(id);
  if (!creator) notFound();
  return (
    <ShareShell>
      <section style={{ padding: '32px 20px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {creator.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={creator.avatarUrl} alt="" width={72} height={72} style={{ borderRadius: 36, objectFit: 'cover', background: C.surface }} />
          ) : null}
          <div>
            <h1 style={{ margin: 0, fontSize: 28, lineHeight: 1.1, fontWeight: 800 }}>{creator.displayName}</h1>
            <p style={{ margin: '6px 0 0', color: C.muted, fontSize: 16 }}>
              <a href={creator.profileUrl} rel="noopener noreferrer" style={{ color: C.muted }}>@{creator.handle}</a> · {creator.places.length} mekan
            </p>
          </div>
        </div>
        <a href={appLink('creators', creator.id)} style={{ ...pill, background: C.paper, color: C.ink, marginTop: 20 }}>Elsewhere&apos;de aç</a>

        {creator.places.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 24 }}>
            {creator.places.map((p) => (
              <a key={p.id} href={`/p/${p.id}`} style={{ color: C.text, textDecoration: 'none' }}>
                {p.media.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumbUrl(p.media.thumbnailUrl, 480) ?? undefined} alt="" style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', borderRadius: 16, display: 'block', background: C.surface }} />
                ) : (
                  <div style={{ width: '100%', aspectRatio: '3 / 4', borderRadius: 16, background: C.surface }} />
                )}
                <strong style={{ display: 'block', marginTop: 8, fontSize: 16 }}>{p.name}</strong>
                <span style={{ color: C.muted, fontSize: 14 }}>{shortNeighborhood(p.neighborhood) ?? ''}</span>
              </a>
            ))}
          </div>
        ) : (
          <p style={{ marginTop: 24, color: C.muted }}>Bu hesabın yayında mekanı yok.</p>
        )}
      </section>
      <div style={{ height: 32 }} />
    </ShareShell>
  );
}
