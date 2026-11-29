import { useEffect, useState } from 'react';

/** Light or dark for the field app: light until the person picks otherwise (sunlight often wants light). */
const KEY = 'sierra-field-theme';
const initial = (): 'light' | 'dark' => {
  try { const t = localStorage.getItem(KEY); if (t === 'light' || t === 'dark') return t; } catch { /* ignore */ }
  return 'light';
};
export function useFieldTheme() {
  const [theme, setTheme] = useState(initial);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b1a26' : '#f7f5f0');
    try { localStorage.setItem(KEY, theme); } catch { /* ignore */ }
  }, [theme]);
  return [theme, setTheme] as const;
}
