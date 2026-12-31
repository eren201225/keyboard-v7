export type LanguageCode = 'en' | 'hi' | 'es' | 'fr' | 'de' | 'ar' | 'pt' | 'ja';

export type KeycapFontId =
  | 'dm-sans'
  | 'bricolage'
  | 'fraunces'
  | 'lora'
  | 'outfit'
  | 'comfortaa'
  | 'jetbrains-mono'
  | 'playfair';

export type OutputTextStyleId =
  | 'normal'
  | 'sans-bold'
  | 'sans-italic'
  | 'serif-bold'
  | 'script'
  | 'double-struck'
  | 'monospace'
  | 'small-caps'
  | 'fullwidth'
  | 'fraktur';

export type SoundProfile = 'off' | 'soft' | 'mechanical' | 'pop' | 'typewriter';
export type TrailStyle = 'glow' | 'solid' | 'tapered';
export type HandedMode = 'full' | 'left' | 'right' | 'split';
export type KeyboardPage = 'alpha' | 'symbols1' | 'symbols2' | 'emoji' | 'kitchen' | 'clipboard' | 'editing' | 'ai' | 'more';
export type KeyShapeStyle = 'rounded' | 'pill' | 'square' | 'outlined' | 'flat' | 'raised';
export type SpacebarLabelMode = 'language' | 'brand' | 'hidden';
export type SpacebarGestureMode = 'cursor' | 'language' | 'off';
export type ToolbarActionId =
  | 'emoji'
  | 'kitchen'
  | 'clipboard'
  | 'editing'
  | 'ai'
  | 'voice'
  | 'onehand'
  | 'language';

export interface ClipboardItem {
  id: string;
  text: string;
  pinned: boolean;
  createdAt: number;
}

export interface ThemeColors {
  canvasBg: string;
  keyBg: string;
  keyPressedBg: string;
  modifierBg: string;
  keyText: string;
  hintText: string;
  accentBg: string;
  accentText: string;
  toolbarBg: string;
  borderColor: string;
  trailColor: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  category: 'Dark' | 'Light' | 'Expressive';
  colors: ThemeColors;
  keyBorderWidth: number;
  keyShadow: boolean;
  isCustom?: boolean;
}

export interface LayoutPreset {
  id: string;
  name: string;
  description: string;
  patch: Partial<Pick<KeyboardConfig, 'keyHeight' | 'keyRadius' | 'horizontalGap' | 'verticalGap' | 'bottomPadding' | 'handedMode' | 'showNumberRow'>>;
}

export interface CustomWord {
  id: string;
  word: string;
  language: LanguageCode;
  shortcut?: string;
  createdAt: number;
}

export interface KeyboardConfig {
  themeId: string;
  colors: ThemeColors;
  backgroundImage: string | null;
  backgroundDim: number;
  backgroundBlur: number;

  // Geometry & Layout
  keyHeight: number;
  keyRadius: number;
  keyShape: KeyShapeStyle;
  horizontalGap: number;
  verticalGap: number;
  bottomPadding: number;
  keyBorderWidth: number;
  keyOpacity: number;
  keyShadow: boolean;
  handedMode: HandedMode;
  showNumberRow: boolean;
  numberRowCompact: boolean;
  showToolbar: boolean;
  toolbarButtons: ToolbarActionId[];
  showSymbolHints: boolean;
  showKeyPopup: boolean;
  showCommaKey: boolean;
  showPeriodKey: boolean;
  showGlobeKey: boolean;
  showEmojiKey: boolean;
  spacebarLabelMode: SpacebarLabelMode;
  spacebarGestureMode: SpacebarGestureMode;
  longPressMs: number;

  // Typography
  keycapFont: KeycapFontId;
  keyLabelSize: number;
  keyFontWeight: 400 | 500 | 600 | 700;
  outputTextStyle: OutputTextStyleId;
  uppercaseKeys: boolean;

  // Gestures & Glide Typing
  glideEnabled: boolean;
  showGlideTrail: boolean;
  trailStyle: TrailStyle;
  trailWidth: number;
  trailFadeMs: number;
  autoSpaceAfterGlide: boolean;
  swipeSpacebarCursor: boolean;
  swipeBackspaceDeleteWord: boolean;
  autoCapitalize: boolean;

  // Sound & Haptics
  soundProfile: SoundProfile;
  soundVolume: number;
  hapticMs: number;

  // Language & Dictionary
  primaryLanguage: LanguageCode;
  enabledLanguages: LanguageCode[];
  customWords: CustomWord[];
  autoCorrect: boolean;
  showPredictions: boolean;
}

export interface LanguageDefinition {
  code: LanguageCode;
  name: string;
  nativeName: string;
  speechLocale: string;
  layoutLabel: string;
  rtl?: boolean;
  rows: string[][];
  shiftedRows: string[][];
  hintRow: string[];
  words: string[];
  bigrams: Record<string, string[]>;
}

export interface KeyRect {
  label: string;
  normLabel: string;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
}

export interface Point2D {
  x: number;
  y: number;
  t: number;
}
