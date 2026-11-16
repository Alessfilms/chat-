import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { dateKey } from '@/features/dates';

/** Data local atual; atualiza quando o app volta ao primeiro plano. */
export function useToday(): string {
  const [today, setToday] = useState(() => dateKey());
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setToday(dateKey());
    });
    return () => sub.remove();
  }, []);
  return today;
}
