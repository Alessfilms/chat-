import React from 'react';
import type { CharacterId } from '@/types/content';
import { HumanCharacter } from './HumanCharacter';
import { Mascot } from './Mascot';
import { LOOKS } from './looks';
import type { CharacterProps } from './types';

/**
 * Ponto único para renderizar qualquer personagem. Para usar arte final
 * (PNG, SVG exportado ou Rive), troque a implementação por id aqui.
 * `size` é a largura; humanos têm altura 1.5×, o mascote é quadrado.
 */
export function CharacterAvatar({ id, ...props }: CharacterProps & { id: CharacterId }) {
  if (id === 'piu') return <Mascot {...props} />;
  return <HumanCharacter look={LOOKS[id]} {...props} />;
}

export function characterHeight(id: CharacterId, width: number) {
  return id === 'piu' ? width : width * 1.5;
}
