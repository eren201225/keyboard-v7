import React from 'react';
import { ArrowDown, ArrowUp, Volume2 } from 'lucide-react';
import { KEYCAP_FONTS, LAYOUT_PRESETS, OUTPUT_TEXT_STYLES } from '../data/presets';
import type {
  KeyboardConfig,
  KeyShapeStyle,
  SoundProfile,
  SpacebarGestureMode,
  SpacebarLabelMode,
  ToolbarActionId,
  TrailStyle,
} from '../types/keyboard';
import { playKeySound } from '../utils/soundEngine';

interface CustomizePanelProps {
  config: KeyboardConfig;
  onChange: (patch: Partial<KeyboardConfig>) => void;
}

const ALL_TOOLBAR_ACTIONS: { id: ToolbarActionId; label: string; hint: string }[] = [
  { id: 'emoji', label: 'Emoji', hint: 'Standard emoji picker' },
  { id: 'kitchen', label: 'Emoji Kitchen', hint: 'Two-emoji sticker mixer' },
  { id: 'clipboard', label: 'Clipboard', hint: 'Saved & pinned snippets' },
  { id: 'editing', label: 'Text Editing', hint: 'Cursor D-pad, copy/cut/undo' },
  { id: 'ai', label: 'AI Short Text', hint: 'Smart replies & rewrite' },
  { id: 'voice', label: 'Voice Typing', hint: 'Speech-to-text mic' },
  { id: 'onehand', label: 'One-Handed', hint: 'Quick shift left/right' },
  { id: 'language', label: 'Language Switch', hint: 'Cycle enabled languages' },
];

const KEY_SHAPES: { id: KeyShapeStyle; label: string }[] = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'pill', label: 'Pill' },
  { id: 'square', label: 'Square' },
  { id: 'outlined', label: 'Outlined' },
  { id: 'flat', label: 'Flat Minimal' },
  { id: 'raised', label: 'Raised 3D' },
];

const SliderRow: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (val: number) => void;
}> = ({ label, value, min, max, unit, onChange }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-xs">
      <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
      <span className="font-mono-tech text-slate-500 dark:text-slate-400">
        {value}
        {unit}
      </span>
    </div>
    <input
      type="range"
      className="tc-slider"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  </div>
);

const ToggleRow: React.FC<{
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ label, description, checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="w-full flex items-center justify-between gap-4 py-2.5 text-left border-b border-slate-100 dark:border-slate-800/70 last:border-b-0 min-h-[44px]"
  >
    <div className="min-w-0">
      <p className="text-[13px] font-medium text-slate-800 dark:text-slate-100">{label}</p>
      {description && <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>}
    </div>
    <span
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
        checked ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
        }`}
      />
    </span>
  </button>
);

const SOUND_PROFILES: { id: SoundProfile; label: string }[] = [
  { id: 'off', label: 'Silent' },
  { id: 'soft', label: 'Soft Tap' },
  { id: 'mechanical', label: 'Mechanical' },
  { id: 'pop', label: 'Water Pop' },
  { id: 'typewriter', label: 'Typewriter' },
];

const TRAIL_STYLES: { id: TrailStyle; label: string }[] = [
  { id: 'glow', label: 'Glow' },
  { id: 'tapered', label: 'Tapered' },
  { id: 'solid', label: 'Solid' },
];

export const CustomizePanel: React.FC<CustomizePanelProps> = ({ config, onChange }) => {
  const toggleToolbarBtn = (id: ToolbarActionId) => {
    const exists = config.toolbarButtons.includes(id);
    if (exists) {
      if (config.toolbarButtons.length <= 1) return;
      onChange({ toolbarButtons: config.toolbarButtons.filter((b) => b !== id) });
    } else {
      onChange({ toolbarButtons: [...config.toolbarButtons, id] });
    }
  };

  const moveToolbarBtn = (id: ToolbarActionId, dir: -1 | 1) => {
    const list = [...config.toolbarButtons];
    const idx = list.indexOf(id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    onChange({ toolbarButtons: list });
  };

  return (
    <div className="space-y-8">
      {/* Layout Presets */}
      <section className="space-y-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Layout Presets
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Quickly switch key density, one-handed reach, or split ergonomic layout.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-2">
          {LAYOUT_PRESETS.map((preset) => {
            const isSelected =
              config.handedMode === preset.patch.handedMode &&
              config.keyHeight === preset.patch.keyHeight;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange(preset.patch)}
                className={`px-3 py-2.5 text-left rounded-lg border transition-colors min-h-[44px] ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700 text-slate-800 dark:text-slate-200'
                }`}
              >
                <p className="text-xs font-semibold whitespace-nowrap">{preset.name}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Deep Toolbar & Button Layout Builder */}
      <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Toolbar &amp; Button Layout
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure shortcut ordering for the exported Android toolbar; in the live preview all features sit neatly inside the More menu so the top bar stays clean for word suggestions.
          </p>
        </div>

        {/* Active ordered strip */}
        <div className="space-y-1.5 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/70 bg-white dark:bg-slate-900/50">
          {config.toolbarButtons.map((btnId, idx) => {
            const meta = ALL_TOOLBAR_ACTIONS.find((a) => a.id === btnId);
            if (!meta) return null;
            return (
              <div key={btnId} className="flex items-center justify-between gap-3 px-3.5 py-2 min-h-[44px]">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{meta.label}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{meta.hint}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveToolbarBtn(btnId, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                    aria-label={`Move ${meta.label} up`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveToolbarBtn(btnId, 1)}
                    disabled={idx === config.toolbarButtons.length - 1}
                    className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                    aria-label={`Move ${meta.label} down`}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleToolbarBtn(btnId)}
                    className="px-2 py-1 text-[11px] font-medium rounded text-slate-600 dark:text-slate-300 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    Hide
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Hidden toolbar buttons to add back */}
        {ALL_TOOLBAR_ACTIONS.some((a) => !config.toolbarButtons.includes(a.id)) && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Add button:</span>
            {ALL_TOOLBAR_ACTIONS.filter((a) => !config.toolbarButtons.includes(a.id)).map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => toggleToolbarBtn(a.id)}
                className="px-2.5 py-1 text-xs font-medium rounded-md border border-dashed border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 transition-colors"
              >
                + {a.label}
              </button>
            ))}
          </div>
        )}

        {/* Bottom Row Button Toggles & Spacebar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 pt-2">
          <div>
            <ToggleRow label="Comma Key (,)" description="Left of spacebar" checked={config.showCommaKey} onChange={(v) => onChange({ showCommaKey: v })} />
            <ToggleRow label="Period Key (.)" description="Right of spacebar" checked={config.showPeriodKey} onChange={(v) => onChange({ showPeriodKey: v })} />
            <ToggleRow label="Language Globe Key" description="One-tap language cycle" checked={config.showGlobeKey} onChange={(v) => onChange({ showGlobeKey: v })} />
            <ToggleRow label="Dedicated Emoji Key" description="Add smiley key to bottom row" checked={config.showEmojiKey} onChange={(v) => onChange({ showEmojiKey: v })} />
          </div>
          <div className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Spacebar Label
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
                {(
                  [
                    { id: 'language', label: 'Language' },
                    { id: 'brand', label: 'My Keyboard' },
                    { id: 'hidden', label: 'Blank' },
                  ] as { id: SpacebarLabelMode; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChange({ spacebarLabelMode: item.id })}
                    className={`py-1.5 text-xs rounded-md transition-colors ${
                      config.spacebarLabelMode === item.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Spacebar Swipe Gesture
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
                {(
                  [
                    { id: 'cursor', label: 'Cursor Scrub' },
                    { id: 'language', label: 'Switch Lang' },
                    { id: 'off', label: 'Off' },
                  ] as { id: SpacebarGestureMode; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChange({ spacebarGestureMode: item.id })}
                    className={`py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                      config.spacebarGestureMode === item.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <SliderRow
              label="Long-Press Delay"
              value={config.longPressMs}
              min={150}
              max={600}
              unit="ms"
              onChange={(v) => onChange({ longPressMs: v })}
            />
          </div>
        </div>

        {/* Keycap Shape Styles */}
        <div className="space-y-2 pt-2">
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
            Keycap Shape Style
          </span>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {KEY_SHAPES.map((shape) => {
              const active = config.keyShape === shape.id;
              return (
                <button
                  key={shape.id}
                  type="button"
                  onClick={() => onChange({ keyShape: shape.id })}
                  className={`py-2 px-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {shape.label}
                </button>
              );
            })}
          </div>
        </div>

        <ToggleRow
          label="Compact Number Row"
          description="Use slightly shorter digits row to preserve vertical screen space"
          checked={config.numberRowCompact}
          onChange={(v) => onChange({ numberRowCompact: v })}
        />
      </section>

      {/* Typography & Fonts */}
      <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Fonts &amp; Output Style
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Choose the typeface on keycaps and optionally transform typed output into stylized Unicode.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {KEYCAP_FONTS.map((font) => {
            const active = config.keycapFont === font.id;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() => onChange({ keycapFont: font.id })}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span
                  className="block text-xl leading-none text-slate-900 dark:text-white"
                  style={{ fontFamily: font.family }}
                >
                  {font.sample}
                </span>
                <span className="block mt-2 text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                  {font.name}
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {font.note}
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Typed Output Unicode Font
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Applies live while typing or gliding
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            {OUTPUT_TEXT_STYLES.map((st) => {
              const active = config.outputTextStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onChange({ outputTextStyle: st.id })}
                  className={`px-2.5 py-2 rounded-md border text-center transition-colors min-h-[44px] ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span className="block text-sm leading-tight truncate">{st.preview}</span>
                  <span className={`block text-[10px] mt-0.5 truncate ${active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {st.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <SliderRow
            label="Key Label Size"
            value={config.keyLabelSize}
            min={12}
            max={22}
            unit="px"
            onChange={(val) => onChange({ keyLabelSize: val })}
          />
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
              Key Label Weight
            </span>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
              {([400, 500, 600, 700] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => onChange({ keyFontWeight: w })}
                  className={`py-1.5 text-xs rounded-md transition-colors ${
                    config.keyFontWeight === w
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Key Geometry */}
      <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Key Geometry &amp; Spacing
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Fine-tune dimensions in dp exported directly to the Android view.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
          <SliderRow label="Key Height" value={config.keyHeight} min={38} max={64} unit="dp" onChange={(v) => onChange({ keyHeight: v })} />
          <SliderRow label="Corner Radius" value={config.keyRadius} min={0} max={20} unit="dp" onChange={(v) => onChange({ keyRadius: v })} />
          <SliderRow label="Horizontal Gap" value={config.horizontalGap} min={2} max={10} unit="dp" onChange={(v) => onChange({ horizontalGap: v })} />
          <SliderRow label="Vertical Gap" value={config.verticalGap} min={3} max={12} unit="dp" onChange={(v) => onChange({ verticalGap: v })} />
          <SliderRow label="Bottom Padding" value={config.bottomPadding} min={4} max={24} unit="dp" onChange={(v) => onChange({ bottomPadding: v })} />
          <SliderRow label="Key Border Width" value={config.keyBorderWidth} min={0} max={2} unit="dp" onChange={(v) => onChange({ keyBorderWidth: v })} />
          <SliderRow label="Key Opacity" value={config.keyOpacity} min={55} max={100} unit="%" onChange={(v) => onChange({ keyOpacity: v })} />
        </div>

        {/* Top Number Keys Mode Switcher */}
        <div className="space-y-1.5 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
              Top Number Keys
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {config.showNumberRow
                ? 'Dedicated 1–0 row above letters'
                : config.showSymbolHints
                ? 'Hold top letter row (Q–P) to type 1–0'
                : 'Hidden (use ?123 key for digits)'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
            {[
              {
                id: 'row',
                label: 'Dedicated Row',
                active: config.showNumberRow,
                patch: { showNumberRow: true, showSymbolHints: false },
              },
              {
                id: 'hints',
                label: 'Corner Hints',
                active: !config.showNumberRow && config.showSymbolHints,
                patch: { showNumberRow: false, showSymbolHints: true },
              },
              {
                id: 'off',
                label: 'Hidden',
                active: !config.showNumberRow && !config.showSymbolHints,
                patch: { showNumberRow: false, showSymbolHints: false },
              },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChange(mode.patch)}
                className={`py-2 text-xs rounded-md transition-colors whitespace-nowrap ${
                  mode.active
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 pt-2">
          <div>
            <ToggleRow label="Top Feature Toolbar" description="More button and word suggestions bar" checked={config.showToolbar} onChange={(v) => onChange({ showToolbar: v })} />
            <ToggleRow label="Word Suggestions Bar" description="Live predictions, typo fixes, and expandable list" checked={config.showPredictions} onChange={(v) => onChange({ showPredictions: v })} />
            <ToggleRow label="Compact Number Row" description="Shorter height when dedicated row is shown" checked={config.numberRowCompact} onChange={(v) => onChange({ numberRowCompact: v })} />
          </div>
          <div>
            <ToggleRow label="Key Press Popup" description="Floating bubble above tapped key" checked={config.showKeyPopup} onChange={(v) => onChange({ showKeyPopup: v })} />
            <ToggleRow label="Key Drop Shadows" description="Subtle tactile depth under keycaps" checked={config.keyShadow} onChange={(v) => onChange({ keyShadow: v })} />
            <ToggleRow label="Always Uppercase Labels" description="Display capital letters on keycaps" checked={config.uppercaseKeys} onChange={(v) => onChange({ uppercaseKeys: v })} />
          </div>
        </div>
      </section>

      {/* Glide & Gesture Typing */}
      <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Glide &amp; Gesture Typing
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Customize swipe-to-type ribbon behavior and shortcut gestures.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
              Trail Style
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
              {TRAIL_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onChange({ trailStyle: st.id })}
                  className={`py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                    config.trailStyle === st.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
          <SliderRow label="Trail Width" value={config.trailWidth} min={2} max={10} unit="px" onChange={(v) => onChange({ trailWidth: v })} />
          <SliderRow label="Trail Fade Duration" value={config.trailFadeMs} min={200} max={900} unit="ms" onChange={(v) => onChange({ trailFadeMs: v })} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 pt-1">
          <div>
            <ToggleRow label="Glide Typing" description="Drag across letters to form words" checked={config.glideEnabled} onChange={(v) => onChange({ glideEnabled: v })} />
            <ToggleRow label="Show Glide Trail" description="Render animated ribbon behind finger" checked={config.showGlideTrail} onChange={(v) => onChange({ showGlideTrail: v })} />
            <ToggleRow label="Auto-Space After Glide" description="Insert space after each glided word" checked={config.autoSpaceAfterGlide} onChange={(v) => onChange({ autoSpaceAfterGlide: v })} />
          </div>
          <div>
            <ToggleRow label="Spacebar Cursor Scrub" description="Slide on spacebar to move caret" checked={config.swipeSpacebarCursor} onChange={(v) => onChange({ swipeSpacebarCursor: v })} />
            <ToggleRow label="Swipe Backspace Delete" description="Swipe left on ⌫ to erase whole word" checked={config.swipeBackspaceDeleteWord} onChange={(v) => onChange({ swipeBackspaceDeleteWord: v })} />
            <ToggleRow label="Auto-Capitalize Sentences" description="Shift after periods and newlines" checked={config.autoCapitalize} onChange={(v) => onChange({ autoCapitalize: v })} />
          </div>
        </div>
      </section>

      {/* Sound & Haptics */}
      <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Sound &amp; Haptic Feedback
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Synthesized live via Web Audio and exported to Android vibrator duration.
            </p>
          </div>
          <button
            type="button"
            onClick={() => playKeySound(config.soundProfile === 'off' ? 'soft' : config.soundProfile, config.soundVolume, false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Volume2 className="w-3.5 h-3.5" />
            Test Sound
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SOUND_PROFILES.map((p) => {
            const active = config.soundProfile === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onChange({ soundProfile: p.id });
                  if (p.id !== 'off') playKeySound(p.id, config.soundVolume, false);
                }}
                className={`px-3 py-2 text-xs font-medium rounded-md border transition-colors min-h-[40px] whitespace-nowrap ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-1">
          <SliderRow label="Sound Volume" value={config.soundVolume} min={0} max={100} unit="%" onChange={(v) => onChange({ soundVolume: v })} />
          <SliderRow label="Haptic Vibration" value={config.hapticMs} min={0} max={40} unit="ms" onChange={(v) => onChange({ hapticMs: v })} />
        </div>
      </section>
    </div>
  );
};
