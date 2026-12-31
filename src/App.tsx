import React, { useEffect, useState } from 'react';
import { BookOpen, Download, Keyboard, Moon, Palette, RotateCcw, SlidersHorizontal, Sun } from 'lucide-react';
import { ApkExportPanel } from './components/ApkExportPanel';
import { CustomizePanel } from './components/CustomizePanel';
import { DictionaryPanel } from './components/DictionaryPanel';
import { LiveKeyboardPhone } from './components/LiveKeyboardPhone';
import { ThemesPanel } from './components/ThemesPanel';
import { DEFAULT_CONFIG } from './data/presets';
import type { KeyboardConfig, ThemePreset } from './types/keyboard';

type StudioTab = 'customize' | 'themes' | 'dictionary' | 'export';
type MobileTab = 'keyboard' | StudioTab;

const CONFIG_STORAGE_KEY = 'typecraft_keyboard_config_v1';
const THEMES_STORAGE_KEY = 'typecraft_custom_themes_v1';
const DARK_STORAGE_KEY = 'typecraft_studio_dark_v1';

function loadSavedConfig(): KeyboardConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<KeyboardConfig>;
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      colors: {
        ...DEFAULT_CONFIG.colors,
        ...(parsed.colors ?? {}),
      },
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

function loadSavedThemes(): ThemePreset[] {
  try {
    const raw = localStorage.getItem(THEMES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const NAV_ITEMS: { id: StudioTab; label: string }[] = [
  { id: 'customize', label: 'Customize' },
  { id: 'themes', label: 'Themes' },
  { id: 'dictionary', label: 'Dictionary' },
  { id: 'export', label: 'APK Export' },
];

export default function App() {
  const [config, setConfig] = useState<KeyboardConfig>(() => loadSavedConfig());
  const [customThemes, setCustomThemes] = useState<ThemePreset[]>(() => loadSavedThemes());
  const [activeTab, setActiveTab] = useState<StudioTab>('customize');
  const [mobileTab, setMobileTab] = useState<MobileTab>('keyboard');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DARK_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [resetToast, setResetToast] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(DARK_STORAGE_KEY, String(darkMode));
    } catch {
      // Ignore storage quota
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore large wallpaper quota errors in localStorage
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(THEMES_STORAGE_KEY, JSON.stringify(customThemes));
    } catch {
      // Ignore storage errors
    }
  }, [customThemes]);

  const updateConfig = (patch: Partial<KeyboardConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveCustomTheme = (name: string) => {
    const id = `custom-${Date.now()}`;
    const preset: ThemePreset = {
      id,
      name,
      category: 'Expressive',
      colors: { ...config.colors },
      keyBorderWidth: config.keyBorderWidth,
      keyShadow: config.keyShadow,
      isCustom: true,
    };
    setCustomThemes((prev) => [preset, ...prev]);
    updateConfig({ themeId: id });
  };

  const handleDeleteCustomTheme = (id: string) => {
    setCustomThemes((prev) => prev.filter((t) => t.id !== id));
    if (config.themeId === id) {
      updateConfig({ themeId: 'custom' });
    }
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
    setResetToast(true);
    window.setTimeout(() => setResetToast(false), 1800);
  };

  const selectTab = (tab: StudioTab) => {
    setActiveTab(tab);
    setMobileTab(tab);
  };

  const renderPanelContent = (tab: StudioTab) => {
    switch (tab) {
      case 'customize':
        return <CustomizePanel config={config} onChange={updateConfig} />;
      case 'themes':
        return (
          <ThemesPanel
            config={config}
            customThemes={customThemes}
            onChange={updateConfig}
            onSaveCustomTheme={handleSaveCustomTheme}
            onDeleteCustomTheme={handleDeleteCustomTheme}
          />
        );
      case 'dictionary':
        return <DictionaryPanel config={config} onChange={updateConfig} />;
      case 'export':
        return <ApkExportPanel config={config} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] dark:bg-[#0B0F14] text-slate-900 dark:text-slate-100 transition-colors duration-150">
      {/* Strict 3-Zone Single-Row Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-[#F6F7F9]/90 dark:bg-[#0B0F14]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-[1380px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark only */}
          <button
            type="button"
            onClick={() => selectTab('customize')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            My Keyboard
          </button>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`relative h-14 inline-flex items-center whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-blue-600 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => selectTab('export')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              Export Project
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 pt-6 pb-24 lg:pb-12">
        {/* Intro Strip with Glowing MK App Icon */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src="/src/assets/images/mk_glowing_icon_1797747797422.jpg"
              alt="My Keyboard glowing MK app icon"
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover shadow-[0_0_24px_rgba(37,99,235,0.45)] ring-1 ring-blue-500/40 shrink-0"
            />
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                My Keyboard
              </h1>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Custom Android keyboard studio with glowing MK launcher icon, offline AI writing, Emoji Kitchen, glide gestures, voice input, and GitHub APK build export.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              aria-label="Toggle studio dark mode"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {darkMode ? 'Light Studio' : 'Dark Studio'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {resetToast ? 'Reset Done' : 'Reset'}
            </button>
          </div>
        </div>

        {/* Desktop 2-Column Split / Mobile Tabbed View */}
        <div className="flex flex-col lg:flex-row items-start gap-8">
          {/* Left Sticky Live Android Keyboard Simulator */}
          <aside
            className={`w-full lg:w-[412px] xl:w-[428px] shrink-0 lg:sticky lg:top-20 ${
              mobileTab === 'keyboard' ? 'block' : 'hidden lg:block'
            }`}
          >
            <LiveKeyboardPhone
              config={config}
              onConfigChange={updateConfig}
            />
          </aside>

          {/* Right Customization Workspace */}
          <section
            className={`flex-1 min-w-0 w-full rounded-2xl bg-white dark:bg-[#11161E] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-7 ${
              mobileTab !== 'keyboard' ? 'block' : 'hidden lg:block'
            }`}
          >
            {renderPanelContent(activeTab)}
          </section>
        </div>
      </main>

      {/* Mobile Bottom Tab Navigation (<= 15% viewport height) */}
      <nav
        aria-label="Studio navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-[#0E131B]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center"
      >
        {(
          [
            { id: 'keyboard', label: 'Keys', icon: Keyboard },
            { id: 'customize', label: 'Tune', icon: SlidersHorizontal },
            { id: 'themes', label: 'Themes', icon: Palette },
            { id: 'dictionary', label: 'Dict', icon: BookOpen },
            { id: 'export', label: 'APK', icon: Download },
          ] as const
        ).map(({ id, label, icon: Icon }) => {
          const active = mobileTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMobileTab(id);
                if (id !== 'keyboard') setActiveTab(id);
              }}
              className={`flex flex-col items-center justify-center h-full transition-colors ${
                active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span className="text-[10px] font-medium mt-0.5">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
