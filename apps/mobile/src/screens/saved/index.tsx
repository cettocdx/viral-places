import { useState } from 'react';
import { Alert, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { Icon } from '@/components/icon';
import { mapTheme } from '@/theme';
import { Segmented } from '@/components/segmented';
import { spacing } from '@/theme';
import { useT } from '@/hooks/use-t';
import { useLibraryStore } from '@/features/library/store';
import { CoverCard } from '@/components/cover-card';
import { DemoBanner } from '@/components/demo-badge';
import { EmptyState } from '@/components/state-views';
import { displayPlanTitle, formatPlanDate } from '@/screens/sheets/local-date';
import { useVisitsStore } from '@/features/visits/store';

/**
 * Kaydedilenler (§7.5): Koleksiyonlar | Planlar — gece baskısı segment seçicisi (ADR-025).
 * Başlık native büyük başlıklı navigasyon çubuğundan gelir; içerik altına kayar.
 */
export function SavedScreen() {
  const { t, locale } = useT();
  const router = useRouter();
  const [seg, setSeg] = useState(0);
  const library = useLibraryStore((s) => s.library);
  const deleteCollection = useLibraryStore((s) => s.deleteCollection);
  const undoDelete = useLibraryStore((s) => s.undoDelete);
  const deletePlan = useLibraryStore((s) => s.deletePlan);
  // Akışta bırakılan izler (Gideceğim / Gittim) burada iki hazır liste olarak yaşar; boşken kart çizilmez.
  const visits = useVisitsStore((s) => s.visits);
  const visitLists = (['want', 'been'] as const).map((status) => {
    const entries = Object.entries(visits).filter(([, v]) => v.status === status).sort((a, b) => b[1].at.localeCompare(a[1].at));
    return { status, count: entries.length, coverId: entries[0]?.[0] ?? null };
  }).filter((l) => l.count > 0);

  const onDeleteCollection = (id: string, title: string) => {
    Alert.alert(t('saved.delete'), title, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('saved.delete'),
        style: 'destructive',
        onPress: () => {
          deleteCollection(id);
          Alert.alert(t('saved.deleted'), '', [{ text: t('saved.undo'), onPress: undoDelete }, { text: t('common.done') }]);
        },
      },
    ]);
  };

  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.floor((screenWidth - spacing.lg * 2 - spacing.md) / 2);

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl }} testID="saved-scroll">
      {/* iOS kalıbı: "yeni" eylemi gezinme çubuğunun sağında (kesikli kart kaldırıldı, 29.10.2026). */}
      <Stack.Screen options={{ headerRight: () => (
        <Pressable accessibilityRole="button" accessibilityLabel={seg === 0 ? t('saved.newCollection') : t('plans.newPlan')} hitSlop={10} onPress={() => router.push(seg === 0 ? { pathname: '/save-to-collection', params: { createOnly: '1' } } : { pathname: '/add-to-plan', params: { createOnly: '1' } })} testID={seg === 0 ? 'saved-new-collection' : 'plans-new'}>
          <Icon sf="plus" material="add" size={20} color={mapTheme.paper} weight="semibold" />
        </Pressable>
      ) }} />
      <DemoBanner />
      <Segmented values={[t('saved.collections'), t('saved.plans')]} index={seg} onChange={setSeg} testID="saved-segment" />

      {seg === 0 ? (
        // Gece baskısı (ADR-021): koleksiyonlar kapak fotoğraflı iki sütunlu kartlar; "yeni" kartı aynı ızgarada.
        library.collections.length === 0 && visitLists.length === 0 ? (
          <EmptyState title={t('saved.empty')} hint={t('saved.emptyHint')} testID="saved-empty" />
        ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
          {visitLists.map((l) => (
            <CoverCard
              key={l.status}
              venueId={l.coverId}
              title={t(l.status === 'want' ? 'reels.want' : 'reels.been')}
              subtitle={t('saved.placesCount', { count: l.count })}
              icon={l.status === 'want' ? { sf: 'flag.fill', material: 'flag' } : { sf: 'checkmark.circle.fill', material: 'check-circle' }}
              badgeColor={l.status === 'want' ? '#FFD166' : '#7BE495'}
              width={cardWidth}
              onPress={() => router.push({ pathname: '/visits/[status]', params: { status: l.status } })}
              accessibilityLabel={`${t(l.status === 'want' ? 'reels.want' : 'reels.been')}, ${t('saved.placesCount', { count: l.count })}`}
              testID={`visits-card-${l.status}`}
            />
          ))}
          {library.collections.map((c) => {
            const saves = library.saves.filter((s) => s.collectionId === c.id);
            return (
              <CoverCard
                key={c.id}
                venueId={saves[0]?.venueId ?? null}
                title={c.title}
                subtitle={t('saved.placesCount', { count: saves.length })}
                icon={{ sf: 'bookmark.fill', material: 'bookmark' }}
                width={cardWidth}
                onPress={() => router.push({ pathname: '/collections/[id]', params: { id: c.id } })}
                onLongPress={() => onDeleteCollection(c.id, c.title)}
                accessibilityLabel={`${c.title}, ${t('saved.placesCount', { count: saves.length })}`}
                testID={`collection-${c.id}`}
              />
            );
          })}
        </View>
        )
      ) : library.plans.length === 0 ? (
        <EmptyState title={t('plans.empty')} hint={t('plans.emptyHint')} testID="plans-empty" />
      ) : (
        // Planlar da kapak kartları: kapak ilk durağın kaynak görseli (ADR-021).
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
          {library.plans.map((p) => (
            <CoverCard
              key={p.id}
              venueId={p.items[0]?.venueId ?? null}
              title={displayPlanTitle(p.title, locale)}
              subtitle={`${formatPlanDate(p.dateLocal, locale, 'short')} · ${t('plans.stops', { count: p.items.length })}`}
              icon={{ sf: 'calendar', material: 'event' }}
              width={cardWidth}
              onPress={() => router.push({ pathname: '/plans/[id]', params: { id: p.id } })}
              onLongPress={() => Alert.alert(t('saved.delete'), p.title, [{ text: t('common.cancel'), style: 'cancel' }, { text: t('saved.delete'), style: 'destructive', onPress: () => deletePlan(p.id) }])}
              accessibilityLabel={`${p.title}, ${t('plans.stops', { count: p.items.length })}`}
              testID={`plan-${p.id}`}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}
