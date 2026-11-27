import { Linking, Pressable, ScrollView, Share, useWindowDimensions, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { PlaceDetailDto, SummaryItemDto } from '@viral-places/contracts';
import { CATEGORY_META, formatCompactCount, type ClaimType } from '@viral-places/domain';
import { categoryColor, colors, hairline, mapTheme, pressedTint, radius, spacing } from '@/theme';
import { useT } from '@/hooks/use-t';
import { usePlace } from '@/lib/api/hooks';
import { Button, IconButton } from '@/components/button';
import { DemoBadge } from '@/components/demo-badge';
import { Icon } from '@/components/icon';
import { SourceVideoCard } from '@/components/source-video-card';
import { ErrorState, SkeletonBlock } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { SaveButton } from '@/components/save-button';
import { CreatorStack } from '@/components/creator-stack';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Text } from 'react-native';
import { Image } from 'expo-image';
import { CalloutVideo } from '@/components/map/callout-video';
import { StickerText } from '@/components/map/sticker-text';
import { sourcePlayback } from '@/lib/source-playback';
import { appConfig } from '@/lib/config';
import { useSoundStore } from '@/features/playback/sound';
import { useVisitToggle } from '@/features/visits/use-visit-toggle';

/** Fotoğraflı üst alanın yüksekliği (ADR-021); içerik kartı 24pt üstüne biner. */
const HERO_HEIGHT = 460;

const CLAIM_ICON: Record<ClaimType, { sf: string; material: string }> = {
  try: { sf: 'fork.knife', material: 'restaurant' },
  visit_time: { sf: 'clock', material: 'schedule' },
  reservation: { sf: 'calendar', material: 'event' },
  atmosphere: { sf: 'sparkles', material: 'auto-awesome' },
  family_note: { sf: 'figure.2.and.child.holdinghands', material: 'family-restroom' },
  uncertainty: { sf: 'questionmark.circle', material: 'help-outline' },
};

export { directionsUrl } from '@/lib/directions';
import { directionsUrl } from '@/lib/directions';
import { OpenNow, PracticalRows } from '@/components/practical-info';

/** Özet satırı — sade: ikon yok (ürün sahibi, 19.09.2026); kalın etiket + metin + kaynak atfı. */
function SummaryRow({ item, t, locale, sourceLabel }: { item: SummaryItemDto; t: ReturnType<typeof useT>['t']; locale: string; sourceLabel: string | null }) {
  return (
    <View style={{ gap: 2, paddingVertical: spacing.xs }}>
      <ThemedText>
        <ThemedText variant="bodyStrong">{t(`claim.${item.claimType}`)}: </ThemedText>
        {item.text}
      </ThemedText>
      <ThemedText variant="caption" tone="secondary">
        {sourceLabel ? `${sourceLabel} · ` : ''}
        {new Date(item.lastVerifiedAt).toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
      </ThemedText>
    </View>
  );
}

/** "Gideceğim" / "Gittim": akıştaki izlerin mekan sayfasındaki karşılığı; seçiliyken akıştaki renkle dolar. */
function VisitPill({ label, sf, material, active, activeColor, onPress, testID }: { label: string; sf: string; material: string; active: boolean; activeColor: string; onPress: () => void; testID: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, minHeight: 44, paddingHorizontal: spacing.md, borderRadius: radius.chip, borderWidth: 1, borderColor: active ? activeColor : hairline, backgroundColor: active ? activeColor : pressed ? pressedTint(0.08) : colors.surface })}
      testID={testID}
    >
      <Icon sf={sf} material={material as never} size={15} color={active ? mapTheme.ink : colors.textPrimary} />
      <Text style={{ fontSize: 15, fontWeight: '600', color: active ? mapTheme.ink : colors.textPrimary }} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}

/** Mekan detay ekranı (§7.3). Sıra: ad/mahalle → kategori → bağımsız puan → trend → videolar → AI özeti → pratik → sabit CTA. */
export function PlaceDetailScreen({ id }: { id: string }) {
  // Büyük yazıda iki CTA yan yana sığmıyordu: 1.3 üstünde alt alta yığılır (hook erken dönüşlerden önce çağrılır).
  const { fontScale } = useWindowDimensions();
  const { t, locale } = useT();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const place = usePlace(id);
  const scrollRef = useRef<ScrollView>(null);
  const { visit, toggle: toggleVisit } = useVisitToggle({ id, name: place.data?.name ?? '' }, 'place');
  const sourcesY = useRef(0);
  const [heroPlaying, setHeroPlaying] = useState(false);
  // Sound follows the viewer's choice in the feed: a video they were listening to does not go silent here.
  const soundMuted = useSoundStore((st) => st.muted);
  const setSoundMuted = useSoundStore((st) => st.setMuted);
  const { width: screenWidth } = useWindowDimensions();
  // Üst alanın fotoğrafı ve videosu: gösterim hakkı olan ilk oynatılabilir kaynak (hak kuralları değişmedi).
  const heroSource = useMemo(() => {
    const sources = place.data?.sources ?? [];
    return sources.find((s) => { const k = sourcePlayback(s, { bare: true, preferFile: appConfig.playStoredVideoFiles }).kind; return (k === 'embed' || k === 'video') && s.media.thumbnailUrl; })
      ?? sources.find((s) => s.media.mode !== 'unavailable' && s.media.thumbnailUrl) ?? null;
  }, [place.data]);
  const heroCanPlay = heroSource ? ['embed', 'video'].includes(sourcePlayback(heroSource, { bare: true, preferFile: appConfig.playStoredVideoFiles }).kind) : false;
  // Video oynat düğmesine basılmadan başlar (ürün sahibi, 27.10.2026); kapatınca fotoğraf kalır.
  const autoStarted = useRef<string | null>(null);
  useEffect(() => {
    if (heroSource && heroCanPlay && autoStarted.current !== heroSource.id) { autoStarted.current = heroSource.id; setHeroPlaying(true); }
  }, [heroSource, heroCanPlay]);
  const hasHero = !!place.data;
  useFocusEffect(useCallback(() => {
    setStatusBarStyle('light');
  }, []));
  const chromeColor = hasHero ? mapTheme.text : colors.textPrimary;

  const topBar = (
    <View style={{ position: 'absolute', top: insets.top + spacing.sm, left: spacing.lg, right: spacing.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <IconButton appearance={hasHero ? 'map' : 'surface'} accessibilityLabel={t('place.back')} onPress={() => router.back()} testID="place-back">
        <Icon sf="chevron.left" material="arrow-back" size={20} color={chromeColor} />
      </IconButton>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <IconButton appearance={hasHero ? 'map' : 'surface'} accessibilityLabel={t('place.share')} onPress={() => place.data && void Share.share({ message: `${[place.data.name, place.data.neighborhood].filter(Boolean).join(' · ')}\n${directionsUrl(place.data.location.lat, place.data.location.lng)}` }).catch(() => {})}>
          <Icon sf="square.and.arrow.up" material="ios-share" size={20} color={chromeColor} />
        </IconButton>
        <SaveButton appearance={hasHero ? 'map' : 'surface'} venueId={id} variant="icon" onPress={() => router.push({ pathname: '/save-to-collection', params: { venueId: id } })} />
      </View>
    </View>
  );

  if (place.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <SkeletonBlock height={HERO_HEIGHT} rounded={0} />
        <View style={{ padding: spacing.lg, gap: spacing.md }}>
          <SkeletonBlock height={30} width="70%" />
          <SkeletonBlock height={18} width="40%" />
          <SkeletonBlock height={140} />
        </View>
        {topBar}
      </View>
    );
  }
  if (place.isError || !place.data) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center' }}>
        <ErrorState message={t('place.notFound')} retryTitle={t('common.retry')} onRetry={() => place.refetch()} />
        {topBar}
      </View>
    );
  }

  const p: PlaceDetailDto = place.data;
  const meta = CATEGORY_META[p.category];
  const stackedCta = fontScale > 1.3;
  const ctaButtonHeight = Math.round(44 * Math.min(fontScale, 1.8));
  const ctaHeight = (stackedCta ? ctaButtonHeight * 2 + spacing.sm : ctaButtonHeight) + spacing.sm + spacing.xs + insets.bottom;
  const creators = p.sources.map((s) => s.creator);
  // "uncertainty" satırları ("… hakkında bilgi yok") bilgi taşımaz; öne çıkanlar sade kalır (apple-design: Simplicity).
  const summaryItems = p.summary.items.filter((item) => item.claimType !== 'uncertainty');
  // Tek kaynak üstte zaten oynuyorsa aynı video aşağıda bir kez daha listelenmez; kimin paylaştığı ve izlenme tek satırda.
  const uniqueCreatorIds = new Set(creators.map((c) => c.id));
  const heroViews = heroSource ? formatCompactCount(heroSource.views ?? null, locale) : null;
  const soleCreatorLabel = uniqueCreatorIds.size === 1 && creators[0]
    ? [`@${creators[0].handle}`, p.sources.length === 1 && heroViews ? t('callout.views', { count: heroViews }) : null].filter(Boolean).join(' · ')
    : null;
  const heroIsOnlySource = p.sources.length === 1 && heroCanPlay && heroPlaying && heroSource?.id === p.sources[0]!.id;
  const sourceLabelFor = (ids: string[]) => {
    const src = p.sources.find((s) => ids.includes(s.id));
    return src ? `@${src.creator.handle}` : null;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView ref={scrollRef} contentContainerStyle={{ paddingBottom: ctaHeight + spacing.lg }} contentInsetAdjustmentBehavior="never" testID="place-scroll">
        {/* Gece baskısı (ADR-021): üst alan mekanın kendi kaynak fotoğrafı; dokununca video burada, arayüzsüz oynar. */}
        <View style={{ height: HERO_HEIGHT, backgroundColor: categoryColor(p.category) }}>
          {heroPlaying && heroSource ? (
            <CalloutVideo post={heroSource} width={screenWidth} height={HERO_HEIGHT} radius={0} controlsTop={insets.top + 64} creditBottom={24 + spacing.md} startMuted={soundMuted} onMutedChange={setSoundMuted} showCredit />
          ) : (
            <Pressable accessibilityRole="button" accessibilityLabel={heroCanPlay ? t('media.watch') : p.name} disabled={!heroCanPlay} onPress={() => setHeroPlaying(true)} style={{ flex: 1 }} testID="place-hero">
              {heroSource?.media.thumbnailUrl ? (
                <Image source={{ uri: heroSource.media.thumbnailUrl }} contentFit="cover" transition={200} style={{ position: 'absolute', inset: 0 }} accessibilityIgnoresInvertColors />
              ) : (
                <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon sf={meta.sfSymbol} material={meta.materialIcon as never} size={64} color={mapTheme.paper} />
                </View>
              )}
              <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '70%', experimental_backgroundImage: `linear-gradient(to bottom, rgba(15,26,34,0) 0%, rgba(15,26,34,0.55) 45%, ${colors.background} 100%)` }} />
              {heroCanPlay ? (
                <View pointerEvents="none" style={{ position: 'absolute', top: HERO_HEIGHT / 2 - 60, alignSelf: 'center', width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.22)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.55)', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon sf="play.fill" material="play-arrow" size={26} color={mapTheme.paper} />
                </View>
              ) : null}
              <View pointerEvents="none" style={{ position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: 24 + spacing.lg, gap: spacing.sm }}>
                <DemoBadge compact />
                <View style={{ alignSelf: 'flex-start', transform: [{ rotate: '-4deg' }] }}>
                  <StickerText size={20} outline={3.5}>{t(`pin.${p.category}`)}</StickerText>
                </View>
                <Text selectable testID="place-name" style={{ fontSize: 36, lineHeight: 40, fontWeight: '700', letterSpacing: -0.8, color: mapTheme.paper }} numberOfLines={3}>{p.name}</Text>
                <Text style={{ fontSize: 15, color: 'rgba(255,255,255,0.8)' }} numberOfLines={1}>{[p.neighborhood, p.city.name].filter(Boolean).join(' · ')}</Text>
              </View>
            </Pressable>
          )}
        </View>
        <View style={{ marginTop: heroPlaying ? 0 : -24, backgroundColor: colors.background, padding: spacing.lg, paddingTop: heroPlaying ? spacing.md : spacing.sm, gap: spacing.lg }}>
          {/* Video oynarken üstteki ad görünmez; ad ve semt videonun hemen altında kalır. */}
          {heroPlaying ? (
            <View style={{ gap: 2 }}>
              <Text selectable style={{ fontSize: 28, lineHeight: 32, fontWeight: '700', letterSpacing: -0.6, color: mapTheme.paper }} numberOfLines={2}>{p.name}</Text>
              <Text style={{ fontSize: 15, color: 'rgba(255,255,255,0.7)' }} numberOfLines={1}>{[t(`pin.${p.category}`), p.neighborhood, p.city.name].filter(Boolean).join(' · ')}</Text>
            </View>
          ) : null}
          <View style={{ gap: spacing.sm }}>
            {p.externalRating ? (
              <ThemedText variant="helper" tone="secondary">
                {`Google ${p.externalRating.rating} (${p.externalRating.count})`}
              </ThemedText>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' }}>
              <CreatorStack creators={creators} label={soleCreatorLabel ?? undefined} onPress={(cid) => router.push({ pathname: '/creators/[id]', params: { id: cid } })} />
              {p.sources.length > 1 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('place.sourcesPill', { count: p.sources.length })}
                  onPress={() => scrollRef.current?.scrollTo({ y: sourcesY.current, animated: true })}
                  style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, borderRadius: radius.chip, backgroundColor: pressed ? pressedTint(0.08) : pressedTint(0.05) })}
                  testID="place-sources-pill"
                >
                  <Icon sf="play.rectangle" material="play-circle-outline" size={14} color={colors.textPrimary} weight="regular" />
                  <ThemedText variant="helperStrong">
                    {t('place.sourcesPill', { count: p.sources.length })}
                  </ThemedText>
                  <Icon sf="chevron.right" material="chevron-right" size={12} color={colors.textSecondary} />
                </Pressable>
              ) : null}
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <VisitPill label={t('reels.want')} sf={visit === 'want' ? 'flag.fill' : 'flag'} material="flag" active={visit === 'want'} activeColor="#FFD166" onPress={() => toggleVisit('want')} testID="place-want" />
            <VisitPill label={t('reels.been')} sf={visit === 'been' ? 'checkmark.circle.fill' : 'checkmark.circle'} material="check-circle" active={visit === 'been'} activeColor="#7BE495" onPress={() => toggleVisit('been')} testID="place-been" />
          </View>

          {heroIsOnlySource ? null : <View style={{ gap: spacing.md }} onLayout={(e) => { sourcesY.current = e.nativeEvent.layout.y + HERO_HEIGHT - 24; }}>
            <ThemedText variant="sectionTitle">{t('place.sources')}</ThemedText>
            {p.sources.length === 0 ? (
              <ThemedText tone="secondary">{t('place.sourcesEmpty')}</ThemedText>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.md }}>
                {p.sources.map((s) => (
                  <SourceVideoCard key={s.id} post={s} category={p.category} onCreatorPress={(cid) => router.push({ pathname: '/creators/[id]', params: { id: cid } })} />
                ))}
              </ScrollView>
            )}
          </View>}

          {/* Karar bilgisi (OSM): saat, adres, telefon, web — yoksa bölüm çizilmez (29.10.2026). */}
          {p.practical.openingHours || p.practical.address || p.practical.phone || p.practical.cuisine || p.websiteUrl ? (
            <View style={{ backgroundColor: colors.surface, borderRadius: radius.cardLarge, borderCurve: 'continuous', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.xs, borderWidth: 1, borderColor: hairline }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <ThemedText variant="headline">{t('practical.title')}</ThemedText>
                <OpenNow place={p} color={colors.textPrimary} mutedColor={colors.textSecondary} />
              </View>
              <PracticalRows place={p} textColor={colors.textPrimary} mutedColor={colors.textSecondary} divider={hairline} />
            </View>
          ) : null}
          {/* Özet yoksa kutu hiç çıkmaz ("yeterli kanıt yok" yazısı boşluk gibi duruyordu, 29.10.2026). */}
          {summaryItems.length > 0 ? (
            <View style={{ backgroundColor: colors.surface, borderRadius: radius.cardLarge, borderCurve: 'continuous', padding: spacing.lg, gap: spacing.md, borderWidth: 1, borderColor: hairline }}>
              <ThemedText variant="headline">{t('place.summary')}</ThemedText>
              {summaryItems.map((item, idx) => <SummaryRow key={`${item.claimType}-${idx}`} item={item} t={t} locale={locale} sourceLabel={sourceLabelFor(item.sourcePostIds)} />)}
            </View>
          ) : null}

          {p.practical.familyAttributes.length > 0 ? (
            <View style={{ gap: spacing.sm }}>
              <ThemedText variant="sectionTitle">{t('place.familyTitle')}</ThemedText>
              {p.practical.familyAttributes.map((fa) => (
                <View key={fa.key} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: hairline }}>
                  <ThemedText>{t(`place.family.${fa.key}` as never)}</ThemedText>
                  <ThemedText tone="secondary" style={{ color: fa.value === 'supported' ? colors.sightseeing : fa.value === 'contradicted' ? colors.trending : colors.textSecondary }}>
                    {t(`place.family.${fa.value}`)}
                  </ThemedText>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>
      {/* HIG/apple-design: yüzen chrome altında hafif koyu degrade; marka alanı her zaman koyu olduğundan tek degrade yeter. */}
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 72, experimental_backgroundImage: 'linear-gradient(to bottom, rgba(11,15,20,0.55) 0%, rgba(11,15,20,0.25) 55%, rgba(11,15,20,0) 100%)' }} />
      {topBar}
      {/* Sabit ana CTA (§7.3): Yol Tarifi birincil, Gününe Ekle ikincil; ekranın dibine yakın, 44pt/15pt (ürün sahibi, 21.09.2026: daha alçak, daha küçük yazı). */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: Math.max(insets.bottom, spacing.sm) + spacing.xs, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: hairline, flexDirection: stackedCta ? 'column' : 'row', gap: spacing.sm }}>
        <Button
          title={t('place.directions')}
          onPress={() => Linking.openURL(directionsUrl(p.location.lat, p.location.lng))}
          size="md"
          icon={<Icon sf="location.north.fill" material="navigation" size={15} color={colors.background} />}
          style={stackedCta ? undefined : { flex: 1.2 }}
          testID="place-directions"
        />
        <Button
          title={t('place.addToDay')}
          variant="secondary"
          size="md"
          onPress={() => router.push({ pathname: '/add-to-plan', params: { venueId: p.id } })}
          icon={<Icon sf="calendar.badge.plus" material="event" size={15} color={categoryColor('food')} />}
          style={stackedCta ? undefined : { flex: 1 }}
          testID="place-add-to-plan"
        />
      </View>
    </View>
  );
}
