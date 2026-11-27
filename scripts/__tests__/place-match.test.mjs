import { describe, expect, it } from 'vitest';
import { categoryFor, districtInName, nameScore, pickCandidate } from '../lib/place-match.mjs';

const FOOD = new Set(['restaurant', 'cafe', 'fast_food']);
const KARAKOY = { lat: 41.0226, lng: 28.9770 };

describe('nameScore', () => {
  it('ignores the branch district and generic words', () => {
    expect(nameScore('Choco Zuma Karaköy', 'Choco Zuma', ['Karaköy'])).toBe(1);
    expect(nameScore('Mahir Lokantası', 'Mahir')).toBe(1);
    expect(nameScore('Big Chefs Vaniköy', 'BigChefs', ['Vaniköy'])).toBe(1);
    expect(nameScore('Casa Botín', 'Botín')).toBe(1);
    expect(nameScore('Aras Shawarma', "Ara's Shawarma")).toBe(1);
    expect(nameScore('Sliceguy Pizza', 'Sliceguy')).toBe(1);
    expect(nameScore('Karaköy Lokantası', 'Karaköy Lokantası')).toBe(1);
    expect(nameScore('Choco Zuma', 'Choco Zuma Chocolate')).toBeGreaterThanOrEqual(0.7);
  });
  it('rejects a place that only shares common words', () => {
    expect(nameScore('TURK Fatih Tutak', 'Fatih Türk Lokantası')).toBeLessThan(0.7);
    expect(nameScore('Dönerci Ahmet Usta', 'Ahmet Usta Kebap Salonu')).toBeLessThan(0.7);
    expect(nameScore('Genç Balık Pişiricisi', 'Adabeyi Balık Pişiricisi')).toBeLessThan(0.7);
  });
  it('handles empty and missing names', () => {
    expect(nameScore('Kai', null)).toBe(0);
    expect(nameScore('', 'Kai')).toBe(0);
  });
});

describe('pickCandidate', () => {
  const tuzla = { name: 'Yakamoz Balık', type: 'restaurant', lat: 40.8151, lng: 29.3057 };
  const karakoy = { name: 'Yakamoz Balık Restaurant', type: 'restaurant', lat: 41.0231, lng: 28.9765 };

  it('picks the branch near the stated district, not the first result', () => {
    const r = pickCandidate([tuzla, karakoy], { name: 'Yakamoz Balık Karaköy', foodTypes: FOOD, hint: KARAKOY, drop: ['Karaköy'] });
    expect(r.hit?.lat).toBe(karakoy.lat);
  });
  it('refuses when the only match is far from the stated district', () => {
    const r = pickCandidate([tuzla], { name: 'Yakamoz Balık Karaköy', foodTypes: FOOD, hint: KARAKOY, drop: ['Karaköy'] });
    expect(r).toEqual({ hit: null, reason: 'far_from_hint' });
  });
  it('trusts a candidate tagged with the same district even if the district centre is off', () => {
    const r = pickCandidate([{ ...tuzla, nb: 'Karaköy Mahallesi' }], { name: 'Yakamoz Balık Karaköy', foodTypes: FOOD, hint: KARAKOY, hintName: 'Karaköy', drop: ['Karaköy'] });
    expect(r.reason).toBe('ok');
  });
  it('refuses to guess between branches when there is no district hint', () => {
    const r = pickCandidate([tuzla, karakoy], { name: 'Yakamoz Balık', foodTypes: FOOD });
    expect(r.reason).toBe('ambiguous_branches');
  });
  it('accepts a single match without a hint', () => {
    expect(pickCandidate([karakoy], { name: 'Yakamoz Balık', foodTypes: FOOD }).reason).toBe('ok');
  });
  it('skips non-food types and results without coordinates', () => {
    const r = pickCandidate([{ ...karakoy, type: 'bank' }, { name: 'Yakamoz Balık', type: 'restaurant', lat: null, lng: null }], { name: 'Yakamoz Balık', foodTypes: FOOD });
    expect(r.reason).toBe('no_name_match');
  });
});

describe('districtInName', () => {
  it('finds a district written in the venue name', () => {
    expect(districtInName('Choco Zuma Karaköy', ['Kadıköy', 'Karaköy'])).toBe('Karaköy');
    expect(districtInName('Mahir Lokantası', ['Kadıköy', 'Karaköy'])).toBeNull();
  });
});

describe('categoryFor', () => {
  const base = { cafe: 'coffee', restaurant: 'food' };
  it('keeps coffee for cafés and unknown cuisine', () => {
    expect(categoryFor('cafe', 'coffee_shop', base)).toBe('coffee');
    expect(categoryFor('cafe', null, base)).toBe('coffee');
    expect(categoryFor('cafe', 'regional', base, "Ilter's Coffee")).toBe('coffee');
  });
  it('treats a café that serves a meal cuisine as food', () => {
    expect(categoryFor('cafe', 'chicken;burger', base)).toBe('food');
    expect(categoryFor('restaurant', 'coffee_shop', base)).toBe('food');
  });
});
