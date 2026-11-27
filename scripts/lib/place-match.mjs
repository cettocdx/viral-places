/**
 * Mekan → harita kaydı eşleştirmesi (27.11.2026, vp-place-resolution).
 * Önceki kural "yeme-içme türünde, kelimelerin yarısı tutan ilk sonuç"tu ve semti hiç kullanmıyordu:
 * "Yakamoz Balık Karaköy" Tuzla'daki aynı adlı yere, "Choco Zuma Karaköy" başka bir şubeye düştü.
 * Yeni kural: ad sıkı eşleşir, semt ipucu varsa ona yakın şube seçilir, ipucu yokken birden çok şube varsa
 * tahmin edilmez (null döner; yanlış şube göstermektense mekan eklenmez).
 */

/** Küçük harf, Türkçe ı→i, aksansız. */
export const fold = (s) => (s ?? '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFKD').replace(/[̀-ͯ]/g, '');

/** Mekanı ayırt etmeyen tür/şehir sözcükleri. */
const GENERIC = new Set([
  'the', 'and', 've', 'de', 'la', 'el', 'le', 'les', 'del', 'di', 'da', 'by',
  'restaurant', 'restaurante', 'ristorante', 'restoran', 'restorani', 'lokanta', 'lokantasi', 'cafe', 'kafe', 'coffee', 'kahve', 'bar', 'bistro',
  'trattoria', 'osteria', 'pizzeria', 'casa', 'brasserie', 'taverna', 'meyhane', 'meyhanesi', 'patisserie', 'pastanesi', 'bakery',
  'pizza', 'burger', 'burgers', 'kebap', 'kebab', 'doner', 'sushi', 'steak', 'steakhouse', 'grill', 'ramen', 'taco', 'tacos', 'bbq', 'shawarma', 'balik', 'tatli',
  'house', 'kitchen', 'mutfak', 'mutfagi', 'co', 'company', 'roasters', 'roastery', 'subesi', 'sube', 'branch',
  'istanbul', 'ankara', 'izmir', 'london', 'paris', 'madrid', 'roma', 'milano', 'tokyo', 'amsterdam', 'lisboa', 'lisbon', 'lizbon', 'firenze', 'florence', 'barcelona', 'rome', 'milan', 'nyc', 'la',
]);

export function tokens(name, drop = []) {
  const skip = new Set(drop.map(fold));
  return fold(name).replace(/['’`]/g, '').split(/[^\p{L}\p{N}]+/u).filter((t) => t.length > 1 && !GENERIC.has(t) && !skip.has(t));
}

const same = (a, b) => a === b || (a.length >= 5 && b.length >= 5 && (a.startsWith(b) || b.startsWith(a)));

/**
 * 0–1 ad benzerliği. Aranan adın eksik sözcüğü ağır cezadır ("TURK Fatih Tutak" ≠ "Fatih Türk Lokantası"),
 * harita kaydındaki fazladan sözcük hafif cezadır ("Choco Zuma" ≈ "Choco Zuma Chocolate"). Semt sözcükleri (drop)
 * hesaba girmez, çünkü harita kaydında çoğu zaman şube adı yazmaz.
 */
export function nameScore(want, got, drop = []) {
  const w = tokens(want, drop), g = tokens(got, drop);
  if (!w.length || !g.length) return fold(want).replace(/[^\p{L}\p{N}]/gu, '') === fold(got).replace(/[^\p{L}\p{N}]/gu, '') ? 1 : 0;
  // "Big Chefs" = "BigChefs", "Good News" = "GoodNews": boşluk farkı ad farkı değildir.
  if (w.join('') === g.join('')) return 1;
  const hit = w.filter((t) => g.some((x) => same(t, x))).length;
  const extra = g.filter((x) => !w.some((t) => same(t, x))).length;
  return hit ? (hit / w.length) * (hit / (hit + 0.5 * extra)) : 0;
}

export function distanceKm(a, b) {
  const R = 6371, rad = Math.PI / 180, dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  return 2 * R * Math.asin(Math.sqrt(Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2));
}

/** Mekan adında geçen semt ("Choco Zuma Karaköy" → "karaköy"); districts: şehrin semt adları. */
export function districtInName(name, districts) {
  const toks = fold(name).split(/[^\p{L}\p{N}]+/u);
  return districts.find((d) => toks.includes(fold(d))) ?? null;
}

export const MIN_NAME_SCORE = 0.7;
/** Bunun altı açıkça başka bir yer; arası elle bakılacak belirsiz bölge. */
export const CLEAR_MISMATCH_SCORE = 0.45;
/** Semt merkezi yaklaşık bir noktadır; büyük semtlerde şube merkezden birkaç km uzakta olabilir. */
export const MAX_KM_FROM_HINT = 4;
/** İpucu yokken iki eşleşme birbirinden bu kadar uzaksa ayrı şube sayılır. */
export const BRANCH_GAP_KM = 1;

/**
 * candidates: [{ name, type, lat, lng, ... }]; opts: { name, foodTypes:Set, hint?: {lat,lng}, drop?: string[] }
 * Dönüş: { hit, reason } — reason: 'ok' | 'no_name_match' | 'far_from_hint' | 'ambiguous_branches'
 */
export function pickCandidate(candidates, { name, foodTypes, hint = null, hintName = null, drop = [] }) {
  const named = candidates
    .filter((c) => c.lat != null && c.lng != null && (!foodTypes || foodTypes.has(c.type)))
    .map((c) => ({ ...c, score: nameScore(name, c.name, drop) }))
    .filter((c) => c.score >= MIN_NAME_SCORE);
  if (!named.length) return { hit: null, reason: 'no_name_match' };
  if (hint) {
    // Semt merkezi yanlış bulunmuş olabilir: adayın kendi semt alanı aynı adı taşıyorsa uzaklık sayılmaz.
    const sameDistrict = (c) => hintName && c.nb && fold(c.nb).includes(fold(hintName));
    const near = named.map((c) => ({ ...c, km: sameDistrict(c) ? 0 : distanceKm(c, hint) })).sort((a, b) => a.km - b.km || b.score - a.score)[0];
    return near.km <= MAX_KM_FROM_HINT ? { hit: near, reason: 'ok' } : { hit: null, reason: 'far_from_hint' };
  }
  const best = [...named].sort((a, b) => b.score - a.score)[0];
  const otherBranch = named.some((c) => distanceKm(c, best) > BRANCH_GAP_KM);
  return otherBranch ? { hit: null, reason: 'ambiguous_branches' } : { hit: best, reason: 'ok' };
}

/** OSM türü kafe olsa da mutfağı yemek olan yer (tavukçu, burgerci) "Kahve" sayılmaz. */
const COFFEE_CUISINE = /coffee|kahve|tea|çay|cay|bubble_tea|cake|dessert|pastry|ice_cream|chocolate|breakfast|brunch|bagel|donut|crepe|waffle/;
export function categoryFor(osmType, cuisine, base, name = '') {
  if (base[osmType] !== 'coffee') return base[osmType];
  if (/coffee|kahve|cafe|kafe|caff/.test(fold(name ?? ''))) return 'coffee';
  const c = fold(cuisine ?? '');
  if (!c) return 'coffee';
  return c.split(/[;,]/).some((x) => COFFEE_CUISINE.test(x.trim())) ? 'coffee' : 'food';
}
