import { useState } from 'react';
import { feedback } from '@/services/feedback';
import type { OptionState } from './OptionTile';

/** Estado compartilhado dos exercícios de múltipla escolha. */
export function useChoice(answer: string, isCorrect: (value: string) => boolean) {
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState<boolean | null>(null);

  const select = (value: string) => {
    if (checked !== null) return;
    feedback.select();
    setSelected(value);
  };

  const check = () => {
    if (!selected) return null;
    const ok = isCorrect(selected);
    setChecked(ok);
    if (ok) feedback.correct();
    else feedback.wrong();
    return ok;
  };

  const stateOf = (value: string): OptionState => {
    if (checked === null) return value === selected ? 'selected' : 'idle';
    if (value === selected) return checked ? 'correct' : 'wrong';
    if (!checked && isCorrect(value)) return 'correct';
    return 'dimmed';
  };

  return { selected, checked, select, check, stateOf, answer };
}
