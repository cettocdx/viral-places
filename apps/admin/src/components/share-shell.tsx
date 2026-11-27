import type { CSSProperties, ReactNode } from 'react';

/** Paylaşım sayfalarının ortak kabuğu: uygulamanın gece paleti, tek sütun, telefon öncelikli. */
export const C = { bg: '#111A22', surface: '#1B2733', line: '#2B3947', text: '#FFFFFF', muted: '#9AA7B4', paper: '#F2F4F7', ink: '#111A22' } as const;

export const pill: CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 52, borderRadius: 26, fontWeight: 600, fontSize: 17, textDecoration: 'none', padding: '0 20px' };

export function ShareShell({ children }: { children: ReactNode }) {
  return (
    // Kök düzen 24px iç boşluk verir (operatör sayfaları için); paylaşım sayfası kenardan kenara çizilir.
    <div style={{ margin: -24, minHeight: '100vh', background: C.bg, color: C.text, fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      <main style={{ maxWidth: 480, margin: '0 auto', paddingBottom: 40 }}>{children}</main>
      <footer style={{ maxWidth: 480, margin: '0 auto', padding: '0 20px 32px', color: C.muted, fontSize: 13, lineHeight: 1.5 }}>
        <strong style={{ color: C.text, fontSize: 15 }}>elsewhere</strong>
        <br />
        Creator&apos;ların gerçekten gittiği mekanlar, video video. Herkese açık paylaşımlardan derlenir; videolar sahiplerine aittir.
      </footer>
    </div>
  );
}
