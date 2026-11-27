import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { categoryColor, colors, hairline, pressedTint, radius, spacing } from '@/theme';
import { detailHeader } from '@/lib/detail-header';
import { useT } from '@/hooks/use-t';
import { useLibraryStore } from '@/features/library/store';
import { useVisitsStore } from '@/features/visits/store';
import { cancelWantReminder } from '@/lib/reminders';
import { hapticCommit } from '@/lib/haptics';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';

export function PrivacyScreen() {
  const { t } = useT();
  const clearAll = useLibraryStore((s) => s.clearAll);
  const clearVisits = useVisitsStore((s) => s.clearVisits);
  const [cleared, setCleared] = useState(false);
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={detailHeader(t('privacy.title'))} />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl * 2 }} testID="privacy-scroll">
        {/* Üç somut söz, her biri kendi satırında (tek paragraf yerine): ne toplanmaz, ne nerede durur, ne ölçülür. */}
        <View style={{ backgroundColor: colors.surface, borderRadius: radius.cardLarge, borderCurve: 'continuous', borderWidth: 1, borderColor: hairline, overflow: 'hidden' }}>
          {([
            { sf: 'location.slash.fill', material: 'location-off', tint: categoryColor('culture'), title: t('privacy.locationTitle'), body: t('privacy.locationBody') },
            { sf: 'iphone', material: 'smartphone', tint: categoryColor('food'), title: t('privacy.deviceTitle'), body: t('privacy.deviceBody') },
            { sf: 'chart.bar.fill', material: 'bar-chart', tint: categoryColor('nightlife'), title: t('privacy.analyticsTitle'), body: t('privacy.analyticsBody') },
          ] as const).map((x, i, all) => (
            <View key={x.sf} style={{ flexDirection: 'row', gap: spacing.md, padding: spacing.lg, borderBottomWidth: i === all.length - 1 ? 0 : 1, borderBottomColor: hairline }}>
              <View style={{ width: 30, height: 30, borderRadius: 8, borderCurve: 'continuous', backgroundColor: x.tint, alignItems: 'center', justifyContent: 'center' }}>
                <Icon sf={x.sf} material={x.material as never} size={15} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <ThemedText variant="bodyStrong">{x.title}</ThemedText>
                <ThemedText variant="helper" tone="secondary">{x.body}</ThemedText>
              </View>
            </View>
          ))}
        </View>
        <View style={{ gap: spacing.sm }}>
          {/* Yıkıcı eylem iOS Ayarlar kalıbında: gruplu hücrede kırmızı yazı, altında ne olacağını söyleyen dipnot. */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('privacy.clearLocal')}
            onPress={() =>
              Alert.alert(t('privacy.clearLocal'), t('privacy.clearLocalConfirm'), [
                { text: t('common.cancel'), style: 'cancel' },
                { text: t('saved.delete'), style: 'destructive', onPress: () => {
                  for (const id of Object.keys(useVisitsStore.getState().visits)) void cancelWantReminder(id);
                  clearVisits();
                  clearAll();
                  hapticCommit();
                  setCleared(true);
                } },
              ])
            }
            style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', alignItems: 'center', borderRadius: radius.cardLarge, borderCurve: 'continuous', borderWidth: 1, borderColor: hairline, backgroundColor: pressed ? pressedTint() : colors.surface })}
            testID="privacy-clear"
          >
            <Text style={{ fontSize: 17, color: '#FF453A' }}>{t('privacy.clearLocal')}</Text>
          </Pressable>
          <ThemedText variant="caption" tone="secondary" style={{ paddingHorizontal: spacing.lg }}>
            {cleared ? t('privacy.cleared') : t('privacy.clearLocalConfirm')}
          </ThemedText>
        </View>
      </ScrollView>
    </View>
  );
}
