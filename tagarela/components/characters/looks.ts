import type { HumanLook } from './types';

/**
 * Visual de cada personagem original. Para trocar por arte final (PNG/SVG/Rive),
 * basta substituir o componente renderizado em `CharacterAvatar`.
 */
export const LOOKS: Record<'lia' | 'davi' | 'noa', HumanLook> = {
  lia: {
    skin: '#9A6440',
    skinShade: '#7E4E31',
    hair: '#3A2236',
    hairStyle: 'bob',
    top: '#FFC400',
    topShade: '#E0A800',
    pants: '#347DF0',
    shoes: '#F4F4F6',
    accessory: { kind: 'headband', color: '#FF6B6B' },
  },
  davi: {
    skin: '#F1C29C',
    skinShade: '#D9A47C',
    hair: '#3B2A20',
    hairStyle: 'quiff',
    top: '#F4F4F6',
    topShade: '#D2D5DA',
    pants: '#2D3A4A',
    shoes: '#8A5A3B',
    accessory: { kind: 'apron', color: '#FFA32B' },
  },
  noa: {
    skin: '#C98B5E',
    skinShade: '#AE7248',
    hair: '#E0703A',
    hairStyle: 'long',
    top: '#58C3F4',
    topShade: '#3BA6D8',
    pants: '#3B3F6B',
    shoes: '#FFFFFF',
    accessory: { kind: 'beanie', color: '#9BD13B' },
  },
};

export const CHARACTER_NAMES: Record<'lia' | 'davi' | 'noa' | 'piu', string> = {
  lia: 'Lia',
  davi: 'Davi',
  noa: 'Noa',
  piu: 'Piu',
};
