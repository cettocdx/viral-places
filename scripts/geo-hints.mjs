#!/usr/bin/env node
/**
 * Konum denetimi için semt ipuçları (27.11.2026): her yayındaki mekan için "nerede olmalı" bilgisini toplar —
 * (1) mekan adında yazan semt (config/city-discovery.json semt listesi), (2) creator'ın videoda söylediği semt
 * (eski aşama dosyalarındaki neighborhood alanı). Semt merkezi Nominatim'den (saniyede 1 istek, önbellekli) alınır ve
 * mekanın kayıtlı koordinatına uzaklığı yazılır. Yalnız okur. Kullanım: node scripts/geo-hints.mjs <iş-klasörü> <aşama.json>...
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { distanceKm, fold } from './lib/place-match.mjs';
const [W, ...stages] = process.argv.slice(2);
const UA = process.env.VP_HTTP_UA ?? 'ElsewhereApp/0.1';
const venues = JSON.parse(readFileSync(join(W, 'venues.json'), 'utf8'));
const cfg = JSON.parse(readFileSync(new URL('../config/city-discovery.json', import.meta.url), 'utf8')).cities;
const sq = (s) => fold(s).replace(/[^\p{L}\p{N}]/gu, '');
const CITY_SLUG = { istanbul: 'istanbul', paris: 'paris', londra: 'london', milano: 'milan', newyork: 'new-york', losangeles: 'los-angeles', madrid: 'madrid', barselona: 'barcelona', roma: 'rome', firenze: 'florence', ankara: 'ankara', lizbon: 'lisbon', lisboa: 'lisbon', izmir: 'izmir', tokyo: 'tokyo', amsterdam: 'amsterdam' };
const districtsOf = (city) => { const c = cfg[CITY_SLUG[sq(city)]] ?? cfg[sq(city)]; return c?.districts ? c.districts.split('|').filter((d) => /^[\p{L} ]{4,}$/u.test(d) && sq(d) !== sq(city)) : []; };
// Creator'ın söylediği semt: mekan adı + şehir anahtarıyla.
const stated = new Map();
for (const f of stages) {
  if (!existsSync(f)) continue;
  const d = JSON.parse(readFileSync(f, 'utf8'));
  for (const c of d.candidates ?? []) if (c.venue && c.neighborhood) stated.set(`${sq(c.venue)}|${sq(c.city ?? '')}`, c.neighborhood);
}
const cacheFile = join(W, 'district-geo.json');
const cache = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, 'utf8')) : {};
async function center(district, v) {
  const key = `${sq(district)}|${sq(v.city)}`;
  if (key in cache) return cache[key];
  await new Promise((r) => setTimeout(r, 1100));
  const d = 0.6;
  const params = new URLSearchParams({ q: `${district}, ${v.city}`, format: 'jsonv2', limit: '3', viewbox: `${v.center_lng - d},${v.center_lat + d},${v.center_lng + d},${v.center_lat - d}`, bounded: '1' });
  const r = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { headers: { 'User-Agent': UA } }).catch(() => null);
  const j = r?.ok ? await r.json() : [];
  // Yalnız yerleşim/idari sonuç semt sayılır; aynı adlı dükkan değil.
  const hit = j.find((x) => ['boundary', 'place'].includes(x.category));
  cache[key] = hit ? { lat: +hit.lat, lng: +hit.lon } : null;
  writeFileSync(cacheFile, JSON.stringify(cache));
  return cache[key];
}
const hints = {};
for (const v of venues) {
  if (v.lat == null || v.center_lat == null) continue;
  const toks = fold(v.own_name).split(/[^\p{L}\p{N}]+/u);
  const inName = districtsOf(v.city).find((d) => toks.includes(fold(d)));
  const said = stated.get(`${sq(v.own_name)}|${sq(v.city)}`);
  for (const [source, district] of [['name', inName], ['creator', said]]) {
    if (!district || hints[v.id]) continue;
    const c = await center(district, v);
    if (c) hints[v.id] = { district, source, km: +distanceKm(v, c).toFixed(1) };
  }
}
writeFileSync(join(W, 'hints.json'), JSON.stringify(hints, null, 1));
console.log(`${Object.keys(hints).length} mekan için semt ipucu; 4 km'den uzak: ${Object.values(hints).filter((h) => h.km > 4).length}`);
