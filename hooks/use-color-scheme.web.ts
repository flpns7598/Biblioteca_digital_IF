import { useThemeContext } from "@/lib/theme-provider";

/**
 * Web version: returns the current color scheme and a setter to change it.
 * Usage: const { colorScheme, setColorScheme } = useColorScheme();
 */
export function useColorScheme() {
  return useThemeContext();
}
