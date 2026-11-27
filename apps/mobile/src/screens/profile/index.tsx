import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { categoryColor, colors, hairline, mapTheme, pressFeedback, radius, spacing } from '@/theme';
import { useLibraryStore } from '@/features/library/store';
import { useT } from '@/hooks/use-t';
import { hapticSelection } from '@/lib/haptics';
import { versionLabel } from '@/lib/ota';
import { usePreferences } from '@/features/preferences/store';
import { useVisitsStore } from '@/features/visits/store';
import { DemoBanner } from '@/components/demo-badge';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';

/**
 * HIG "inset grouped" satır modeli: gruplu beyaz kart, hairline ayırıcı, satır basınca arka plan vurgusu (scale değil).
 * Not: @expo/ui SwiftUI Form/List denendi; bu build'de HostView "FieldInvalidTypeException" ile render etmedi (build-log'a bakınız).
 */
/** Satır sonu işareti ne olacağını söyler: 'push' başka ekrana gider, 'cycle' değeri yerinde değiştirir, 'external' uygulamadan çıkar. */
type RowKind = 'push' | 'cycle' | 'external';
const ROW_GLYPH: Record<RowKind, { sf: string; material: string; size: number }> = {
  push: { sf: 'chevron.right', material: 'chevron-right', size: 14 },
  cycle: { sf: 'chevron.up.chevron.down', material: 'unfold-more', size: 13 },
  external: { sf: 'arrow.up.right', material: 'north-east', size: 13 },
};

function Row({ label, value, onPress, sf, material, tint, testID, last, kind = 'push' }: { label: string; value?: string; onPress?: () => void; sf: string; material: string; tint: string; testID?: string; last?: boolean; kind?: RowKind }) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, paddingHorizontal: spacing.lg, minHeight: 48, ...pressFeedback(pressed, 'row'), borderBottomWidth: last ? 0 : 1, borderBottomColor: hairline })}
      testID={testID}
    >
      {/* Gece baskısı (ADR-021): iOS Ayarlar gibi renkli ikon kareleri. */}
      <View style={{ width: 30, height: 30, borderRadius: 8, borderCurve: 'continuous', backgroundColor: tint, alignItems: 'center', justifyContent: 'center' }}>
        <Icon sf={sf} material={material as never} size={15} color="#FFFFFF" />
      </View>
      <ThemedText style={{ flex: 1 }} numberOfLines={2}>
        {label}
      </ThemedText>
      {value ? (
        <ThemedText variant="helper" tone="secondary" numberOfLines={1} style={{ flexShrink: 1 }}>
          {value}
        </ThemedText>
      ) : null}
      {onPress ? <Icon sf={ROW_GLYPH[kind].sf} material={ROW_GLYPH[kind].material as never} size={ROW_GLYPH[kind].size} color={colors.textSecondary} weight="semibold" /> : null}
    </Pressable>
  );
}

function Group({ children }: { children: React.ReactNode }) {
  return <View style={{ backgroundColor: colors.surface, borderRadius: radius.cardLarge, borderCurve: 'continuous', overflow: 'hidden', borderWidth: 1, borderColor: hairline }}>{children}</View>;
}

/** Profil ve destek (§7.7). Başlık native large title. Giriş M2. */
export function ProfileScreen() {
  const { t, locale } = useT();
  const router = useRouter();
  const prefs = usePreferences();
  const library = useLibraryStore((s) => s.library);
  const visits = useVisitsStore((s) => s.visits);
  const wantCount = Object.values(visits).filter((v) => v.status === 'want').length;
  const beenCount = Object.values(visits).filter((v) => v.status === 'been').length;
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl * 2 }} testID="profile-scroll">
      <DemoBanner />
      {/* Misafir kartı: sticker avatar ve cihazdaki kayıtların sayaçları (gerçek sayılar, uydurma yok). */}
      <View style={{ alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm }}>
        {/* Ayarlar'daki Apple hesabı kartı gibi: düz, eğiksiz avatar (29.10.2026). */}
        <View style={{ width: 84, height: 84, borderRadius: 42, experimental_backgroundImage: 'linear-gradient(180deg, #A1A1AA 0%, #6E6E76 100%)', alignItems: 'center', justifyContent: 'center' }}>
          <Icon sf="person.fill" material="person" size={40} color="#FFFFFF" />
        </View>
        <Text style={{ fontSize: 26, fontWeight: '700', letterSpacing: -0.5, color: colors.textPrimary, marginTop: spacing.xs }}>{t('profile.guest')}</Text>
        <ThemedText variant="helper" tone="secondary" style={{ textAlign: 'center' }}>{t('profile.guestBody')}</ThemedText>
      </View>
      {/* Sayaçlar kullanıcının kendi izleri (Gideceğim, Gittim, Kaydedilen, Takip); her biri kendi listesine götürür. */}
      <Group>
        <View style={{ flexDirection: 'row' }}>
          {[
            { n: wantCount, label: t('reels.want'), go: () => router.push({ pathname: '/visits/[status]', params: { status: 'want' } }), id: 'want' },
            { n: beenCount, label: t('reels.been'), go: () => router.push({ pathname: '/visits/[status]', params: { status: 'been' } }), id: 'been' },
            { n: new Set(library.saves.map((x) => x.venueId)).size, label: t('profile.statSaved'), go: () => router.navigate('/(tabs)/saved'), id: 'saved' },
            { n: library.follows.length, label: t('profile.statFollowing'), go: () => router.navigate('/(tabs)/following'), id: 'following' },
          ].map((x, i) => (
            <Pressable key={x.id} accessibilityRole="button" accessibilityLabel={`${x.label}: ${x.n}`} onPress={x.go} style={({ pressed }) => ({ flex: 1, alignItems: 'center', gap: 2, paddingVertical: spacing.md, borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: hairline, ...pressFeedback(pressed, 'row') })} testID={`profile-stat-${x.id}`}>
              <Text style={{ fontSize: 22, fontWeight: '700', color: colors.textPrimary, fontVariant: ['tabular-nums'] }}>{x.n}</Text>
              <Text style={{ fontSize: 12, fontWeight: '500', color: colors.textSecondary }} numberOfLines={1} adjustsFontSizeToFit>{x.label}</Text>
            </Pressable>
          ))}
        </View>
      </Group>
      <Group>
        <Row label={t('profile.tastes')} onPress={() => router.push('/onboarding')} sf="heart.fill" material="favorite" tint="#FF375F" testID="profile-tastes" />
        <Row label={t('profile.language')} value={locale === 'tr' ? 'Türkçe' : 'English'} onPress={() => { hapticSelection(); prefs.setLocale(locale === 'tr' ? 'en' : 'tr'); }} sf="globe" material="language" tint={categoryColor('food')} kind="cycle" testID="profile-language" />
        <Row label={t('profile.distanceUnit')} value={prefs.distanceUnit} onPress={() => { hapticSelection(); prefs.setDistanceUnit(prefs.distanceUnit === 'km' ? 'mi' : 'km'); }} sf="ruler" material="straighten" tint={categoryColor('sightseeing')} kind="cycle" />
        <Row label={t('profile.locationPermission')} onPress={() => Linking.openSettings()} sf="location.fill" material="my-location" tint={categoryColor('culture')} kind="external" />
        <Row label={t('profile.privacy')} onPress={() => router.push('/settings/privacy')} sf="lock.fill" material="lock-outline" tint={categoryColor('nightlife')} testID="profile-privacy" last />
      </Group>
      <Group>
        <Row label={t('profile.version')} value={versionLabel(locale)} sf="info.circle.fill" material="info-outline" tint={mapTheme.road} last />
      </Group>
    </ScrollView>
  );
}
