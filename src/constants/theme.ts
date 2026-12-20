import { Platform, PressableStateCallbackType, useWindowDimensions } from 'react-native';

export function isHovered(state: PressableStateCallbackType): boolean {
  return (
    Boolean((state as PressableStateCallbackType & { hovered?: boolean }).hovered) ||
    state.pressed
  );
}

export const COLORS = {
  bg: '#FCFBF9',
  surfaceSand: '#EFE9E1',
  surfaceSandLight: '#F4EFE8',
  surfacePhoto: '#EAE3DA',
  burgundy: '#5D242E',
  burgundyDark: '#4B1C24',
  ink: '#2A2220',
  inkMuted: '#6E645F',
  inkSubtle: '#8D827C',
  border: '#E5DDD4',
  borderStrong: '#CFC5BA',
  white: '#FFFFFF',
  star: '#2A2220',
} as const;

export const FONTS = {
  serifLight: 'CormorantGaramond_300Light',
  serif: 'CormorantGaramond_400Regular',
  serifMedium: 'CormorantGaramond_500Medium',
  serifItalic: 'CormorantGaramond_400Regular_Italic',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
} as const;

export const MAX_CONTENT_WIDTH = 1312;

export function useResponsiveLayout() {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1080;
  const isDesktop = width >= 1080;

  const horizontalPadding = isMobile ? 20 : isTablet ? 36 : 64;
  const productColumns = isMobile ? 2 : isTablet ? 3 : 4;
  const categoryColumns = isMobile ? 1 : 3;

  return {
    width,
    isMobile,
    isTablet,
    isDesktop,
    horizontalPadding,
    productColumns,
    categoryColumns,
    isWeb: Platform.OS === 'web',
  };
}
