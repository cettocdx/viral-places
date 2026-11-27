import { colors } from '@/theme';

/**
 * Detay ekranlarının ortak gezinme çubuğu: saydam, büyük başlıklı, açık renk yazı. Tek yerde durur — Gizlilik ekranında
 * renkler unutulmuş, başlık koyu zeminde koyu yazıyla görünmez kalmıştı (25.11.2026).
 */
export function detailHeader(title: string) {
  return {
    headerShown: true,
    title,
    headerTransparent: true,
    headerBlurEffect: 'none',
    headerLargeTitleEnabled: true,
    headerBackButtonDisplayMode: 'minimal',
    headerShadowVisible: false,
    headerLargeTitleShadowVisible: false,
    headerLargeStyle: { backgroundColor: 'transparent' },
    headerTitleStyle: { color: colors.textPrimary },
    headerLargeTitleStyle: { color: colors.textPrimary },
    headerTintColor: colors.textPrimary,
  } as const;
}
