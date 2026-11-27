/** Şehir saat diliminde yerel tarih (YYYY-MM-DD); UTC değil (§10, §21.3). */
export function localDateInTimezone(timezone: string, now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** YYYY-MM-DD tarihine gün ekler (takvim günü; saat dilimi kayması olmasın diye öğlen UTC üzerinden). */
export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Plan tarihi okunur biçimde: "25 Kasım Çarşamba" / "Wednesday 25 November". Ham ISO tarih kullanıcıya gösterilmez. */
export function formatPlanDate(isoDate: string, locale: string, style: 'long' | 'short' = 'long'): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  const tag = locale === 'tr' ? 'tr-TR' : 'en-GB';
  return style === 'long'
    ? d.toLocaleDateString(tag, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
    : d.toLocaleDateString(tag, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}

/** Eski planların adında ham ISO tarih kalmış olabilir ("Bugün · 2026-11-25"); gösterirken okunur tarihe çevrilir. */
export function displayPlanTitle(title: string, locale: string): string {
  return title.replace(/\b(\d{4}-\d{2}-\d{2})\b/g, (iso) => formatPlanDate(iso, locale, 'short'));
}
