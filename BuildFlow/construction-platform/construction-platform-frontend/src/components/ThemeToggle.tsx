import { Moon, Sun } from 'lucide-react';
import { useTheme } from './AppShell';

/** Light / Dark, remembered on this device (the same choice as the office app's header switch). */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setTheme] = useTheme();
  return (
    <div className={`flex items-center rounded-sm border border-gray-200 bg-white p-0.5 ${className}`} role="group" aria-label="Theme">
      {(['light', 'dark'] as const).map((t) => (
        <button key={t} type="button" onClick={() => setTheme(t)} aria-pressed={theme === t}
          className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs ${theme === t ? 'bg-gray-900 text-gray-50' : 'text-gray-500 hover:text-gray-900'}`}>
          {t === 'light' ? <Sun size={13} /> : <Moon size={13} />}{t === 'light' ? 'Light' : 'Dark'}
        </button>
      ))}
    </div>
  );
}
