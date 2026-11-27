import { useState } from 'react';
import { Alert, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, hairline, pressedTint, radius, spacing, type } from '@/theme';
import { useT } from '@/hooks/use-t';
import { useCity } from '@/lib/api/hooks';
import { useLibraryStore } from '@/features/library/store';
import { Button } from '@/components/button';
import { addDays, displayPlanTitle, formatPlanDate, localDateInTimezone } from './local-date';
import { hapticCommit, hapticSelection } from '@/lib/haptics';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';

/** "Gününe Ekle" (§21.3): mevcut plana ekle veya yeni plan oluştur; rezervasyon değildir. */
export function AddToPlanSheet({ venueId, createOnly }: { venueId: string | null; createOnly: boolean }) {
  const { t, locale } = useT();
  const router = useRouter();
  const city = useCity();
  const plans = useLibraryStore((s) => s.library.plans);
  const createPlan = useLibraryStore((s) => s.createPlan);
  const addToPlan = useLibraryStore((s) => s.addToPlan);
  const [title, setTitle] = useState('');
  const [creating, setCreating] = useState(createOnly || plans.length === 0);
  const timezone = city.data?.timezone ?? 'Europe/Istanbul';
  const cityId = city.data?.id ?? 'unknown-city';
  const today = localDateInTimezone(timezone);
  // Gün seçimi: bugün ve sonraki altı gün (önceden plan yalnız bugüne açılabiliyordu ve ham ISO tarih yazıyordu).
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const [date, setDate] = useState(today);
  const dayLabel = (iso: string, i: number) => (i === 0 ? t('common.today') : i === 1 ? t('common.tomorrow') : formatPlanDate(iso, locale, 'short'));

  // Eklendi bilgisi bir uyarı kutusuyla yolu kesmez: dokunsal onay ve sayfa kapanır. Yalnız "zaten planda" söylenir.
  const finish = (added: boolean) => {
    if (added) hapticCommit();
    else Alert.alert(t('plans.alreadyIn'));
    router.back();
  };

  const onCreate = () => {
    // Adsız plan: şehir + gün. "Bugün" yazılmaz; ertesi gün yanlış olurdu.
    const plan = createPlan({ title: title.trim() || [city.data?.name, formatPlanDate(date, locale, 'short')].filter(Boolean).join(' · '), cityId, dateLocal: date, timezone });
    if (venueId) finish(addToPlan(plan.id, venueId));
    else { hapticCommit(); router.back(); }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl }} keyboardShouldPersistTaps="handled" testID="plan-sheet">
      <ThemedText variant="sectionTitle">{createOnly ? t('plans.newPlan') : t('sheet.addToPlan')}</ThemedText>
      {!createOnly && plans.length > 0 ? (
        <View style={{ gap: spacing.sm }}>
          {plans.map((p) => (
            <Pressable
              key={p.id}
              accessibilityRole="button"
              accessibilityLabel={`${p.title}, ${formatPlanDate(p.dateLocal, locale)}`}
              onPress={() => venueId && finish(addToPlan(p.id, venueId))}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, paddingHorizontal: spacing.md, borderRadius: radius.cardSmall, borderCurve: 'continuous', borderWidth: 1, borderColor: hairline, backgroundColor: pressed ? pressedTint() : colors.surface })}
              testID={`plan-sheet-plan-${p.id}`}
            >
              <Icon sf="calendar" material="event" size={20} color={colors.primaryAction} weight="regular" />
              <View style={{ flex: 1 }}>
                <ThemedText numberOfLines={1}>{displayPlanTitle(p.title, locale)}</ThemedText>
                <ThemedText variant="caption" tone="secondary" numberOfLines={1}>
                  {formatPlanDate(p.dateLocal, locale)} · {t('plans.stops', { count: p.items.length })}
                </ThemedText>
              </View>
              <Icon sf="plus.circle.fill" material="add-circle" size={22} color={colors.primaryAction} />
            </Pressable>
          ))}
        </View>
      ) : null}
      {creating ? (
        <View style={{ gap: spacing.md }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -spacing.lg }} contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: spacing.lg }} keyboardShouldPersistTaps="handled">
            {days.map((iso, i) => {
              const selected = iso === date;
              return (
                <Pressable key={iso} accessibilityRole="radio" accessibilityState={{ selected }} accessibilityLabel={formatPlanDate(iso, locale)} onPress={() => { hapticSelection(); setDate(iso); }} style={({ pressed }) => ({ height: 40, paddingHorizontal: spacing.lg, borderRadius: 20, justifyContent: 'center', borderWidth: 1, borderColor: selected ? colors.primaryAction : hairline, backgroundColor: selected ? colors.primaryAction : pressed ? pressedTint() : colors.surface })} testID={`plan-sheet-day-${i}`}>
                  <ThemedText variant="bodyStrong" style={{ color: selected ? colors.background : colors.textPrimary }}>{dayLabel(iso, i)}</ThemedText>
                </Pressable>
              );
            })}
          </ScrollView>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder={t('plans.titlePlaceholder')}
            placeholderTextColor={colors.textSecondary}
            maxLength={80}
            returnKeyType="done"
            accessibilityLabel={t('plans.titlePlaceholder')}
            onSubmitEditing={onCreate}
            style={{ minHeight: 48, borderWidth: 1, borderColor: hairline, borderRadius: radius.cardSmall, borderCurve: 'continuous', backgroundColor: colors.surface, paddingHorizontal: spacing.md, fontSize: type.body.fontSize, color: colors.textPrimary }}
            testID="plan-sheet-title"
          />
          <Button title={venueId ? t('plans.createAndAdd') : t('common.create')} onPress={onCreate} testID="plan-sheet-create" />
        </View>
      ) : (
        <Button title={t('plans.newPlan')} variant="secondary" size="md" onPress={() => setCreating(true)} icon={<Icon sf="plus" material="add" size={16} color={colors.textPrimary} />} />
      )}
      {/* Yasal not en altta, küçük: işin önüne geçmez ama kaybolmaz (§21.3). */}
      <ThemedText variant="caption" tone="secondary" style={{ textAlign: 'center' }}>
        {t('plans.noRouteClaim')}
      </ThemedText>
    </ScrollView>
  );
}
