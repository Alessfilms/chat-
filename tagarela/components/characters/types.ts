export type Expression = 'neutral' | 'happy' | 'sad' | 'surprised' | 'celebrate';

export interface CharacterProps {
  expression?: Expression;
  /** Boca animada enquanto o personagem "fala" (sincronizado com o TTS). */
  talking?: boolean;
  /** Largura em pt. A altura segue a proporção do personagem. */
  size?: number;
  /** Atraso da animação de entrada (ms). */
  enterDelay?: number;
}

export type HairStyle = 'bob' | 'quiff' | 'long';

export interface HumanLook {
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: HairStyle;
  top: string;
  topShade: string;
  pants: string;
  shoes: string;
  accessory?: { kind: 'headband' | 'apron' | 'beanie'; color: string };
}
