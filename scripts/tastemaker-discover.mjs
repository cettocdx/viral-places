#!/usr/bin/env node
/**
 * Zevk çapalı creator keşfi (27.11.2026, vp-creator-coverage).
 * Önceki keşif "en çok beğenilen" aramaydı: izlenmeyi ölçer, zevki değil; sonuç turist tuzakları ve tek videoluk hesaplardı.
 * Bu betik tersinden gider: editörlerin seçtiği mekanları (config/tastemaker-anchors.json) kimler çekmiş?
 * Aynı hesap birçok çapa mekanı öneriyorsa zevki bu çizgidedir. İzlenme eşiği yoktur; takipçi sayısı sıralamaya girmez.
 *
 * Aşama 1: her çapa için TikTok anahtar kelime araması (1 sayfa, alaka sırası, bölge TR) — çapa başına 1 kredi.
 * Aşama 2: en çok çapa çeken hesapların son videoları (hesap başına 1 kredi) — süreklilik ve konu uyumu.
 * Video indirmez, veritabanına yazmaz. Sonuç "en iyi hesaplar" listesi değil, yalnız bu çapalarla bulunan adaylardır.
 *
 * Kullanım: set -a; . apps/worker/.env; set +a; node scripts/tastemaker-discover.mjs <çıktı-dizini> [profilSayısı=20]
 * Kredi tavanı: VP_MAX_CREDITS (varsayılan 150). Ham yanıtlar <çıktı>/raw altında önbelleklenir; yeniden çalıştırma kredi harcamaz.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const KEY = process.env.SCRAPECREATORS_API_KEY;
if (!KEY) throw new Error('SCRAPECREATORS_API_KEY yok');
const OUT = process.argv[2] ?? 'tastemaker-out';
const PROFILE_N = Number(process.argv[3] ?? 20);
const MAX_CREDITS = Number(process.env.VP_MAX_CREDITS ?? 150);
mkdirSync(join(OUT, 'raw'), { recursive: true });

const cfg = JSON.parse(readFileSync(new URL('../config/tastemaker-anchors.json', import.meta.url), 'utf8'));
const excluded = new Set(
  JSON.parse(readFileSync(new URL('../config/authority-creators.json', import.meta.url), 'utf8')).creators.filter((c) => c.status === 'excluded').map((c) => c.handle.toLowerCase()),
);

/** Küçük harf, aksansız, yalnız harf/rakam: "Karaköy Lokantası" → "karakoylokantasi" (etiketlerle de eşleşir). */
export const squash = (s) => (s ?? '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const keysOf = (a) => (a.match ?? [a.name]).map(squash).filter((k) => k.length >= 4);

let credits = 0;
async function sc(path, qs) {
  const file = join(OUT, 'raw', `${Buffer.from(`${path}|${JSON.stringify(qs)}`).toString('base64url').slice(0, 180)}.json`);
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  if (credits >= MAX_CREDITS) return null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const r = await fetch(`https://api.scrapecreators.com${path}?${new URLSearchParams(qs)}`, { headers: { 'x-api-key': KEY } }).catch(() => null);
    if (r?.ok) {
      const j = await r.json();
      credits += Number(j.credits_charged ?? 1);
      writeFileSync(file, JSON.stringify(j));
      return j;
    }
    if (r && [401, 402, 403].includes(r.status)) throw new Error(`ScrapeCreators ${r.status}: anahtar ya da kredi sorunu`);
    await new Promise((res) => setTimeout(res, 1500 * (attempt + 1)));
  }
  return null;
}

const PLACE_RE = /mekan|restoran|restaurant|kafe|cafe|kahve|coffee|kahvaltı|brunch|lokanta|meyhane|bar\b|pizza|burger|tatlı|fırın|bakery|menü|menu|fiyat|lezzet|yemek|food|şef|chef|gurme|rezervasyon|📍/i;
const creators = new Map();
const perAnchor = [];

for (const a of cfg.anchors) {
  const keys = keysOf(a);
  const d = await sc('/v1/tiktok/search/keyword', { query: a.query ?? `${a.name} istanbul`, region: 'TR' });
  const items = d?.search_item_list ?? [];
  let matched = 0;
  for (const it of items) {
    const v = it.aweme_info ?? it;
    const handle = v.author?.unique_id;
    if (!v.aweme_id || !handle || v.image_post_info) continue;
    const poi = v.poi_info?.poi_name ?? v.anchors?.[0]?.keyword ?? '';
    const text = squash(`${v.desc ?? ''} ${poi}`);
    if (!keys.some((k) => text.includes(k))) continue;
    // Mekanın kendi hesabı öneren sayılmaz.
    const own = keys.some((k) => squash(handle).includes(k) || squash(v.author?.nickname).includes(k));
    matched += 1;
    const c = creators.get(handle) ?? { handle, nickname: v.author?.nickname ?? '', followers: 0, uid: v.author?.uid ?? null, anchors: {}, ownVenue: false };
    c.followers = Math.max(c.followers, Number(v.author?.follower_count ?? 0));
    c.ownVenue = c.ownVenue || own;
    (c.anchors[a.name] ??= []).push({ id: v.aweme_id, views: Number(v.statistics?.play_count ?? 0), created: Number(v.create_time ?? 0), desc: (v.desc ?? '').slice(0, 140) });
    creators.set(handle, c);
  }
  perAnchor.push({ anchor: a.name, source: a.source, results: items.length, matched });
  process.stdout.write(matched ? '+' : '.');
}

const median = (xs) => { const s = [...xs].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const tierOf = Object.fromEntries(cfg.anchors.map((a) => [a.name, a.source]));
let ranked = [...creators.values()]
  .filter((c) => !c.ownVenue && !excluded.has(c.handle.toLowerCase()))
  .map((c) => {
    const names = Object.keys(c.anchors);
    const vids = names.flatMap((n) => c.anchors[n]);
    return { handle: c.handle, nickname: c.nickname, followers: c.followers, uid: c.uid, anchorCount: names.length, anchorSources: [...new Set(names.map((n) => tierOf[n]))], anchors: names, anchorVideos: vids.length, medianViews: median(vids.map((v) => v.views)), newest: Math.max(...vids.map((v) => v.created)), sample: vids.slice(0, 3).map((v) => `https://www.tiktok.com/@${c.handle}/video/${v.id}`) };
  })
  .sort((x, y) => y.anchorCount - x.anchorCount || y.anchorVideos - x.anchorVideos || y.medianViews - x.medianViews);

// Aşama 2: en çok çapa çeken hesapların son videoları — hâlâ paylaşıyor mu, ne kadarı mekan videosu?
const now = Date.now() / 1000;
for (const c of ranked.filter((x) => x.anchorCount >= 2).slice(0, PROFILE_N)) {
  const d = await sc('/v3/tiktok/profile/videos', { handle: c.handle, sort_by: 'latest', trim: 'true' });
  const list = d?.aweme_list ?? [];
  if (!list.length) { c.profile = null; continue; }
  const times = list.map((v) => Number(v.create_time ?? 0)).filter(Boolean);
  c.profile = {
    sampled: list.length,
    daysSinceLast: Math.round((now - Math.max(...times)) / 86400),
    posts90d: times.filter((t) => now - t < 90 * 86400).length,
    placeShare: +(list.filter((v) => PLACE_RE.test(v.desc ?? '')).length / list.length).toFixed(2),
    medianViews: median(list.map((v) => Number(v.statistics?.play_count ?? 0))),
    hd: list.filter((v) => Math.min(v.video?.width ?? 0, v.video?.height ?? 0) >= 720).length,
  };
  process.stdout.write('p');
}

writeFileSync(join(OUT, 'tastemakers.json'), JSON.stringify({ generatedAt: new Date().toISOString(), city: cfg.city, credits, usd: +(credits * Number(process.env.PRICE_SCRAPECREATORS_USD_PER_CREDIT ?? 0.00188)).toFixed(3), anchors: perAnchor, creators: ranked }, null, 1));
console.log(`\n${cfg.anchors.length} çapa, ${perAnchor.filter((p) => p.matched).length} tanesinde eşleşme, ${ranked.length} hesap (≥2 çapa: ${ranked.filter((c) => c.anchorCount >= 2).length}), ${credits} kredi`);
