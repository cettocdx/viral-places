/** "Cihannüma Mahallesi" → "Cihannüma": ek bilgi taşımaz, dar satırlarda asıl adı kırptırır. */
export function shortNeighborhood(name: string | null | undefined): string | null {
  return name ? name.replace(/\s+(Mahallesi|Mah\.?|Mh\.?)$/i, '') : null;
}
