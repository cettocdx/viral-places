import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useMemo } from 'react';
import { Stack, useRouter } from 'expo-router';
import { colors, mapTheme, spacing } from '@/theme';
import { detailHeader } from '@/lib/detail-header';
import { useT } from '@/hooks/use-t';
import { usePlacesByIds } from '@/lib/api/hooks';
import { useVisitsStore, type VisitStatus } from '@/features/visits/store';
import { cancelWantReminder } from '@/lib/reminders';
import { hapticSelection } from '@/lib/haptics';
import { Icon } from '@/components/icon';
import { PlacePhotoCard } from '@/components/place-photo-card';
import { EmptyState, ErrorState, LoadingState } from '@/components/state-views';

/**
 * "Gideceğim" / "Gittim" listesi: akışta bırakılan izlerin evi (25.11.2026). Önceden işaret yalnız akıştaki düğmede
 * görünüyordu; kullanıcı gitmek istediği yerlere geri dönemiyordu. En yeni iz en üstte; veriler cihazda.
 */
export function VisitsListScreen({ status }: { status: VisitStatus }) {
  const { t } = useT();
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const visits = useVisitsStore((s) => s.visits);
  const setVisit = useVisitsStore((s) => s.setVisit);
  const ids = useMemo(
    () => Object.entries(visits).filter(([, v]) => v.status === status).sort((a, b) => b[1].at.localeCompare(a[1].at)).map(([id]) => id),
    [visits, status],
  );
  const places = usePlacesByIds(ids);
  const cardWidth = Math.floor((screenWidth - spacing.lg * 2 - spacing.md) / 2);
  const title = t(status === 'want' ? 'reels.want' : 'reels.been');
  const remove = (id: string) => {
    hapticSelection();
    setVisit(id, null);
    void cancelWantReminder(id);
  };
  // Elde olanlar hemen çizilir; liste değişince (bir iz kaldırılınca) yeniden yüklenirken ekran boşalmaz.
  const byId = new Map((places.data ?? []).map((p) => [p.id, p] as const));
  const shown = ids.map((id) => byId.get(id)).filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={detailHeader(title)} />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl * 2 }} testID={`visits-${status}`}>
        {ids.length > 0 ? (
          <View style={{ flexDirection: 'row' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: mapTheme.paper }}>
              <Icon sf={status === 'want' ? 'flag.fill' : 'checkmark.circle.fill'} material={status === 'want' ? 'flag' : 'check-circle'} size={12} color={mapTheme.ink} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: mapTheme.ink }}>{t('saved.placesCount', { count: ids.length })}</Text>
            </View>
          </View>
        ) : null}
        {ids.length === 0 ? (
          <EmptyState title={t(status === 'want' ? 'visits.wantEmpty' : 'visits.beenEmpty')} hint={t('visits.emptyHint')} />
        ) : shown.length === 0 && places.isLoading ? (
          <LoadingState />
        ) : shown.length === 0 && places.isError ? (
          <ErrorState message={t('common.error')} retryTitle={t('common.retry')} onRetry={() => places.refetch()} />
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
            {shown.map((p) => (
              <PlacePhotoCard
                key={p.id}
                item={p}
                width={cardWidth}
                height={Math.round(cardWidth * 1.28)}
                onPress={() => router.push({ pathname: '/places/[id]', params: { id: p.id } })}
                testID={`visit-place-${p.id}`}
                accessory={
                  <Pressable accessibilityRole="button" accessibilityLabel={t('visits.remove')} onPress={() => remove(p.id)} hitSlop={8} style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon sf="xmark" material="close" size={12} color={mapTheme.paper} />
                  </Pressable>
                }
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
