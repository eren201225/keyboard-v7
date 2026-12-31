import React, { useRef, useState } from 'react';
import { ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { THEME_PRESETS } from '../data/presets';
import type { KeyboardConfig, ThemeColors, ThemePreset } from '../types/keyboard';

interface ThemesPanelProps {
  config: KeyboardConfig;
  customThemes: ThemePreset[];
  onChange: (patch: Partial<KeyboardConfig>) => void;
  onSaveCustomTheme: (name: string) => void;
  onDeleteCustomTheme: (id: string) => void;
}

const COLOR_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: 'canvasBg', label: 'Keyboard Background' },
  { key: 'toolbarBg', label: 'Toolbar Strip' },
  { key: 'keyBg', label: 'Key Surface' },
  { key: 'keyPressedBg', label: 'Key Pressed / Popup' },
  { key: 'modifierBg', label: 'Modifier Keys' },
  { key: 'keyText', label: 'Key Label Text' },
  { key: 'hintText', label: 'Secondary Hint Text' },
  { key: 'borderColor', label: 'Key Border' },
  { key: 'accentBg', label: 'Enter & Active Accent' },
  { key: 'accentText', label: 'Accent Icon / Text' },
  { key: 'trailColor', label: 'Glide Trail Ribbon' },
];

export const ThemesPanel: React.FC<ThemesPanelProps> = ({
  config,
  customThemes,
  onChange,
  onSaveCustomTheme,
  onDeleteCustomTheme,
}) => {
  const [filter, setFilter] = useState<'All' | 'Dark' | 'Light' | 'Expressive'>('All');
  const [newName, setNewName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allThemes = [...THEME_PRESETS, ...customThemes];
  const filtered = filter === 'All' ? allThemes : allThemes.filter((t) => t.category === filter);

  const applyTheme = (preset: ThemePreset) => {
    onChange({
      themeId: preset.id,
      colors: { ...preset.colors },
      keyBorderWidth: preset.keyBorderWidth,
      keyShadow: preset.keyShadow,
    });
  };

  const updateColor = (key: keyof ThemeColors, value: string) => {
    onChange({
      themeId: 'custom',
      colors: {
        ...config.colors,
        [key]: value,
      },
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ backgroundImage: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onSaveCustomTheme(trimmed);
    setNewName('');
  };

  return (
    <div className="space-y-8">
      {/* Preset Swatch Gallery */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Theme Presets
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {allThemes.length} ready themes · Click any swatch to apply live.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
            {(['All', 'Dark', 'Light', 'Expressive'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === cat
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((preset) => {
            const active = config.themeId === preset.id;
            return (
              <div
                key={preset.id}
                className={`group relative rounded-xl border overflow-hidden transition-colors ${
                  active
                    ? 'border-blue-600 ring-1 ring-blue-600/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => applyTheme(preset)}
                  className="w-full text-left"
                >
                  {/* Mini Keyboard Preview */}
                  <div
                    className="p-2.5 space-y-1.5"
                    style={{ backgroundColor: preset.colors.canvasBg }}
                  >
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div
                          key={i}
                          className="h-3.5 flex-1 rounded-[3px]"
                          style={{ backgroundColor: preset.colors.keyBg }}
                        />
                      ))}
                    </div>
                    <div className="flex gap-1">
                      <div
                        className="h-3.5 w-6 rounded-[3px]"
                        style={{ backgroundColor: preset.colors.modifierBg }}
                      />
                      <div
                        className="h-3.5 flex-1 rounded-[3px]"
                        style={{ backgroundColor: preset.colors.keyBg }}
                      />
                      <div
                        className="h-3.5 w-8 rounded-[3px]"
                        style={{ backgroundColor: preset.colors.accentBg }}
                      />
                    </div>
                    <div
                      className="h-0.5 w-16 rounded-full mx-auto opacity-85"
                      style={{ backgroundColor: preset.colors.trailColor }}
                    />
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-white dark:bg-slate-900">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {preset.name}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {preset.isCustom ? 'Saved' : preset.category}
                    </span>
                  </div>
                </button>
                {preset.isCustom && (
                  <button
                    type="button"
                    onClick={() => onDeleteCustomTheme(preset.id)}
                    className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/50 text-white hover:bg-red-600 transition-colors"
                    aria-label={`Delete ${preset.name}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Custom Color Studio */}
      <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Custom Color Studio
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Adjust every key layer, accent, and glide ribbon hue individually.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {COLOR_FIELDS.map(({ key, label }) => (
            <label
              key={key}
              className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 cursor-pointer min-h-[44px]"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                  {label}
                </p>
                <p className="text-[11px] font-mono-tech text-slate-500 dark:text-slate-400 uppercase">
                  {config.colors[key]}
                </p>
              </div>
              <input
                type="color"
                value={config.colors[key]}
                onChange={(e) => updateColor(key, e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
              />
            </label>
          ))}
        </div>

        <form onSubmit={handleSave} className="flex items-center gap-2 pt-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Name your custom theme..."
            className="flex-1 h-10 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
          <button
            type="submit"
            disabled={!newName.trim()}
            className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-medium rounded-lg bg-slate-900 dark:bg-blue-600 text-white disabled:opacity-40 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Save Theme
          </button>
        </form>
      </section>

      {/* Background Wallpaper */}
      <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Background Wallpaper
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Upload a local photo (PNG, JPG, WebP under 2.5 MB). Embedded into your exported Android project assets.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleImageUpload}
          className="hidden"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors min-h-[44px]"
          >
            <ImagePlus className="w-4 h-4" />
            {config.backgroundImage ? 'Change Wallpaper' : 'Upload Wallpaper'}
          </button>

          {config.backgroundImage && (
            <button
              type="button"
              onClick={() => onChange({ backgroundImage: null })}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors min-h-[44px]"
            >
              <X className="w-4 h-4" />
              Remove
            </button>
          )}
        </div>

        {config.backgroundImage && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-200">Dim Overlay</span>
                <span className="font-mono-tech text-slate-500">{config.backgroundDim}%</span>
              </div>
              <input
                type="range"
                className="tc-slider"
                min={0}
                max={85}
                value={config.backgroundDim}
                onChange={(e) => onChange({ backgroundDim: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-200">Background Blur</span>
                <span className="font-mono-tech text-slate-500">{config.backgroundBlur}px</span>
              </div>
              <input
                type="range"
                className="tc-slider"
                min={0}
                max={16}
                value={config.backgroundBlur}
                onChange={(e) => onChange({ backgroundBlur: Number(e.target.value) })}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
