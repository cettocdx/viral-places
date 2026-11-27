import { useLocalSearchParams } from 'expo-router';
import { VisitsListScreen } from '@/screens/visits-list';

export default function VisitsRoute() {
  const { status } = useLocalSearchParams<{ status: string }>();
  return <VisitsListScreen status={status === 'been' ? 'been' : 'want'} />;
}
