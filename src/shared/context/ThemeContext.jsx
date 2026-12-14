// Context API is used ONLY for pure UI preferences (theme, density):
// they have no business logic, change rarely and are read by many components.
// Domain state (scans, cases, risk threshold) lives in Redux instead.
import { createContext, useContext, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useLocalStorage } from '../hooks/useLocalStorage';

const ThemeContext = createContext({
  theme: 'light',
  density: 'comfortable',
  toggleTheme: () => {},
  setTheme: () => {},
  setDensity: () => {},
});

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useLocalStorage('theme', 'light');
  const [density, setDensity] = useLocalStorage('density', 'comfortable');

  // Tailwind "darkMode: class" reads the class on <html>.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Memoized so consumers re-render only when theme/density really change.
  const value = useMemo(
    () => ({
      theme,
      density,
      toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
      setTheme,
      setDensity,
    }),
    [theme, density, setTheme, setDensity],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

ThemeProvider.propTypes = { children: PropTypes.node };

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext);
