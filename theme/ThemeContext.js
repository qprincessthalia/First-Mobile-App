// React tools: createContext (shared data), useContext (read it), useEffect (run side effects),
// useMemo (cache a computed value), useState (component memory)
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
// Simple key-value storage that survives app restarts
import AsyncStorage from '@react-native-async-storage/async-storage';

// The key under which we save the dark-mode setting
const THEME_KEY = 'settings:isDark';

// Color palette for light mode
export const lightColors = {
  background: '#FFFDF4', // screen background (cream)
  surface: '#FFFFFF', // cards and headers
  surfaceAlt: '#FFF4E4', // inputs and inner boxes
  border: '#1F1B18', // outlines
  primary: '#FFA7A0', // main accent (buttons)
  gold: '#75B5D9', // secondary accent (titles, lines)
  text: '#1F1B18', // main text
  muted: '#827A70', // less important text
  onPrimary: '#1F1B18', // text drawn on top of the primary color
  done: '#A6D6BE', // completed status color
  pending: '#FFC67C', // pending status color
  danger: '#F08078', // errors / delete / overdue
  iconBg: '#DCE8C9', // circle behind menu icons
  overlay: 'rgba(31, 27, 24, 0.35)', // dimmed background behind modals
  shadow: '#1F1B18', // shadow color
};

// Color palette for dark mode (same keys, different values)
export const darkColors = {
  background: '#211C1A', // dark screen background
  surface: '#302724', // dark cards
  surfaceAlt: '#463832', // dark inputs/inner boxes
  border: '#8B766B', // softer outlines
  primary: '#FFA7A0', // same accent
  gold: '#75B5D9', // same secondary accent
  text: '#FFFDF4', // light text
  muted: '#D0BFB2', // light muted text
  onPrimary: '#211C1A', // dark text on primary
  done: '#8FC5A8', // completed color
  pending: '#FFC67C', // pending color
  danger: '#FF8982', // error color
  iconBg: '#40594E', // icon circle
  overlay: 'rgba(0, 0, 0, 0.5)', // modal dim
  shadow: '#000000', // shadow color
};

// Shortcuts so we never type the long font names in screens
export const fonts = {
  regular: 'Fredoka_400Regular',
  medium: 'Fredoka_500Medium',
  semiBold: 'Fredoka_600SemiBold',
  bold: 'Fredoka_700Bold',
};

// Create the context; null means "no provider above us"
const ThemeContext = createContext(null);

// Component that provides theme data to everything inside it
export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false); // current mode, default light
  const [ready, setReady] = useState(false); // true once the saved setting has been read

  // Runs once when the app starts: load the saved theme
  useEffect(() => {
    let active = true; // guards against updating state after unmount

    AsyncStorage.getItem(THEME_KEY) // read saved value (a string or null)
      .then((saved) => {
        if (active && saved === 'true') {
          setIsDark(true); // saved as dark, so switch to dark
        }
      })
      .catch(() => {}) // ignore storage errors, keep default
      .finally(() => {
        if (active) {
          setReady(true); // done loading either way
        }
      });

    // Cleanup: mark inactive if the component goes away
    return () => {
      active = false;
    };
  }, []); // empty array = run only once

  // Build the value shared with the app; recalculated only when isDark changes
  const value = useMemo(() => {
    // Flip the mode and save it
    const toggleTheme = () => {
      const next = !isDark; // the new mode

      setIsDark(next); // update the screen
      AsyncStorage.setItem(THEME_KEY, String(next)).catch(() => {}); // save as 'true' / 'false'
    };

    return {
      isDark, // current mode
      colors: isDark ? darkColors : lightColors, // matching palette
      toggleTheme, // function to switch modes
    };
  }, [isDark]);

  // Wait until the saved theme is loaded so the app doesn't flash the wrong colors
  if (!ready) {
    return null;
  }

  return (
    // Make `value` available to every child component
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

// Hook that screens call to get { isDark, colors, toggleTheme }
export function useTheme() {
  const context = useContext(ThemeContext); // read the nearest provider's value

  // If it's null, the component isn't inside <ThemeProvider>, so show a clear error
  if (!context) {
    throw new Error('useTheme must be used inside <ThemeProvider>');
  }

  return context;
}
