import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import type { IllustrationId } from '@/types/content';
import { colors } from '@/theme';

/** Ilustrações originais e simples para os cartões de vocabulário (viewBox 100×100). */
function Drawing({ id }: { id: IllustrationId }) {
  switch (id) {
    case 'burger':
      return (
        <G>
          <Path d="M18 46 C18 26 82 26 82 46 Z" fill="#F2A541" />
          <Circle cx="38" cy="36" r="1.6" fill="#FFF3D6" /><Circle cx="50" cy="32" r="1.6" fill="#FFF3D6" /><Circle cx="62" cy="37" r="1.6" fill="#FFF3D6" />
          <Path d="M14 50 Q30 44 50 50 Q70 56 86 50 L86 54 L14 54 Z" fill="#8BD14F" />
          <Rect x="16" y="54" width="68" height="11" rx="5.5" fill="#7A3E22" />
          <Path d="M18 65 H82 L76 72 L66 66 L56 72 L46 66 L36 72 L26 66 Z" fill="#FFC400" />
          <Path d="M18 70 H82 C82 80 18 80 18 70 Z" fill="#E59436" />
        </G>
      );
    case 'fries':
      return (
        <G>
          {[30, 38, 46, 54, 62].map((x, i) => (
            <Rect key={x} x={x} y={18 + (i % 2) * 6} width="7" height="40" rx="2" fill="#FFD44D" />
          ))}
          <Path d="M24 42 H76 L70 84 H30 Z" fill="#FF5A5F" />
          <Path d="M24 42 H76 L75 48 H25 Z" fill="#D63E44" />
          <Circle cx="50" cy="63" r="8" fill="#FFFFFF" opacity={0.9} />
        </G>
      );
    case 'soda':
      return (
        <G>
          <Rect x="56" y="8" width="5" height="26" rx="2" fill="#FFFFFF" rotation={12} origin="58, 20" />
          <Path d="M30 28 H70 L65 88 H35 Z" fill="#58C3F4" />
          <Path d="M30 28 H70 L69 38 H31 Z" fill="#FFFFFF" opacity={0.85} />
          <Rect x="26" y="22" width="48" height="8" rx="4" fill="#3BA6D8" />
          <Path d="M38 50 Q50 44 62 50 Q50 58 38 50 Z" fill="#FFFFFF" opacity={0.7} />
        </G>
      );
    case 'water':
      return (
        <G>
          <Path d="M30 22 H70 L66 86 H34 Z" fill="#DDF3FF" opacity={0.25} stroke="#BFE7FB" strokeWidth="3" />
          <Path d="M33 44 H67 L65 84 H35 Z" fill="#58C3F4" />
          <Path d="M38 52 V76" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity={0.6} />
          <Circle cx="56" cy="58" r="3" fill="#FFFFFF" opacity={0.6} /><Circle cx="50" cy="70" r="2" fill="#FFFFFF" opacity={0.6} />
        </G>
      );
    case 'coffee':
    case 'tea':
      return (
        <G>
          <Path d="M38 14 Q32 22 38 30 M50 10 Q44 20 50 30 M62 14 Q56 22 62 30" stroke="#5D646C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <Ellipse cx="50" cy="84" rx="34" ry="6" fill="#2B3239" />
          <Path d="M22 38 H72 V60 C72 74 62 82 47 82 C32 82 22 74 22 60 Z" fill={id === 'tea' ? '#9BD13B' : '#FFFFFF'} />
          <Path d="M72 46 C86 46 86 66 70 66" stroke={id === 'tea' ? '#9BD13B' : '#FFFFFF'} strokeWidth="6" fill="none" />
          <Ellipse cx="47" cy="40" rx="25" ry="5" fill={id === 'tea' ? '#C9A35A' : '#6B3E26'} />
          {id === 'tea' ? <Rect x="58" y="44" width="10" height="12" rx="2" fill="#FFC400" /> : null}
        </G>
      );
    case 'juice':
      return (
        <G>
          <Circle cx="70" cy="30" r="14" fill="#FFA32B" /><Path d="M70 16 V44 M56 30 H84" stroke="#FFD08A" strokeWidth="2" />
          <Rect x="40" y="10" width="5" height="30" rx="2" fill="#FF6B6B" />
          <Path d="M28 30 H62 L58 88 H32 Z" fill="#FFA32B" />
          <Path d="M28 30 H62 L61 40 H29 Z" fill="#FFD08A" />
        </G>
      );
    case 'bill':
      return (
        <G>
          <Path d="M24 10 H76 V90 L68 84 L60 90 L52 84 L44 90 L36 84 L28 90 L24 86 Z" fill="#F4F4F6" />
          {[26, 36, 46].map((y) => <Rect key={y} x="32" y={y} width="26" height="5" rx="2.5" fill="#C9CDD2" />)}
          {[26, 36, 46].map((y) => <Rect key={`p${y}`} x="62" y={y} width="8" height="5" rx="2.5" fill="#C9CDD2" />)}
          <Rect x="32" y="62" width="38" height="3" fill="#C9CDD2" />
          <Rect x="32" y="70" width="16" height="7" rx="3" fill="#9BD13B" /><Rect x="54" y="70" width="16" height="7" rx="3" fill="#9BD13B" />
        </G>
      );
    case 'card':
      return (
        <G>
          <Rect x="12" y="24" width="76" height="52" rx="9" fill="#347DF0" />
          <Rect x="12" y="36" width="76" height="10" fill="#1F4FA3" />
          <Rect x="20" y="54" width="14" height="10" rx="2" fill="#FFC400" />
          <Rect x="40" y="58" width="36" height="5" rx="2.5" fill="#FFFFFF" opacity={0.6} />
        </G>
      );
    case 'togo':
      return (
        <G>
          <Rect x="30" y="18" width="40" height="10" rx="4" fill="#5D646C" />
          <Path d="M32 28 H68 L63 88 H37 Z" fill="#E9D3B4" />
          <Rect x="34" y="46" width="32" height="18" rx="2" fill="#FFA32B" />
          <Path d="M44 55 H56" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </G>
      );
    case 'wave':
      return (
        <G>
          <Path d="M20 30 Q14 40 20 50 M14 24 Q4 40 14 56" stroke="#FFC400" strokeWidth="3" strokeLinecap="round" fill="none" />
          <Path d="M40 86 C28 80 26 62 32 52 L36 30 C37 25 44 25 44 31 L44 46 L46 20 C47 14 55 14 55 20 L55 44 L58 22 C59 16 67 17 66 23 L64 46 L69 32 C71 27 78 29 76 35 L70 62 C66 80 56 90 40 86 Z" fill="#F1C29C" />
        </G>
      );
    case 'sun':
      return (
        <G>
          {Array.from({ length: 8 }, (_, i) => (
            <Rect key={i} x="47" y="6" width="6" height="16" rx="3" fill="#FFC400" rotation={i * 45} origin="50, 50" />
          ))}
          <Circle cx="50" cy="50" r="22" fill="#FFC400" />
          <Circle cx="42" cy="48" r="2.5" fill="#7A4A00" /><Circle cx="58" cy="48" r="2.5" fill="#7A4A00" />
          <Path d="M43 56 Q50 62 57 56" stroke="#7A4A00" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </G>
      );
    case 'moon':
      return (
        <G>
          <Path d="M60 14 C38 18 26 42 36 64 C46 84 72 88 86 74 C64 76 48 58 52 38 C54 28 58 20 60 14 Z" fill="#FFE07A" />
          <Circle cx="22" cy="24" r="3" fill="#FFFFFF" /><Circle cx="78" cy="22" r="2" fill="#FFFFFF" /><Circle cx="20" cy="70" r="2" fill="#FFFFFF" />
        </G>
      );
    case 'heart':
      return <Path d="M50 84 C20 64 12 46 18 32 C24 18 42 16 50 30 C58 16 76 18 82 32 C88 46 80 64 50 84 Z" fill="#FF6B6B" />;
    case 'globe':
      return (
        <G>
          <Circle cx="50" cy="50" r="36" fill="#58C3F4" />
          <Path d="M30 30 C38 26 46 32 44 40 C42 48 32 46 30 54 C28 60 24 58 20 52 C18 42 22 34 30 30 Z" fill="#9BD13B" />
          <Path d="M58 22 C68 24 78 32 82 44 C76 46 70 42 66 48 C62 54 70 62 64 70 C58 76 52 70 54 60 C56 50 48 46 52 36 C54 30 56 26 58 22 Z" fill="#9BD13B" />
        </G>
      );
    case 'city':
    case 'hotel':
      return (
        <G>
          <Rect x="16" y="40" width="22" height="48" rx="3" fill="#347DF0" />
          <Rect x="40" y="16" width="26" height="72" rx="3" fill={id === 'hotel' ? '#FFA32B' : '#58C3F4'} />
          <Rect x="68" y="50" width="18" height="38" rx="3" fill="#9BD13B" />
          {[24, 36, 48, 60, 72].map((y) => (
            <G key={y}>
              <Rect x="45" y={y} width="6" height="6" rx="1.5" fill="#FFFFFF" opacity={0.8} />
              <Rect x="55" y={y} width="6" height="6" rx="1.5" fill="#FFFFFF" opacity={0.8} />
            </G>
          ))}
          {id === 'hotel' ? <SvgText x="53" y="13" fontSize="10" fontFamily="Fredoka_700Bold" fontWeight="bold" fill="#FFFFFF" textAnchor="middle">HOTEL</SvgText> : null}
        </G>
      );
    case 'name':
      return (
        <G>
          <Rect x="14" y="26" width="72" height="50" rx="10" fill="#FF6B6B" />
          <Rect x="14" y="26" width="72" height="16" rx="8" fill="#D94A4F" />
          <SvgText x="50" y="38" fontSize="10" fontFamily="Fredoka_700Bold" fontWeight="bold" fill="#FFFFFF" textAnchor="middle">HELLO</SvgText>
          <Rect x="20" y="46" width="60" height="24" rx="4" fill="#FFFFFF" />
          <Path d="M28 60 Q36 50 42 60 T56 58 T70 60" stroke="#347DF0" strokeWidth="3" strokeLinecap="round" fill="none" />
        </G>
      );
    case 'friend':
      return (
        <G>
          <Circle cx="36" cy="38" r="13" fill="#F1C29C" /><Circle cx="64" cy="38" r="13" fill="#9A6440" />
          <Path d="M14 84 C14 64 24 56 36 56 C48 56 52 64 52 84 Z" fill="#58C3F4" />
          <Path d="M48 84 C48 64 52 56 64 56 C76 56 86 64 86 84 Z" fill="#FFC400" />
          <Path d="M44 22 C50 16 54 16 58 20" stroke="#FF6B6B" strokeWidth="4" strokeLinecap="round" fill="none" />
        </G>
      );
    case 'star':
      return <Path d="M50 10 L61 36 L89 38 L67 56 L74 84 L50 69 L26 84 L33 56 L11 38 L39 36 Z" fill="#FFC400" stroke="#FFC400" strokeWidth="4" strokeLinejoin="round" />;
    case 'bus':
      return (
        <G>
          <Rect x="14" y="20" width="72" height="56" rx="12" fill="#FFC400" />
          <Rect x="20" y="28" width="60" height="22" rx="5" fill="#BFE7FB" />
          <Path d="M50 28 V50" stroke="#FFC400" strokeWidth="3" />
          <Rect x="14" y="58" width="72" height="5" fill="#E0A800" />
          <Circle cx="30" cy="78" r="8" fill="#2B3239" /><Circle cx="70" cy="78" r="8" fill="#2B3239" />
          <Circle cx="22" cy="68" r="3" fill="#FFFFFF" /><Circle cx="78" cy="68" r="3" fill="#FFFFFF" />
        </G>
      );
    case 'taxi':
      return (
        <G>
          <Rect x="40" y="18" width="20" height="8" rx="2" fill="#2B3239" />
          <Path d="M24 44 L32 28 H68 L76 44 Z" fill="#FFC400" />
          <Path d="M34 42 L38 32 H48 V42 Z M52 42 V32 H62 L66 42 Z" fill="#BFE7FB" />
          <Rect x="12" y="42" width="76" height="24" rx="8" fill="#FFC400" />
          <Path d="M12 52 H88" stroke="#2B3239" strokeWidth="3" strokeDasharray="5 5" />
          <Circle cx="30" cy="68" r="8" fill="#2B3239" /><Circle cx="70" cy="68" r="8" fill="#2B3239" />
        </G>
      );
    case 'ticket':
      return (
        <G rotation={-10} origin="50, 50">
          <Path d="M12 30 H88 V42 C82 42 82 58 88 58 V70 H12 V58 C18 58 18 42 12 42 Z" fill="#FF6B6B" />
          <Path d="M66 32 V68" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="4 4" />
          <Rect x="22" y="42" width="36" height="6" rx="3" fill="#FFFFFF" />
          <Rect x="22" y="52" width="24" height="6" rx="3" fill="#FFFFFF" opacity={0.7} />
        </G>
      );
    case 'map':
      return (
        <G>
          <Path d="M12 24 L36 16 L64 24 L88 16 V76 L64 84 L36 76 L12 84 Z" fill="#9BD13B" />
          <Path d="M36 16 V76 M64 24 V84" stroke="#6E9A22" strokeWidth="2" />
          <Path d="M20 64 Q34 48 48 56 T76 36" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="4 5" fill="none" />
          <Path d="M76 26 C70 26 68 31 70 35 L76 44 L82 35 C84 31 82 26 76 26 Z" fill="#FF6B6B" />
        </G>
      );
    case 'station':
      return (
        <G>
          <Rect x="22" y="16" width="56" height="58" rx="14" fill="#347DF0" />
          <Rect x="30" y="24" width="40" height="22" rx="5" fill="#BFE7FB" />
          <Circle cx="36" cy="60" r="5" fill="#FFC400" /><Circle cx="64" cy="60" r="5" fill="#FFC400" />
          <Path d="M30 74 L22 88 M70 74 L78 88" stroke="#5D646C" strokeWidth="5" strokeLinecap="round" />
          <Path d="M14 88 H86" stroke="#5D646C" strokeWidth="4" strokeLinecap="round" />
        </G>
      );
    case 'left':
    case 'right':
    case 'straight': {
      const rot = id === 'left' ? -90 : id === 'right' ? 90 : 0;
      return (
        <G>
          <Rect x="14" y="14" width="72" height="72" rx="18" fill="#347DF0" />
          <G rotation={rot} origin="50, 50">
            <Path d="M50 22 L72 46 H58 V78 H42 V46 H28 Z" fill="#FFFFFF" />
          </G>
        </G>
      );
    }
    case 'help':
      return (
        <G>
          <Circle cx="50" cy="50" r="34" fill="#FF6B6B" />
          <Circle cx="50" cy="50" r="17" fill={colors.bg2} />
          {[45, 135, 225, 315].map((r) => (
            <Rect key={r} x="44" y="14" width="12" height="18" fill="#FFFFFF" rotation={r} origin="50, 50" />
          ))}
        </G>
      );
    case 'chat':
    default:
      return (
        <G>
          <Path d="M14 22 C14 17 18 14 22 14 H66 C70 14 74 17 74 22 V48 C74 53 70 56 66 56 H40 L26 68 V56 H22 C18 56 14 53 14 48 Z" fill="#58C3F4" />
          <Path d="M40 62 H78 C82 62 86 65 86 70 V80 C86 85 82 88 78 88 H76 V96 L66 88 H40 C36 88 32 85 32 80 V70" fill="#FFA32B" />
          <SvgText x="44" y="42" fontSize="16" fontFamily="Fredoka_700Bold" fontWeight="bold" fill="#FFFFFF" textAnchor="middle">Hi!</SvgText>
        </G>
      );
  }
}

export function WordIllustration({ id, size = 120 }: { id?: IllustrationId; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Drawing id={id ?? 'chat'} />
    </Svg>
  );
}
