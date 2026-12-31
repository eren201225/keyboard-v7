import type {
  KeyboardConfig,
  KeycapFontId,
  LayoutPreset,
  OutputTextStyleId,
  ThemePreset,
} from '../types/keyboard';

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'obsidian-slate',
    name: 'Obsidian Slate',
    category: 'Dark',
    colors: {
      canvasBg: '#12161D',
      keyBg: '#232A36',
      keyPressedBg: '#374254',
      modifierBg: '#1A2029',
      keyText: '#F1F5F9',
      hintText: '#8A96A8',
      accentBg: '#2563EB',
      accentText: '#FFFFFF',
      toolbarBg: '#0E1218',
      borderColor: '#313B4B',
      trailColor: '#60A5FA',
    },
    keyBorderWidth: 1,
    keyShadow: true,
  },
  {
    id: 'chalk-minimal',
    name: 'Chalk Minimal',
    category: 'Light',
    colors: {
      canvasBg: '#E6E9EE',
      keyBg: '#FFFFFF',
      keyPressedBg: '#DCE2EB',
      modifierBg: '#D4DAE3',
      keyText: '#111827',
      hintText: '#64748B',
      accentBg: '#111827',
      accentText: '#FFFFFF',
      toolbarBg: '#EEF0F4',
      borderColor: '#CBD2DC',
      trailColor: '#2563EB',
    },
    keyBorderWidth: 0,
    keyShadow: true,
  },
  {
    id: 'arctic-frost',
    name: 'Arctic Frost',
    category: 'Light',
    colors: {
      canvasBg: '#DFEBF4',
      keyBg: '#F6FAFD',
      keyPressedBg: '#CBE0F0',
      modifierBg: '#C4D9EA',
      keyText: '#0E2439',
      hintText: '#4F6D87',
      accentBg: '#0284C7',
      accentText: '#FFFFFF',
      toolbarBg: '#EAF3FA',
      borderColor: '#BDD5E8',
      trailColor: '#0284C7',
    },
    keyBorderWidth: 1,
    keyShadow: false,
  },
  {
    id: 'forest-moss',
    name: 'Forest Moss',
    category: 'Dark',
    colors: {
      canvasBg: '#131A16',
      keyBg: '#202B24',
      keyPressedBg: '#314237',
      modifierBg: '#18211C',
      keyText: '#ECF3EE',
      hintText: '#87A090',
      accentBg: '#16A34A',
      accentText: '#FFFFFF',
      toolbarBg: '#0F1512',
      borderColor: '#2D3D33',
      trailColor: '#4ADE80',
    },
    keyBorderWidth: 1,
    keyShadow: true,
  },
  {
    id: 'sunset-copper',
    name: 'Sunset Copper',
    category: 'Expressive',
    colors: {
      canvasBg: '#1E1513',
      keyBg: '#2E211D',
      keyPressedBg: '#46322C',
      modifierBg: '#251A17',
      keyText: '#FBF1ED',
      hintText: '#B79388',
      accentBg: '#EA580C',
      accentText: '#FFFFFF',
      toolbarBg: '#17100E',
      borderColor: '#422E28',
      trailColor: '#FB923C',
    },
    keyBorderWidth: 1,
    keyShadow: true,
  },
  {
    id: 'midnight-indigo',
    name: 'Midnight Indigo',
    category: 'Dark',
    colors: {
      canvasBg: '#121324',
      keyBg: '#1F223D',
      keyPressedBg: '#32365E',
      modifierBg: '#181A30',
      keyText: '#EEF0FF',
      hintText: '#8E93C4',
      accentBg: '#4F46E5',
      accentText: '#FFFFFF',
      toolbarBg: '#0E0F1D',
      borderColor: '#2E3257',
      trailColor: '#818CF8',
    },
    keyBorderWidth: 1,
    keyShadow: true,
  },
  {
    id: 'paper-warm',
    name: 'Paper Warm',
    category: 'Light',
    colors: {
      canvasBg: '#EAE4DA',
      keyBg: '#FAF7F2',
      keyPressedBg: '#DFD6C7',
      modifierBg: '#D8CEBD',
      keyText: '#2A251D',
      hintText: '#756C5E',
      accentBg: '#B45309',
      accentText: '#FFFFFF',
      toolbarBg: '#F2EDE4',
      borderColor: '#CFC4B2',
      trailColor: '#D97706',
    },
    keyBorderWidth: 1,
    keyShadow: true,
  },
  {
    id: 'carbon-amber',
    name: 'Carbon Amber',
    category: 'Expressive',
    colors: {
      canvasBg: '#0D0E10',
      keyBg: '#1A1C20',
      keyPressedBg: '#2C3038',
      modifierBg: '#141518',
      keyText: '#F5F5F4',
      hintText: '#9CA3AF',
      accentBg: '#D97706',
      accentText: '#0B0C0E',
      toolbarBg: '#090A0B',
      borderColor: '#2A2D34',
      trailColor: '#FBBF24',
    },
    keyBorderWidth: 1,
    keyShadow: false,
  },
];

export const LAYOUT_PRESETS: LayoutPreset[] = [
  {
    id: 'balanced',
    name: 'Balanced',
    description: 'Standard Android spacing',
    patch: {
      keyHeight: 48,
      keyRadius: 8,
      horizontalGap: 5,
      verticalGap: 7,
      bottomPadding: 10,
      handedMode: 'full',
      showNumberRow: true,
    },
  },
  {
    id: 'compact',
    name: 'Compact',
    description: 'More screen space above',
    patch: {
      keyHeight: 42,
      keyRadius: 6,
      horizontalGap: 3,
      verticalGap: 5,
      bottomPadding: 6,
      handedMode: 'full',
      showNumberRow: false,
    },
  },
  {
    id: 'tall-thumb',
    name: 'Tall Thumb',
    description: 'Generous targets for fast typing',
    patch: {
      keyHeight: 56,
      keyRadius: 12,
      horizontalGap: 6,
      verticalGap: 8,
      bottomPadding: 14,
      handedMode: 'full',
      showNumberRow: true,
    },
  },
  {
    id: 'one-hand-left',
    name: 'Left Hand',
    description: 'Shifted left for thumb reach',
    patch: {
      keyHeight: 46,
      keyRadius: 8,
      horizontalGap: 4,
      verticalGap: 6,
      bottomPadding: 10,
      handedMode: 'left',
    },
  },
  {
    id: 'one-hand-right',
    name: 'Right Hand',
    description: 'Shifted right for thumb reach',
    patch: {
      keyHeight: 46,
      keyRadius: 8,
      horizontalGap: 4,
      verticalGap: 6,
      bottomPadding: 10,
      handedMode: 'right',
    },
  },
  {
    id: 'split-tablet',
    name: 'Split Ergonomic',
    description: 'Wide gap for two-thumb reach',
    patch: {
      keyHeight: 46,
      keyRadius: 8,
      horizontalGap: 4,
      verticalGap: 6,
      bottomPadding: 10,
      handedMode: 'split',
    },
  },
];

export const KEYCAP_FONTS: {
  id: KeycapFontId;
  name: string;
  family: string;
  sample: string;
  note: string;
}[] = [
  { id: 'dm-sans', name: 'DM Sans', family: '"DM Sans", system-ui, sans-serif', sample: 'Aa', note: 'Clean geometric' },
  { id: 'bricolage', name: 'Bricolage', family: '"Bricolage Grotesque", system-ui, sans-serif', sample: 'Aa', note: 'Expressive grotesk' },
  { id: 'outfit', name: 'Outfit', family: '"Outfit", system-ui, sans-serif', sample: 'Aa', note: 'Modern rounded' },
  { id: 'comfortaa', name: 'Comfortaa', family: '"Comfortaa", system-ui, sans-serif', sample: 'Aa', note: 'Soft bubble' },
  { id: 'fraunces', name: 'Fraunces', family: '"Fraunces", Georgia, serif', sample: 'Aa', note: 'Warm editorial' },
  { id: 'lora', name: 'Lora', family: '"Lora", Georgia, serif', sample: 'Aa', note: 'Book serif' },
  { id: 'playfair', name: 'Playfair', family: '"Playfair Display", Georgia, serif', sample: 'Aa', note: 'High contrast' },
  { id: 'jetbrains-mono', name: 'JetBrains Mono', family: '"JetBrains Mono", monospace', sample: 'Aa', note: 'Tabular code' },
];

export function getKeycapFontFamily(id: KeycapFontId): string {
  return KEYCAP_FONTS.find((f) => f.id === id)?.family ?? KEYCAP_FONTS[0].family;
}

export const OUTPUT_TEXT_STYLES: {
  id: OutputTextStyleId;
  name: string;
  preview: string;
}[] = [
  { id: 'normal', name: 'Normal', preview: 'Hello' },
  { id: 'sans-bold', name: 'Sans Bold', preview: '𝗛𝗲𝗹𝗹𝗼' },
  { id: 'sans-italic', name: 'Sans Italic', preview: '𝘏𝘦𝘭𝘭𝘰' },
  { id: 'serif-bold', name: 'Serif Bold', preview: '𝐇𝐞𝐥𝐥𝐨' },
  { id: 'script', name: 'Script', preview: 'ℋℯ𝓁𝓁ℴ' },
  { id: 'double-struck', name: 'Double', preview: 'ℍ𝕖𝕝𝕝𝕠' },
  { id: 'monospace', name: 'Mono', preview: '𝙷𝚎𝚕𝚕𝚘' },
  { id: 'small-caps', name: 'Small Caps', preview: 'ʜᴇʟʟᴏ' },
  { id: 'fullwidth', name: 'Fullwidth', preview: 'Ｈｅｌｌｏ' },
  { id: 'fraktur', name: 'Gothic', preview: '𝕳𝖊𝖑𝖑𝖔' },
];

function mapUnicodeRange(
  input: string,
  upperStart: number,
  lowerStart: number,
  digitStart?: number,
  overrides: Record<string, string> = {}
): string {
  let out = '';
  for (const ch of input) {
    if (overrides[ch]) {
      out += overrides[ch];
      continue;
    }
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) {
      out += String.fromCodePoint(upperStart + (code - 65));
    } else if (code >= 97 && code <= 122) {
      out += String.fromCodePoint(lowerStart + (code - 97));
    } else if (digitStart !== undefined && code >= 48 && code <= 57) {
      out += String.fromCodePoint(digitStart + (code - 48));
    } else {
      out += ch;
    }
  }
  return out;
}

const SMALL_CAPS_MAP: Record<string, string> = {
  a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ғ', g: 'ɢ', h: 'ʜ', i: 'ɪ',
  j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ',
  s: 's', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ',
};

const SCRIPT_OVERRIDES: Record<string, string> = {
  B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ',
  e: 'ℯ', g: 'ℊ', o: 'ℴ',
};

const DOUBLE_STRUCK_OVERRIDES: Record<string, string> = {
  C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ',
};

export function transformOutputText(text: string, style: OutputTextStyleId): string {
  if (!text || style === 'normal') return text;
  switch (style) {
    case 'sans-bold':
      return mapUnicodeRange(text, 0x1d5d4, 0x1d5ee, 0x1d7ec);
    case 'sans-italic':
      return mapUnicodeRange(text, 0x1d608, 0x1d622);
    case 'serif-bold':
      return mapUnicodeRange(text, 0x1d400, 0x1d41a, 0x1d7ce);
    case 'script':
      return mapUnicodeRange(text, 0x1d49c, 0x1d4b6, undefined, SCRIPT_OVERRIDES);
    case 'double-struck':
      return mapUnicodeRange(text, 0x1d538, 0x1d552, 0x1d7d8, DOUBLE_STRUCK_OVERRIDES);
    case 'monospace':
      return mapUnicodeRange(text, 0x1d670, 0x1d68a, 0x1d7f6);
    case 'fraktur':
      return mapUnicodeRange(text, 0x1d56c, 0x1d586);
    case 'small-caps':
      return [...text].map((ch) => SMALL_CAPS_MAP[ch.toLowerCase()] ?? ch).join('');
    case 'fullwidth':
      return [...text]
        .map((ch) => {
          const code = ch.charCodeAt(0);
          if (code === 32) return '\u3000';
          if (code >= 33 && code <= 126) return String.fromCodePoint(0xff01 + (code - 33));
          return ch;
        })
        .join('');
    default:
      return text;
  }
}

export const DEFAULT_TOOLBAR_BUTTONS = [
  'emoji',
  'kitchen',
  'clipboard',
  'editing',
  'ai',
  'voice',
] as const;

export const DEFAULT_CONFIG: KeyboardConfig = {
  themeId: 'obsidian-slate',
  colors: { ...THEME_PRESETS[0].colors },
  backgroundImage: null,
  backgroundDim: 55,
  backgroundBlur: 0,

  keyHeight: 48,
  keyRadius: 8,
  keyShape: 'rounded',
  horizontalGap: 5,
  verticalGap: 7,
  bottomPadding: 10,
  keyBorderWidth: 1,
  keyOpacity: 96,
  keyShadow: true,
  handedMode: 'full',
  showNumberRow: true,
  numberRowCompact: true,
  showToolbar: true,
  toolbarButtons: ['emoji', 'kitchen', 'clipboard', 'editing', 'ai', 'voice'],
  showSymbolHints: true,
  showKeyPopup: true,
  showCommaKey: true,
  showPeriodKey: true,
  showGlobeKey: true,
  showEmojiKey: false,
  spacebarLabelMode: 'language',
  spacebarGestureMode: 'cursor',
  longPressMs: 320,

  keycapFont: 'dm-sans',
  keyLabelSize: 16,
  keyFontWeight: 500,
  outputTextStyle: 'normal',
  uppercaseKeys: false,

  glideEnabled: true,
  showGlideTrail: true,
  trailStyle: 'glow',
  trailWidth: 5,
  trailFadeMs: 420,
  autoSpaceAfterGlide: true,
  swipeSpacebarCursor: true,
  swipeBackspaceDeleteWord: true,
  autoCapitalize: true,

  soundProfile: 'soft',
  soundVolume: 45,
  hapticMs: 12,

  primaryLanguage: 'en',
  enabledLanguages: ['en', 'hi', 'es'],
  customWords: [
    { id: 'cw-1', word: 'My Keyboard', language: 'en', createdAt: 1700000000001 },
    { id: 'cw-2', word: 'namaste', language: 'hi', shortcut: 'nms', createdAt: 1700000000002 },
    { id: 'cw-3', word: 'On my way!', language: 'en', shortcut: 'omw', createdAt: 1700000000003 },
  ],
  autoCorrect: true,
  showPredictions: true,
};
