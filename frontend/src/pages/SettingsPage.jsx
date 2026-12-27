import { Sun, Moon } from 'lucide-react';

export function SettingsPage({ theme, setTheme }) {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Customize your workspace appearance
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 shadow-sm space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Theme Preference
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${
              theme === 'light'
                ? 'border-purple-600 bg-purple-50/70 ring-2 ring-purple-600/20'
                : 'border-slate-200 dark:border-slate-700 hover:border-purple-300'
            }`}
          >
            <div className="p-2.5 rounded-lg bg-amber-100 text-amber-700">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Light Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clean white & soft lavender
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${
              theme === 'dark'
                ? 'border-purple-500 bg-purple-950/40 ring-2 ring-purple-500/20'
                : 'border-slate-200 dark:border-slate-700 hover:border-purple-300'
            }`}
          >
            <div className="p-2.5 rounded-lg bg-purple-900/60 text-purple-300">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Dark Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Easy on the eyes at night
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
