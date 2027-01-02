import { Moon } from 'lucide-react';
import type { Theme } from '../../hooks/useTheme';
import { AccentPicker } from './AccentPicker';
import { SyncCard } from './SyncCard';
import { HubPageLayout } from './HubPageLayout';

interface SettingsPageProps {
  theme: Theme;
  onToggleTheme: () => void;
  onBack: () => void;
}

export function SettingsPage({ theme, onToggleTheme, onBack }: SettingsPageProps) {
  return (
    <HubPageLayout title="Cài đặt" onBack={onBack}>
      <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          role="switch"
          aria-checked={theme === 'dark'}
          onClick={onToggleTheme}
          className="flex min-h-16 w-full items-center gap-3 text-left font-medium"
        >
          <Moon className="h-5 w-5 shrink-0" aria-hidden />
          <span className="flex-1">Chế độ tối</span>
          <span
            className={`flex h-7 w-12 items-center rounded-full p-0.5 transition ${
              theme === 'dark' ? 'justify-end bg-brand' : 'justify-start bg-slate-300'
            }`}
          >
            <span className="h-6 w-6 rounded-full bg-white shadow-sm" />
          </span>
        </button>
        <AccentPicker />
        <SyncCard />
      </div>
    </HubPageLayout>
  );
}
