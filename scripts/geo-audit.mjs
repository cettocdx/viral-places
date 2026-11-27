#!/usr/bin/env node
/**
 * Yayındaki mekanların konum denetimi (27.11.2026). Girdi: venues.json (yayındaki mekanlar + koordinat + osm ref) ve
 * osm.json (o OSM kayıtlarının etiketleri). Her mekan için: harita kaydının adı mekan adıyla sıkı eşleşiyor mu
 * (scripts/lib/place-match.mjs), adında semt yazıyorsa koordinat o semte yakın mı, kategori mutfağa uyuyor mu.
 * Yalnız okur ve rapor yazar. Kullanım: node scripts/geo-audit.mjs <iş-klasörü>
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { CLEAR_MISMATCH_SCORE, MIN_NAME_SCORE, categoryFor, fold, nameScore } from './lib/place-match.mjs';
const W = process.argv[2];
const venues = JSON.parse(readFileSync(join(W, 'venues.json'), 'utf8'));
const osm = JSON.parse(readFileSync(join(W, 'osm.json'), 'utf8'));
const hints = existsSync(join(W, 'hints.json')) ? JSON.parse(readFileSync(join(W, 'hints.json'), 'utf8')) : {};
const BASE = { restaurant: 'food', fast_food: 'food', food_court: 'food', cafe: 'coffee', ice_cream: 'food', bar: 'nightlife', pub: 'nightlife', biergarten: 'nightlife', nightclub: 'nightlife' };
const out = [];
for (const v of venues) {
  const ref = (v.source_ref ?? '').startsWith('osm:') ? v.source_ref.slice(4) : null;
  const o = ref ? osm[ref] : null;
  const flags = [];
  const h = hints[v.id];
  const drop = h?.district ? [h.district] : [];
  let score = null;
  if (ref && !o) flags.push('osm_missing');
  if (o) {
    const names = [o.tags.name, o.tags['name:en'], o.tags['name:tr'], o.tags.alt_name, o.tags.brand, o.tags.official_name].filter(Boolean);
    score = Math.max(0, ...names.map((n) => nameScore(v.own_name, n, drop)));
    if (score < CLEAR_MISMATCH_SCORE) flags.push('wrong_place'); else if (score < MIN_NAME_SCORE) flags.push('name_uncertain');
    const amen = o.tags.amenity ?? o.tags.shop;
    const cat = BASE[amen] ? categoryFor(amen, o.tags.cuisine, BASE, v.own_name) : null;
    if (cat && cat !== v.cat && v.cat === 'coffee') flags.push('category_coffee_but_food');
  }
  // Kayıtlı semt ipucuyla aynı adı taşıyorsa semt merkezi yanlış bulunmuştur; şehir adı semt değildir.
  const sameNb = h && v.neighborhood && fold(v.neighborhood).includes(fold(h.district));
  if (h?.km != null && h.km > 4 && !sameNb && fold(h.district) !== fold(v.city) && !/london|paris|tokyo/.test(fold(h.district))) flags.push('far_from_named_district');
  out.push({ id: v.id, name: v.own_name, city: v.city, neighborhood: v.neighborhood, cat: v.cat, lat: v.lat, lng: v.lng, videos: v.videos, osmName: o?.tags?.name ?? null, osmCuisine: o?.tags?.cuisine ?? null, score: score == null ? null : +score.toFixed(2), district: h?.district ?? null, kmFromDistrict: h?.km ?? null, flags });
}
writeFileSync(join(W, 'geo-audit.json'), JSON.stringify(out, null, 1));
const count = (f) => out.filter((x) => x.flags.includes(f)).length;
console.log(JSON.stringify({ venues: out.length, withOsm: out.filter((x) => x.score != null).length, wrong_place: count('wrong_place'), name_uncertain: count('name_uncertain'), far_from_named_district: count('far_from_named_district'), category_coffee_but_food: count('category_coffee_but_food'), osm_missing: count('osm_missing'), anyFlag: out.filter((x) => x.flags.length).length }));
