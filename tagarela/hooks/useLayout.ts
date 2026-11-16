import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BASE_W = 390;
const BASE_H = 844;

/**
 * Métricas responsivas. `s` escala elementos pela largura (limitada) e `vs`
 * pela altura útil — assim a composição mantém as proporções das referências
 * do iPhone SE ao Pro Max.
 */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const usableH = height - insets.top - insets.bottom;
  const contentW = Math.min(width, 520);
  const s = Math.min(1.15, Math.max(0.82, contentW / BASE_W));
  const vs = Math.min(1.12, Math.max(0.72, usableH / (BASE_H - 47 - 34)));
  const compact = usableH < 640;
  return {
    width,
    height,
    contentW,
    usableH,
    insets,
    compact,
    s: (n: number) => Math.round(n * s),
    vs: (n: number) => Math.round(n * vs),
    /** fonte: escala suave, nunca abaixo de 88% */
    fs: (n: number) => Math.round(n * Math.max(0.88, Math.min(s, vs + 0.12))),
    gutter: Math.round(Math.max(20, Math.min(32, width * 0.075))),
  };
}
