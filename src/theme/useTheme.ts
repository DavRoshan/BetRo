import { useColorScheme } from 'react-native';
import { useAppSelector } from '../store';
import { darkColors, lightColors, ThemeColors } from './colors';
import { ThemeMode } from '../store/slices/settingsSlice';

export const useTheme = (): {
  colors: ThemeColors;
  isDark: boolean;
  themeMode: ThemeMode;
} => {
  const themeMode = useAppSelector(state => state.settings.theme);
  const systemScheme = useColorScheme();
  const isDark =
    themeMode === 'system' ? systemScheme !== 'light' : themeMode === 'dark';

  return {
    colors: isDark ? darkColors : lightColors,
    isDark,
    themeMode,
  };
};

export default useTheme;
