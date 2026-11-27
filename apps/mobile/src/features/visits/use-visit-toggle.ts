import { useT } from '@/hooks/use-t';
import { hapticSelection } from '@/lib/haptics';
import { cancelWantReminder, scheduleWantReminder } from '@/lib/reminders';
import { track } from '@/lib/telemetry';
import { useVisit, useVisitsStore, type VisitStatus } from './store';

/**
 * "Gideceğim" / "Gittim" işareti — akışta ve mekan sayfasında aynı davranış: dokununca açılır, tekrar dokununca
 * kalkar; "Gideceğim" yerel hatırlatmayı kurar, diğer her durum iptal eder.
 */
export function useVisitToggle(venue: { id: string; name: string }, origin: 'feed' | 'place') {
  const { t } = useT();
  const visit = useVisit(venue.id);
  const setVisit = useVisitsStore((st) => st.setVisit);
  const toggle = (status: VisitStatus) => {
    hapticSelection();
    const on = visit !== status;
    track(`${origin}.${status}`, { on });
    setVisit(venue.id, on ? status : null);
    if (on && status === 'want') void scheduleWantReminder(venue, { title: t('reminder.title', { name: venue.name }), body: t('reminder.body') });
    else void cancelWantReminder(venue.id);
  };
  return { visit, toggle };
}
