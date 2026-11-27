import { useMemo, useState } from 'react';
import { creatorShareMessage } from '@/lib/share-link';
import { ScrollView, Share, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CATEGORY_META, formatCompactCount, type Category } from '@viral-places/domain';
import { categoryTint, colors, durations, hairline, pressedTint, radius, spacing } from '@/theme';
import { useT } from '@/hooks/use-t';
import { useCreator } from '@/lib/api/hooks';
import { useIsFollowing, useLibraryStore } from '@/features/library/store';
import { hapticCommit } from '@/lib/haptics';
import { Button, IconButton } from '@/components/button';
import { VenueLogo } from '@/components/venue-logo';
import { Image } from 'expo-image';
import { BrandCanvas } from '@/components/brand-canvas';
import { CategoryChip, FilterChip } from '@/components/category-chip';
import { CreatorAvatar } from '@/components/creator-avatar';
import { DemoBadge } from '@/components/demo-badge';
import { Icon } from '@/components/icon';
import { SourceVideoCard } from '@/components/source-video-card';
import { ErrorState, SkeletonBlock } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { VenueMap } from '@/components/map/venue-map';
import { PlacePhotoCard } from '@/components/place-photo-card';

/** Creator profili (§7.4): kimlik → videolar → mini harita → chip'ler → "paylaştığı yerler". */
export function CreatorProfileScreen({ id }: { id: string }) {
  const { t, locale } = useT();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const creator = useCreator(id);
  const following = useIsFollowing(id);
  const follow = useLibraryStore((s) => s.follow);
  const unfollow = useLibraryStore((s) => s.unfollow);
  const [category, setCategory] = useState<Category | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<string | null>(null);
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.floor((screenWidth - spacing.lg * 2 - spacing.md) / 2);

  const places = useMemo(() => (creator.data?.places ?? []).filter((p) => !category || p.category === category), [creator.data, category]);
  /** Harita mekanların tümünü çerçeveler: tek mekanda ortalar, birden fazlasında yayılıma göre yakınlaşma seçer. */
  const mapCamera = useMemo(() => {
    if (places.length === 0) return { center: { lat: 41.03, lng: 28.98 }, zoom: 11 };
    // Harita sabit ölçekte açılır (~5 km): tüm mekanların ortası çoğu zaman denize ya da boşluğa düşüyordu.
    // En kalabalık bölge seçilir: ~2,5 km içinde en çok komşusu olan mekanın çevresindekilerin ortası.
    const near = (a: typeof places[number], b: typeof places[number]) => Math.abs(a.location.lat - b.location.lat) < 0.022 && Math.abs(a.location.lng - b.location.lng) < 0.03;
    let best = [places[0]!];
    for (const p of places) {
      const group = places.filter((q) => near(p, q));
      if (group.length > best.length) best = group;
    }
    const center = { lat: best.reduce((n, p) => n + p.location.lat, 0) / best.length, lng: best.reduce((n, p) => n + p.location.lng, 0) / best.length };
    return { center, zoom: 12 };
  }, [places]);

  const topBar = (
    <View style={{ paddingTop: insets.top + spacing.sm, paddingHorizontal: spacing.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <IconButton accessibilityLabel={t('place.back')} onPress={() => router.back()} testID="creator-back">
        <Icon sf="chevron.left" material="arrow-back" size={20} color={colors.textPrimary} />
      </IconButton>
      <IconButton accessibilityLabel={t('place.share')} onPress={() => creator.data && void Share.share({ message: creatorShareMessage(creator.data) }).catch(() => {})}>
        <Icon sf="square.and.arrow.up" material="ios-share" size={20} color={colors.textPrimary} />
      </IconButton>
    </View>
  );

  if (creator.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {topBar}
        {/* İskelet gerçek düzenin şeklinde: avatar + iki satır, takip düğmesi, video şeridi. */}
        <View style={{ padding: spacing.lg, gap: spacing.xl }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
            <SkeletonBlock height={76} width={76} rounded={38} />
            <View style={{ flex: 1, gap: spacing.sm }}>
              <SkeletonBlock height={24} width="70%" />
              <SkeletonBlock height={14} width="45%" />
            </View>
          </View>
          <SkeletonBlock height={44} />
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <SkeletonBlock height={162} width={120} />
            <SkeletonBlock height={162} width={120} />
            <SkeletonBlock height={162} width={120} />
          </View>
        </View>
      </View>
    );
  }
  if (creator.isError || !creator.data) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {topBar}
        <ErrorState message={t('creator.notFound')} retryTitle={t('common.retry')} onRetry={() => creator.refetch()} />
      </View>
    );
  }
  const c = creator.data;
  const followers = c.platformFollowers ? formatCompactCount(c.platformFollowers.count, locale) : null;


  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {topBar}
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.xl, paddingBottom: insets.bottom + spacing.xxxl }} testID="creator-scroll">
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', gap: spacing.lg, alignItems: 'center' }}>
            <CreatorAvatar name={c.displayName} url={c.avatarUrl} size={76} />
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <ThemedText variant="screenTitle" style={{ flexShrink: 1 }} numberOfLines={2}>
                  {c.displayName}
                </ThemedText>
                <DemoBadge compact />
              </View>
              {/* Ad ile kullanıcı adı aynıysa ikinci kez yazılmaz; sayılar tek satırda. */}
              <ThemedText variant="helper" tone="secondary" numberOfLines={1} style={{ fontVariant: ['tabular-nums'] }}>
                {[c.displayName.toLowerCase() === c.handle.toLowerCase() ? null : `@${c.handle}`, followers ? t('creator.followersObserved', { count: followers }) : null, t('saved.placesCount', { count: c.places.length })].filter(Boolean).join(' · ')}
              </ThemedText>
            </View>
          </View>
          {c.bio ? <ThemedText tone="secondary" numberOfLines={4}>{c.bio.text.replace(/\n{2,}/g, '\n').trim()}</ThemedText> : null}
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Button
            title={following ? t('creator.following') : t('creator.follow')}
            variant={following ? 'secondary' : 'primary'}
            size="md"
            onPress={() => {
              hapticCommit();
              following ? unfollow(id) : follow(id);
            }}
            accessibilityLabel={t('creator.followA11y', { name: c.displayName })}
            style={{ flex: 1 }}
            icon={<Icon sf={following ? 'checkmark' : 'plus'} material={following ? 'check' : 'add'} size={16} color={following ? colors.textPrimary : colors.surface} />}
            testID="creator-follow"
          />
        </View>

        <View style={{ gap: spacing.md }}>
          <ThemedText variant="sectionTitle">{t('creator.popularPosts')}</ThemedText>
          {c.posts.length === 0 ? (
            <ThemedText tone="secondary">{t('place.sourcesEmpty')}</ThemedText>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.md }}>
              {c.posts.map((p) => (
                <SourceVideoCard key={p.id} post={p} category={c.categories[0] ?? 'food'} width={120} hideCreator />
              ))}
            </ScrollView>
          )}
        </View>

        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm }}>
            <ThemedText variant="sectionTitle">{t('creator.places')}</ThemedText>
            <ThemedText variant="helper" tone="secondary" style={{ fontVariant: ['tabular-nums'] }}>{places.length}</ThemedText>
          </View>
          <View style={{ height: 240, borderRadius: radius.cardLarge, borderCurve: 'continuous', overflow: 'hidden', borderWidth: 1, borderColor: hairline }}>
            <VenueMap
              key={category ?? 'all'}
              items={places}
              selectedId={selectedPlace}
              onSelect={setSelectedPlace}
              initialCamera={mapCamera}
              onViewportSettled={() => {}}
              bottomInset={0}
              userLocation={null}
            />
          </View>
          {c.categories.length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }} style={{ marginHorizontal: -spacing.lg }} contentInset={{ left: spacing.lg, right: spacing.lg }} contentOffset={{ x: -spacing.lg, y: 0 }}>
              <FilterChip
                label={t('creator.allCategories')}
                selected={category === null}
                onPress={() => setCategory(null)}
                fill={category === null ? colors.primaryAction : colors.surface}
                borderColor={category === null ? colors.primaryAction : hairline}
                textColor={category === null ? colors.background : colors.textPrimary}
              />
              {c.categories.map((cat) => (
                <CategoryChip key={cat} category={cat} selected={category === cat} onPress={(x) => setCategory(category === x ? null : x)} />
              ))}
            </ScrollView>
          ) : null}
          {/* Koleksiyonlardaki aynı fotoğraf kartı: uygulama boyunca mekan tek biçimde görünür. */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
            {places.map((p) => (
              <PlacePhotoCard
                key={p.id}
                item={p}
                width={cardWidth}
                height={Math.round(cardWidth * 1.28)}
                onPress={() => router.push({ pathname: '/places/[id]', params: { id: p.id } })}
                testID={`creator-place-${p.id}`}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
