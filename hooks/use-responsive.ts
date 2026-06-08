import { useState, useEffect } from 'react';
import { Dimensions, Platform } from 'react-native';

export type BreakpointKey = 'mobile' | 'tablet' | 'desktop';

const BREAKPOINTS = {
  tablet: 768,
  desktop: 1024,
};

function getBreakpoint(width: number): BreakpointKey {
  if (width >= BREAKPOINTS.desktop) return 'desktop';
  if (width >= BREAKPOINTS.tablet) return 'tablet';
  return 'mobile';
}

export function useResponsive() {
  const [dimensions, setDimensions] = useState(() => Dimensions.get('window'));

  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => sub.remove();
  }, []);

  const breakpoint = getBreakpoint(dimensions.width);
  const isWeb = Platform.OS === 'web';
  const isMobile = breakpoint === 'mobile';
  const isTablet = breakpoint === 'tablet';
  const isDesktop = breakpoint === 'desktop';
  const isWide = isTablet || isDesktop; // tablet ou desktop

  return {
    width: dimensions.width,
    height: dimensions.height,
    breakpoint,
    isWeb,
    isMobile,
    isTablet,
    isDesktop,
    isWide,
    /** Número de colunas sugerido para grids */
    columns: isDesktop ? 3 : isTablet ? 2 : 1,
    /** Padding lateral responsivo */
    sidePadding: isDesktop ? 48 : isTablet ? 32 : 16,
    /** Largura máxima do conteúdo central */
    maxContentWidth: isDesktop ? 1200 : isTablet ? 900 : undefined,
  };
}
