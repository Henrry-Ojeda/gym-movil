import { createContext, useContext, useState } from 'react';
import { useColorScheme } from 'react-native';

const LIME = '#b4ff39';

const DarkTheme = {
  name: 'dark',
  colors: {
    background: '#000000',
    card: '#111111',
    text: '#ffffff',
    textSecondary: '#666666',
    border: '#222222',
    icon: '#ffffff',
    iconBg: '#0a0a0a',
    lime: LIME,
    tint: LIME,
    tabBar: '#1a1a1a',
    statusBar: 'light',
    cardBorder: '#222222',
  }
};

const LightTheme = {
  name: 'light',
  colors: {
    background: '#f2f2f7',
    card: '#ffffff',
    text: '#000000',
    textSecondary: '#666666',
    border: '#d1d1d6',
    icon: '#000000',
    iconBg: '#f2f2f7',
    lime: '#7aba00', // A darker lime for better contrast on white
    tint: '#000000',
    tabBar: '#ffffff',
    statusBar: 'dark',
    cardBorder: '#e5e5ea',
  }
};

type ThemeType = typeof DarkTheme;

interface ThemeContextType {
  theme: ThemeType;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: DarkTheme,
  isDark: true,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [isDark, setIsDark] = useState(true); // Default to Dark mode

  // You can modify this to sync with system preference initially
  // useEffect(() => {
  //   setIsDark(systemScheme === 'dark');
  // }, [systemScheme]);

  const toggleTheme = () => {
    setIsDark(prev => !prev);
  };

  const theme = isDark ? DarkTheme : LightTheme;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
