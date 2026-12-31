import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowBigUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Clipboard,
  ClipboardPaste,
  Copy,
  CornerDownLeft,
  Delete,
  Download,
  Film,
  Globe,
  LayoutGrid,
  Mic,
  MicOff,
  Move,
  Pin,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Scissors,
  Search,
  Send,
  Smile,
  Sparkles,
  Sticker,
  Trash2,
  Type,
  Undo2,
  Volume2,
  VolumeX,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { searchEmojis } from '../data/emojiCatalog';
import { EMOJI_GROUPS, LANGUAGES, LANGUAGE_LIST, SYMBOLS_PAGE_1, SYMBOLS_PAGE_2 } from '../data/languages';
import { getKeycapFontFamily, OUTPUT_TEXT_STYLES, transformOutputText } from '../data/presets';
import { useVoiceTyping } from '../hooks/useVoiceTyping';
import type {
  ClipboardItem,
  KeyboardConfig,
  KeyboardPage,
  KeyRect,
  LanguageCode,
  Point2D,
} from '../types/keyboard';
import {
  KITCHEN_BASE_EMOJIS,
  KITCHEN_MIX_EMOJIS,
  POPULAR_KITCHEN_COMBOS,
  renderEmojiMashupDataUrl,
  type KitchenBlendMode,
} from '../utils/emojiKitchen';
import {
  buildCandidateVocabulary,
  decodeGlidePath,
  getShortcutExpansion,
  getSmartSuggestions,
} from '../utils/glideDecoder';
import { runOfflineAi, type OfflineAiMode } from '../utils/offlineAi';
import { playKeySound, triggerHaptic } from '../utils/soundEngine';
import {
  getGifMotionClass,
  GIF_CATEGORIES,
  GIF_ITEMS,
  renderStickerDataUrl,
  STICKER_ITEMS,
  type GifCategory,
  type GifItem,
  type StickerCategory,
  type WebGifItem,
} from '../utils/stickersAndGifs';

interface LiveKeyboardPhoneProps {
  config: KeyboardConfig;
  onConfigChange: (patch: Partial<KeyboardConfig>) => void;
}

const CLIPBOARD_STORAGE_KEY = 'typecraft_clipboard_v1';

function loadClipboard(): ClipboardItem[] {
  try {
    const raw = localStorage.getItem(CLIPBOARD_STORAGE_KEY);
    if (!raw) {
      return [
        { id: 'clip-1', text: 'On my way, arriving in 10 minutes.', pinned: true, createdAt: 1700000000001 },
        { id: 'clip-2', text: 'Thanks for sending that over!', pinned: false, createdAt: 1700000000002 },
      ];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const AI_MODES = [
  { id: 'reply', label: 'Reply' },
  { id: 'polish', label: 'Polish' },
  { id: 'shorten', label: 'Shorten' },
  { id: 'casual', label: 'Casual' },
  { id: 'formal', label: 'Formal' },
  { id: 'translate', label: 'Translate' },
  { id: 'expand', label: 'Expand' },
] as const;

const KITCHEN_MODES: { id: KitchenBlendMode; label: string }[] = [
  { id: 'duo', label: 'Duo' },
  { id: 'orbit', label: 'Orbit' },
  { id: 'crown', label: 'Crown' },
  { id: 'badge', label: 'Badge' },
  { id: 'spark', label: 'Spark' },
  { id: 'stack', label: 'Stack' },
];

export const LiveKeyboardPhone: React.FC<LiveKeyboardPhoneProps> = ({
  config,
  onConfigChange,
}) => {
  const [text, setText] = useState('Try gliding across keys, AI short text, Emoji Kitchen, or editing ');
  const [history, setHistory] = useState<string[]>([
    'Try gliding across keys, AI short text, Emoji Kitchen, or editing ',
  ]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [cursorPos, setCursorPos] = useState<number>(text.length);
  const [selectionEnd, setSelectionEnd] = useState<number>(text.length);
  const [selectMode, setSelectMode] = useState(false);

  const [shifted, setShifted] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [page, setPage] = useState<KeyboardPage>('alpha');
  const [emojiGroupIdx, setEmojiGroupIdx] = useState(0);
  const [emojiTab, setEmojiTab] = useState<'emoji' | 'stickers' | 'gifs'>('emoji');
  const [emojiSearch, setEmojiSearch] = useState('');
  const [showRecentEmojis, setShowRecentEmojis] = useState(false);
  const [recentEmojis, setRecentEmojis] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('mk_recent_emojis_v1');
      if (!raw) return ['😂', '❤️', '🔥', '👍', '🙏', '✨', '😍', '🎉'];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, 32) : [];
    } catch {
      return ['😂', '❤️', '🔥', '👍', '🙏', '✨', '😍', '🎉'];
    }
  });
  const [stickerCategory, setStickerCategory] = useState<StickerCategory>('all');
  const [gifCategory, setGifCategory] = useState<GifCategory>('all');
  const [gifSearch, setGifSearch] = useState('');
  const [webGifs, setWebGifs] = useState<WebGifItem[]>([]);
  const [webGifSource, setWebGifSource] = useState<'tenor' | 'giphy' | 'none'>('none');
  const [webGifLoading, setWebGifLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeKey, setActiveKey] = useState<{ label: string; x: number; y: number } | null>(null);
  const [glideCandidates, setGlideCandidates] = useState<string[] | null>(null);
  const [lastGlidedLength, setLastGlidedLength] = useState(0);
  const [liveGlidePreview, setLiveGlidePreview] = useState<string | null>(null);
  const [showAllSuggestions, setShowAllSuggestions] = useState(false);
  const [lastGestureNote, setLastGestureNote] = useState<string | null>(null);

  // Emoji Kitchen, Stickers & GIFs state
  const [kitchenA, setKitchenA] = useState('😂');
  const [kitchenB, setKitchenB] = useState('🔥');
  const [kitchenMode, setKitchenMode] = useState<KitchenBlendMode>('orbit');
  const [sentMedia, setSentMedia] = useState<
    (
      | { id: string; kind: 'sticker'; url: string; label: string }
      | { id: string; kind: 'gif'; gif: GifItem; label: string }
      | { id: string; kind: 'webgif'; url: string; label: string }
    )[]
  >([]);

  // Clipboard state
  const [clips, setClips] = useState<ClipboardItem[]>(() => loadClipboard());
  const [clipInput, setClipInput] = useState('');

  // Short Text AI Generator state (defaults to 100% Offline on-device engine)
  const [aiEngine, setAiEngine] = useState<'offline' | 'cloud'>('offline');
  const [aiMode, setAiMode] = useState<OfflineAiMode>('reply');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResults, setAiResults] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keyElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const trailRef = useRef<Point2D[]>([]);
  const rafRef = useRef<number | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const pointerStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastScrubX: number;
    startKey: string | null;
    isGliding: boolean;
    longPressFired: boolean;
    lastShiftTap: number;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastScrubX: 0,
    startKey: null,
    isGliding: false,
    longPressFired: false,
    lastShiftTap: 0,
  });

  useEffect(() => {
    try {
      localStorage.setItem(CLIPBOARD_STORAGE_KEY, JSON.stringify(clips));
    } catch {
      // Ignore storage quota
    }
  }, [clips]);

  const activeLang = LANGUAGES[config.primaryLanguage] ?? LANGUAGES.en;
  const keycapFontFamily = useMemo(() => getKeycapFontFamily(config.keycapFont), [config.keycapFont]);

  const kitchenPreviewUrl = useMemo(
    () => (typeof document === 'undefined' ? '' : renderEmojiMashupDataUrl(kitchenA, kitchenB, kitchenMode, config.colors.modifierBg)),
    [config.colors.modifierBg, kitchenA, kitchenB, kitchenMode]
  );

  const filteredStickers = useMemo(
    () => (stickerCategory === 'all' ? STICKER_ITEMS : STICKER_ITEMS.filter((s) => s.category === stickerCategory)),
    [stickerCategory]
  );

  const filteredGifs = useMemo(() => {
    const q = gifSearch.trim().toLowerCase();
    return GIF_ITEMS.filter((g) => {
      const catOk = gifCategory === 'all' || g.category === gifCategory;
      if (!catOk) return false;
      if (!q) return true;
      return g.label.toLowerCase().includes(q) || g.tags.some((t) => t.includes(q));
    });
  }, [gifCategory, gifSearch]);

  const emojiSearchResults = useMemo(() => searchEmojis(emojiSearch), [emojiSearch]);

  const recordRecentEmoji = useCallback((em: string) => {
    setRecentEmojis((prev) => {
      const next = [em, ...prev.filter((item) => item !== em)].slice(0, 32);
      try {
        localStorage.setItem('mk_recent_emojis_v1', JSON.stringify(next));
      } catch {
        // Ignore quota
      }
      return next;
    });
  }, []);

  // Optional live Tenor / GIPHY web GIF search when API key is configured on server
  useEffect(() => {
    if (page !== 'emoji' || emojiTab !== 'gifs') return;
    let cancelled = false;
    const query = gifSearch.trim() || (gifCategory === 'all' ? '' : gifCategory);
    const timer = window.setTimeout(async () => {
      setWebGifLoading(true);
      try {
        const resp = await fetch(`/api/gifs?q=${encodeURIComponent(query)}&limit=16`);
        if (!resp.ok) return;
        const data = (await resp.json()) as { source?: 'tenor' | 'giphy' | 'none'; items?: WebGifItem[] };
        if (!cancelled) {
          setWebGifSource(data.source ?? 'none');
          setWebGifs(Array.isArray(data.items) ? data.items : []);
        }
      } catch {
        if (!cancelled) setWebGifSource('none');
      } finally {
        if (!cancelled) setWebGifLoading(false);
      }
    }, 260);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [page, emojiTab, gifSearch, gifCategory]);

  const vocabulary = useMemo(
    () => buildCandidateVocabulary(config.primaryLanguage, config.enabledLanguages, config.customWords),
    [config.primaryLanguage, config.enabledLanguages, config.customWords]
  );

  const pushHistory = useCallback(
    (nextText: string) => {
      setText(nextText);
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIdx + 1);
        if (sliced[sliced.length - 1] === nextText) return sliced;
        const appended = [...sliced, nextText].slice(-40);
        setHistoryIdx(appended.length - 1);
        return appended;
      });
    },
    [historyIdx]
  );

  const addClip = useCallback((raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    setClips((prev) => {
      if (prev.some((c) => c.text === clean)) return prev;
      return [{ id: `clip-${Date.now()}`, text: clean, pinned: false, createdAt: Date.now() }, ...prev].slice(0, 30);
    });
  }, []);

  // Sync textarea cursor & selection range
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const start = Math.min(cursorPos, selectionEnd, text.length);
    const end = Math.min(Math.max(cursorPos, selectionEnd), text.length);
    if (document.activeElement !== el || page === 'editing') {
      try {
        el.setSelectionRange(start, end);
      } catch {
        // Ignore
      }
    }
  }, [cursorPos, selectionEnd, text, page]);

  const showTransientNote = useCallback((msg: string) => {
    setLastGestureNote(msg);
    window.setTimeout(() => {
      setLastGestureNote((curr) => (curr === msg ? null : curr));
    }, 1800);
  }, []);

  const insertAtCursor = useCallback(
    (rawText: string, applyFontStyle = true) => {
      const styled = applyFontStyle ? transformOutputText(rawText, config.outputTextStyle) : rawText;
      const start = Math.min(cursorPos, selectionEnd, text.length);
      const end = Math.min(Math.max(cursorPos, selectionEnd), text.length);
      const next = text.slice(0, start) + styled + text.slice(end);
      pushHistory(next);
      const nextPos = start + styled.length;
      setCursorPos(nextPos);
      setSelectionEnd(nextPos);
    },
    [config.outputTextStyle, cursorPos, selectionEnd, text, pushHistory]
  );

  const voice = useVoiceTyping(activeLang.speechLocale, (spoken) => {
    insertAtCursor(spoken + ' ', true);
    setGlideCandidates(null);
    setLastGlidedLength(0);
    setLastGestureNote(`Voice · ${activeLang.name}`);
  });

  // Measure alpha key bounding boxes relative to grid container
  const measureAlphaKeys = useCallback((): KeyRect[] => {
    const grid = gridRef.current;
    if (!grid) return [];
    const gRect = grid.getBoundingClientRect();
    const out: KeyRect[] = [];
    keyElsRef.current.forEach((el, keyLabel) => {
      if (!el || !el.isConnected) return;
      const r = el.getBoundingClientRect();
      const x = r.left - gRect.left;
      const y = r.top - gRect.top;
      out.push({
        label: keyLabel,
        normLabel: keyLabel.toLowerCase(),
        x,
        y,
        w: r.width,
        h: r.height,
        cx: x + r.width / 2,
        cy: y + r.height / 2,
      });
    });
    return out;
  }, []);

  // Animate fading glide ribbon canvas
  const drawTrailFrame = useCallback(() => {
    const canvas = canvasRef.current;
    const grid = gridRef.current;
    if (!canvas || !grid) return;

    const dpr = window.devicePixelRatio || 1;
    const width = grid.clientWidth;
    const height = grid.clientHeight;
    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const now = performance.now();
    const maxAge = Math.max(180, config.trailFadeMs);
    const pts = trailRef.current.filter((p) => now - p.t < maxAge);
    trailRef.current = pts;

    if (config.showGlideTrail && pts.length > 1) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = config.trailStyle === 'glow' ? config.colors.trailColor : 'transparent';
      ctx.shadowBlur = config.trailStyle === 'glow' ? 12 : 0;

      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const age = now - p1.t;
        const life = Math.max(0, 1 - age / maxAge);
        const progress = i / pts.length;
        const w =
          config.trailStyle === 'tapered'
            ? Math.max(1.5, config.trailWidth * progress * (0.4 + 0.6 * life))
            : Math.max(1.5, config.trailWidth * life);

        ctx.beginPath();
        ctx.strokeStyle = hexToRgba(config.colors.trailColor, life * (config.trailStyle === 'glow' ? 0.92 : 0.85));
        ctx.lineWidth = w;
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }

    if (pts.length > 0) {
      rafRef.current = requestAnimationFrame(drawTrailFrame);
    } else {
      rafRef.current = null;
    }
  }, [config.colors.trailColor, config.showGlideTrail, config.trailFadeMs, config.trailStyle, config.trailWidth]);

  const ensureTrailLoop = useCallback(() => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(drawTrailFrame);
    }
  }, [drawTrailFrame]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (longPressTimerRef.current !== null) window.clearTimeout(longPressTimerRef.current);
    };
  }, []);

  // Derive keycap style based on deep keyShape setting
  const getKeyVisualStyle = (
    variant: 'alpha' | 'mod' | 'accent',
    heightPx: number
  ): React.CSSProperties => {
    const keyBgRgba = hexToRgba(config.colors.keyBg, config.keyOpacity / 100);
    const modBgRgba = hexToRgba(config.colors.modifierBg, Math.min(1, config.keyOpacity / 100 + 0.04));

    const radius =
      config.keyShape === 'pill'
        ? 999
        : config.keyShape === 'square'
        ? 2
        : config.keyRadius;

    const bg =
      variant === 'accent'
        ? config.colors.accentBg
        : config.keyShape === 'outlined' || config.keyShape === 'flat'
        ? config.keyShape === 'outlined'
          ? 'transparent'
          : variant === 'mod'
          ? modBgRgba
          : keyBgRgba
        : variant === 'mod'
        ? modBgRgba
        : keyBgRgba;

    const border =
      variant === 'accent'
        ? 'none'
        : config.keyShape === 'outlined'
        ? `1.5px solid ${config.colors.borderColor}`
        : config.keyShape === 'flat'
        ? 'none'
        : config.keyBorderWidth > 0
        ? `${config.keyBorderWidth}px solid ${config.colors.borderColor}`
        : 'none';

    const shadow =
      config.keyShape === 'raised'
        ? '0 3px 0 rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.12)'
        : config.keyShape === 'flat' || config.keyShape === 'outlined'
        ? 'none'
        : config.keyShadow
        ? '0 1.5px 0 rgba(0,0,0,0.28)'
        : 'none';

    return {
      height: `${heightPx}px`,
      borderRadius: `${radius}px`,
      backgroundColor: bg,
      color: variant === 'accent' ? config.colors.accentText : config.colors.keyText,
      border,
      boxShadow: shadow,
      fontFamily: keycapFontFamily,
    };
  };

  // Commit key actions
  const handleCharacterKey = useCallback(
    (rawChar: string) => {
      playKeySound(config.soundProfile, config.soundVolume, false);
      triggerHaptic(config.hapticMs);
      setGlideCandidates(null);
      setLastGlidedLength(0);

      const useUpper = shifted || capsLock;
      const char = useUpper ? rawChar.toUpperCase() : rawChar;
      insertAtCursor(char, true);

      if (shifted && !capsLock) {
        setShifted(false);
      }
    },
    [capsLock, config.hapticMs, config.soundProfile, config.soundVolume, insertAtCursor, shifted]
  );

  const handleSpace = useCallback(() => {
    playKeySound(config.soundProfile, config.soundVolume, true);
    triggerHaptic(config.hapticMs);

    const before = text.slice(0, cursorPos);
    const match = before.match(/([^\s.,!?;:]+)$/);
    const word = match ? match[1] : '';

    if (word) {
      const expanded = getShortcutExpansion(word, config.customWords);
      if (expanded) {
        const styled = transformOutputText(expanded + ' ', config.outputTextStyle);
        const start = cursorPos - word.length;
        const next = before.slice(0, start) + styled + text.slice(cursorPos);
        pushHistory(next);
        setCursorPos(start + styled.length);
        setSelectionEnd(start + styled.length);
        showTransientNote(`Expanded "${word}"`);
        return;
      }
    }

    insertAtCursor(' ', false);
    setGlideCandidates(null);
    setLastGlidedLength(0);
    if (config.autoCapitalize && before.trimEnd().match(/[.!?]$/)) {
      setShifted(true);
    }
  }, [config.autoCapitalize, config.customWords, config.hapticMs, config.outputTextStyle, config.soundProfile, config.soundVolume, cursorPos, insertAtCursor, pushHistory, showTransientNote, text]);

  const handleBackspace = useCallback(
    (deleteWholeWord = false) => {
      playKeySound(config.soundProfile, config.soundVolume, true);
      triggerHaptic(config.hapticMs);
      setGlideCandidates(null);
      setLastGlidedLength(0);

      const start = Math.min(cursorPos, selectionEnd, text.length);
      const end = Math.min(Math.max(cursorPos, selectionEnd), text.length);
      if (end > start) {
        pushHistory(text.slice(0, start) + text.slice(end));
        setCursorPos(start);
        setSelectionEnd(start);
        return;
      }

      if (start === 0) return;
      if (deleteWholeWord) {
        const before = text.slice(0, start);
        const trimmed = before.trimEnd();
        const lastSpace = trimmed.lastIndexOf(' ');
        const cutStart = lastSpace >= 0 ? lastSpace + 1 : 0;
        pushHistory(text.slice(0, cutStart) + text.slice(start));
        setCursorPos(cutStart);
        setSelectionEnd(cutStart);
        showTransientNote('Deleted word');
        return;
      }
      const beforeChars = Array.from(text.slice(0, start));
      const removed = beforeChars.pop() ?? '';
      const newPos = start - removed.length;
      pushHistory(text.slice(0, newPos) + text.slice(start));
      setCursorPos(newPos);
      setSelectionEnd(newPos);
    },
    [config.hapticMs, config.soundProfile, config.soundVolume, cursorPos, selectionEnd, text, pushHistory, showTransientNote]
  );

  const handleEnter = useCallback(() => {
    playKeySound(config.soundProfile, config.soundVolume, true);
    triggerHaptic(config.hapticMs);
    insertAtCursor('\n', false);
    setGlideCandidates(null);
    setLastGlidedLength(0);
    if (config.autoCapitalize) setShifted(true);
  }, [config.autoCapitalize, config.hapticMs, config.soundProfile, config.soundVolume, insertAtCursor]);

  const handleShiftTap = useCallback(() => {
    playKeySound(config.soundProfile, config.soundVolume, true);
    triggerHaptic(config.hapticMs);
    const now = Date.now();
    if (now - pointerStateRef.current.lastShiftTap < 320) {
      setCapsLock(true);
      setShifted(true);
    } else if (capsLock) {
      setCapsLock(false);
      setShifted(false);
    } else {
      setShifted((s) => !s);
    }
    pointerStateRef.current.lastShiftTap = now;
  }, [capsLock, config.hapticMs, config.soundProfile, config.soundVolume]);

  const applySuggestion = useCallback(
    (word: string) => {
      playKeySound(config.soundProfile, config.soundVolume, false);
      triggerHaptic(config.hapticMs);
      const styled = transformOutputText(word, config.outputTextStyle);
      const suffix = ' ';

      if (glideCandidates && lastGlidedLength > 0) {
        const start = Math.max(0, cursorPos - lastGlidedLength);
        const next = text.slice(0, start) + styled + suffix + text.slice(cursorPos);
        pushHistory(next);
        const nextPos = start + styled.length + suffix.length;
        setCursorPos(nextPos);
        setSelectionEnd(nextPos);
        setGlideCandidates(null);
        setLastGlidedLength(0);
        return;
      }

      const before = text.slice(0, cursorPos);
      const match = before.match(/([^\s.,!?;:]+)$/);
      const start = match ? cursorPos - match[1].length : cursorPos;
      const next = text.slice(0, start) + styled + suffix + text.slice(cursorPos);
      pushHistory(next);
      const nextPos = start + styled.length + suffix.length;
      setCursorPos(nextPos);
      setSelectionEnd(nextPos);
    },
    [config.hapticMs, config.outputTextStyle, config.soundProfile, config.soundVolume, cursorPos, glideCandidates, lastGlidedLength, pushHistory, text]
  );

  // Cycle language helper
  const cycleLanguage = useCallback(() => {
    const list = config.enabledLanguages.length > 0 ? config.enabledLanguages : (['en'] as LanguageCode[]);
    const idx = list.indexOf(config.primaryLanguage);
    const next = list[(idx + 1) % list.length];
    onConfigChange({ primaryLanguage: next });
    showTransientNote(`Language · ${LANGUAGES[next].name}`);
  }, [config.enabledLanguages, config.primaryLanguage, onConfigChange, showTransientNote]);

  // Text editing D-pad helpers
  const moveCaret = (dir: 'left' | 'right' | 'up' | 'down' | 'start' | 'end') => {
    playKeySound(config.soundProfile, config.soundVolume, false);
    triggerHaptic(config.hapticMs);
    let target = selectMode ? selectionEnd : cursorPos;
    if (dir === 'left') target = Math.max(0, target - 1);
    else if (dir === 'right') target = Math.min(text.length, target + 1);
    else if (dir === 'start') target = 0;
    else if (dir === 'end') target = text.length;
    else if (dir === 'up') target = Math.max(0, target - 28);
    else if (dir === 'down') target = Math.min(text.length, target + 28);

    if (selectMode) {
      setSelectionEnd(target);
    } else {
      setCursorPos(target);
      setSelectionEnd(target);
    }
    textareaRef.current?.focus();
  };

  const handleSelectAll = () => {
    setCursorPos(0);
    setSelectionEnd(text.length);
    setSelectMode(true);
    textareaRef.current?.focus();
    showTransientNote('Selected all');
  };

  const handleCopySelection = () => {
    const start = Math.min(cursorPos, selectionEnd);
    const end = Math.max(cursorPos, selectionEnd);
    const chunk = end > start ? text.slice(start, end) : text;
    if (!chunk) return;
    navigator.clipboard?.writeText(chunk).catch(() => {});
    addClip(chunk);
    showTransientNote('Copied to clipboard');
  };

  const handleCutSelection = () => {
    const start = Math.min(cursorPos, selectionEnd);
    const end = Math.max(cursorPos, selectionEnd);
    if (end <= start) return;
    const chunk = text.slice(start, end);
    navigator.clipboard?.writeText(chunk).catch(() => {});
    addClip(chunk);
    pushHistory(text.slice(0, start) + text.slice(end));
    setCursorPos(start);
    setSelectionEnd(start);
    setSelectMode(false);
    showTransientNote('Cut to clipboard');
  };

  const handlePasteSystem = async () => {
    try {
      const pasted = await navigator.clipboard.readText();
      if (pasted) {
        addClip(pasted);
        insertAtCursor(pasted, false);
        showTransientNote('Pasted text');
      }
    } catch {
      if (clips[0]) {
        insertAtCursor(clips[0].text, false);
        showTransientNote('Pasted latest clip');
      } else {
        showTransientNote('Clipboard access blocked');
      }
    }
  };

  const handleUndo = () => {
    if (historyIdx <= 0) return;
    const nextIdx = historyIdx - 1;
    setHistoryIdx(nextIdx);
    const val = history[nextIdx];
    setText(val);
    setCursorPos(val.length);
    setSelectionEnd(val.length);
    showTransientNote('Undone');
  };

  const handleRedo = () => {
    if (historyIdx >= history.length - 1) return;
    const nextIdx = historyIdx + 1;
    setHistoryIdx(nextIdx);
    const val = history[nextIdx];
    setText(val);
    setCursorPos(val.length);
    setSelectionEnd(val.length);
    showTransientNote('Redone');
  };

  // Short Text AI Generator handler (Offline on-device OR Cloud Gemini)
  const runAiGenerate = async (forceEngine?: 'offline' | 'cloud') => {
    const engine = forceEngine ?? aiEngine;
    const sourceText = aiPrompt.trim() || text.trim();
    setAiError(null);

    if (engine === 'offline') {
      const results = runOfflineAi(aiMode, sourceText, activeLang.name);
      setAiResults(results);
      showTransientNote(`Offline AI · ${aiMode}`);
      return;
    }

    setAiLoading(true);
    setAiResults([]);
    try {
      const resp = await fetch('/api/ai-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: aiMode,
          text: sourceText,
          language: activeLang.name,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Cloud AI unavailable.');
      }
      setAiResults(Array.isArray(data.suggestions) ? data.suggestions : []);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Cloud AI unavailable.');
    } finally {
      setAiLoading(false);
    }
  };

  // Pointer handlers on alpha keyboard grid
  const handleGridPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const grid = gridRef.current;
    if (!grid) return;
    const target = (e.target as HTMLElement).closest('button[data-key]') as HTMLButtonElement | null;
    const keyName = target?.dataset.key ?? null;
    if (!keyName) return;

    const rect = grid.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    pointerStateRef.current = {
      ...pointerStateRef.current,
      active: true,
      pointerId: e.pointerId,
      startX: x,
      startY: y,
      lastScrubX: x,
      startKey: keyName,
      isGliding: false,
      longPressFired: false,
    };

    try {
      grid.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }

    if (target && config.showKeyPopup && keyName.length <= 2) {
      const kRect = target.getBoundingClientRect();
      setActiveKey({
        label: shifted || capsLock || config.uppercaseKeys ? keyName.toUpperCase() : keyName,
        x: kRect.left - rect.left + kRect.width / 2,
        y: kRect.top - rect.top,
      });
    }

    // Long-press top letter row to input corner number hint (1-0)
    if (page === 'alpha' && !config.showNumberRow && config.showSymbolHints && keyName.length === 1) {
      const topRow = activeLang.rows[0] ?? [];
      const topIdx = topRow.findIndex((ch) => ch.toLowerCase() === keyName.toLowerCase());
      const hintDigit = topIdx >= 0 && topIdx < activeLang.hintRow.length ? activeLang.hintRow[topIdx] : null;
      if (hintDigit && target) {
        const kRect = target.getBoundingClientRect();
        longPressTimerRef.current = window.setTimeout(() => {
          pointerStateRef.current.longPressFired = true;
          playKeySound(config.soundProfile, config.soundVolume, false);
          triggerHaptic(config.hapticMs);
          insertAtCursor(hintDigit, false);
          setActiveKey(
            config.showKeyPopup
              ? {
                  label: hintDigit,
                  x: kRect.left - rect.left + kRect.width / 2,
                  y: kRect.top - rect.top,
                }
              : null
          );
          showTransientNote(`Number · ${hintDigit}`);
        }, Math.max(150, config.longPressMs));
      }
    }

    if (config.glideEnabled && page === 'alpha' && keyName.length === 1) {
      trailRef.current.push({ x, y, t: performance.now() });
      ensureTrailLoop();
    }
  };

  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerStateRef.current;
    if (!state.active || !gridRef.current) return;

    const rect = gridRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (state.startKey === 'SPACE' && config.spacebarGestureMode === 'cursor') {
      const delta = x - state.lastScrubX;
      if (Math.abs(delta) >= 12) {
        const step = delta > 0 ? 1 : -1;
        const nextPos = Math.max(0, Math.min(text.length, cursorPos + step));
        setCursorPos(nextPos);
        setSelectionEnd(nextPos);
        state.lastScrubX = x;
        setActiveKey(null);
        showTransientNote(step > 0 ? 'Cursor right' : 'Cursor left');
      }
      return;
    }

    if (state.startKey === 'DEL' && config.swipeBackspaceDeleteWord) {
      return;
    }

    if (config.glideEnabled && page === 'alpha' && state.startKey && state.startKey.length === 1) {
      const dist = Math.hypot(x - state.startX, y - state.startY);
      if (dist > 18) {
        state.isGliding = true;
        setActiveKey(null);
        if (longPressTimerRef.current !== null) {
          window.clearTimeout(longPressTimerRef.current);
          longPressTimerRef.current = null;
        }
      }
      if (state.isGliding) {
        trailRef.current.push({ x, y, t: performance.now() });
        ensureTrailLoop();
        if (trailRef.current.length % 4 === 0) {
          const matches = decodeGlidePath(trailRef.current.slice(-60), measureAlphaKeys(), vocabulary);
          if (matches.length > 0) setLiveGlidePreview(matches[0].word);
        }
      }
    }
  };

  const handleGridPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerStateRef.current;
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (!state.active || !gridRef.current) return;

    const rect = gridRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const dx = x - state.startX;

    state.active = false;
    setActiveKey(null);
    setLiveGlidePreview(null);

    try {
      gridRef.current.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }

    if (state.longPressFired) {
      state.longPressFired = false;
      trailRef.current = [];
      return;
    }

    if (state.startKey === 'DEL') {
      handleBackspace(config.swipeBackspaceDeleteWord && dx < -38);
      trailRef.current = [];
      return;
    }
    if (state.startKey === 'SPACE') {
      if (config.spacebarGestureMode === 'language' && Math.abs(dx) > 28) {
        cycleLanguage();
      } else if (Math.abs(dx) < 12) {
        handleSpace();
      }
      trailRef.current = [];
      return;
    }
    if (state.startKey === 'SHIFT') {
      handleShiftTap();
      return;
    }
    if (state.startKey === 'ENTER') {
      handleEnter();
      return;
    }
    if (state.startKey === 'SYM') {
      playKeySound(config.soundProfile, config.soundVolume, true);
      setPage(page === 'alpha' ? 'symbols1' : 'alpha');
      return;
    }
    if (state.startKey === 'SYM2') {
      playKeySound(config.soundProfile, config.soundVolume, true);
      setPage(page === 'symbols1' ? 'symbols2' : 'symbols1');
      return;
    }
    if (state.startKey === 'LANG') {
      playKeySound(config.soundProfile, config.soundVolume, true);
      cycleLanguage();
      return;
    }
    if (state.startKey === 'EMOJI') {
      playKeySound(config.soundProfile, config.soundVolume, true);
      setPage(page === 'emoji' ? 'alpha' : 'emoji');
      return;
    }

    if (state.isGliding && trailRef.current.length >= 3) {
      const matches = decodeGlidePath(trailRef.current, measureAlphaKeys(), vocabulary);
      if (matches.length > 0) {
        const winner = matches[0].word;
        const output = shifted || capsLock ? winner[0].toUpperCase() + winner.slice(1) : winner;
        const styled = transformOutputText(output, config.outputTextStyle);
        const suffix = config.autoSpaceAfterGlide ? ' ' : '';

        playKeySound(config.soundProfile, config.soundVolume, false);
        triggerHaptic(config.hapticMs);

        const pos = Math.min(cursorPos, text.length);
        const needLeadingSpace = pos > 0 && !/\s/.test(text[pos - 1]);
        const insert = (needLeadingSpace ? ' ' : '') + styled + suffix;
        pushHistory(text.slice(0, pos) + insert + text.slice(pos));
        const nextPos = pos + insert.length;
        setCursorPos(nextPos);
        setSelectionEnd(nextPos);
        setLastGlidedLength(insert.length - (needLeadingSpace ? 1 : 0));
        setGlideCandidates(matches.map((m) => m.word));
        setShifted(false);
        showTransientNote(`Glide · "${winner}"`);
        return;
      }
    }

    if (state.startKey && state.startKey.length <= 2 && state.startKey !== ' ') {
      handleCharacterKey(state.startKey);
    }
  };

  const runGlideDemo = useCallback(() => {
    if (page !== 'alpha') setPage('alpha');
    const demoWord = config.primaryLanguage === 'es' ? 'hola' : config.primaryLanguage === 'de' ? 'hallo' : 'hello';
    window.setTimeout(() => {
      const keys = measureAlphaKeys();
      const map = new Map(keys.map((k) => [k.normLabel, k]));
      const waypoints = [...demoWord].map((ch) => map.get(ch)).filter((k): k is KeyRect => Boolean(k));
      if (waypoints.length < 2) return;

      trailRef.current = [];
      let step = 0;
      const totalSteps = 26;
      const timer = window.setInterval(() => {
        const progress = step / totalSteps;
        const segFloat = progress * (waypoints.length - 1);
        const segIdx = Math.min(waypoints.length - 2, Math.floor(segFloat));
        const localT = segFloat - segIdx;
        const a = waypoints[segIdx];
        const b = waypoints[segIdx + 1];
        trailRef.current.push({ x: a.cx + (b.cx - a.cx) * localT, y: a.cy + (b.cy - a.cy) * localT, t: performance.now() });
        setLiveGlidePreview(demoWord);
        ensureTrailLoop();
        step++;
        if (step > totalSteps) {
          window.clearInterval(timer);
          setLiveGlidePreview(null);
          const styled = transformOutputText(demoWord, config.outputTextStyle) + (config.autoSpaceAfterGlide ? ' ' : '');
          const pos = Math.min(cursorPos, text.length);
          const needSpace = pos > 0 && !/\s/.test(text[pos - 1]);
          const insert = (needSpace ? ' ' : '') + styled;
          pushHistory(text.slice(0, pos) + insert + text.slice(pos));
          const nextPos = pos + insert.length;
          setCursorPos(nextPos);
          setSelectionEnd(nextPos);
          setLastGlidedLength(styled.length);
          setGlideCandidates(demoWord === 'hello' ? ['hello', 'world', 'great'] : [demoWord]);
          showTransientNote(`Glide demo · "${demoWord}"`);
          playKeySound(config.soundProfile, config.soundVolume, false);
        }
      }, 22);
    }, 80);
  }, [config.autoSpaceAfterGlide, config.outputTextStyle, config.primaryLanguage, config.soundProfile, config.soundVolume, cursorPos, ensureTrailLoop, measureAlphaKeys, page, pushHistory, showTransientNote, text]);

  const suggestions = useMemo(() => {
    if (glideCandidates && glideCandidates.length > 0) return glideCandidates.slice(0, 10);
    if (!config.showPredictions) return [];
    const before = text.slice(0, cursorPos);
    return getSmartSuggestions(before, config.primaryLanguage, config.enabledLanguages, config.customWords, 10);
  }, [config.customWords, config.enabledLanguages, config.primaryLanguage, config.showPredictions, cursorPos, glideCandidates, text]);

  const cycleHandedMode = useCallback(() => {
    const order = ['full', 'right', 'left', 'split'] as const;
    const idx = order.indexOf(config.handedMode);
    const next = order[(idx + 1) % order.length];
    onConfigChange({ handedMode: next });
    const label = next === 'full' ? 'Full' : next === 'right' ? 'Right Hand' : next === 'left' ? 'Left Hand' : 'Split';
    showTransientNote(`Layout · ${label}`);
  }, [config.handedMode, onConfigChange, showTransientNote]);

  const cycleOutputStyle = useCallback(() => {
    const idx = OUTPUT_TEXT_STYLES.findIndex((s) => s.id === config.outputTextStyle);
    const next = OUTPUT_TEXT_STYLES[(idx + 1) % OUTPUT_TEXT_STYLES.length];
    onConfigChange({ outputTextStyle: next.id });
    showTransientNote(`Font · ${next.name}`);
  }, [config.outputTextStyle, onConfigChange, showTransientNote]);

  const rows = useMemo(() => {
    if (page === 'symbols1') return SYMBOLS_PAGE_1;
    if (page === 'symbols2') return SYMBOLS_PAGE_2;
    return shifted || capsLock || config.uppercaseKeys ? activeLang.shiftedRows : activeLang.rows;
  }, [activeLang.rows, activeLang.shiftedRows, capsLock, config.uppercaseKeys, page, shifted]);

  const copyOutput = () => {
    navigator.clipboard?.writeText(text).then(() => {
      addClip(text);
      setCopied(true);
      showTransientNote('Copied & saved');
      window.setTimeout(() => setCopied(false), 1500);
    }).catch(() => {
      addClip(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    });
  };

  const drawerTitle =
    page === 'more'
      ? 'All Features'
      : page === 'emoji'
      ? emojiTab === 'stickers'
        ? 'Stickers'
        : emojiTab === 'gifs'
        ? 'GIFs'
        : 'Emoji'
      : page === 'kitchen'
      ? 'Emoji Kitchen'
      : page === 'clipboard'
      ? 'Clipboard'
      : page === 'editing'
      ? 'Text Editing'
      : page === 'ai'
      ? 'AI Writer'
      : '';

  const spacebarText =
    config.spacebarLabelMode === 'brand'
      ? 'My Keyboard'
      : config.spacebarLabelMode === 'hidden'
      ? ''
      : activeLang.name;

  const isDrawerPage =
    page === 'emoji' ||
    page === 'kitchen' ||
    page === 'clipboard' ||
    page === 'editing' ||
    page === 'ai' ||
    page === 'more';
  const numRowH = config.numberRowCompact ? Math.max(30, config.keyHeight - 12) : config.keyHeight;

  return (
    <div className="flex flex-col items-center w-full">
      {/* Sleek Android Phone Frame */}
      <div className="relative w-full max-w-[404px] rounded-[36px] bg-[#14171D] p-[10px] shadow-[0_24px_60px_-20px_rgba(15,23,42,0.45)] ring-1 ring-black/15 dark:ring-white/10">
        <div className="relative flex flex-col overflow-hidden rounded-[28px] bg-[#FFFFFF] dark:bg-[#11151C] text-slate-900 dark:text-slate-100">
          {/* Status Bar */}
          <div className="flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span className="font-mono-tech">09:41</span>
            <div className="h-3 w-3 rounded-full bg-[#111419]" aria-hidden="true" />
            <span className="font-mono-tech">5G · 94%</span>
          </div>

          {/* Test Composer Area */}
          <div className="flex flex-col px-4 pt-2 pb-2.5 min-h-[158px]">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800/80">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                  Test Message
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {activeLang.name} · {activeLang.layoutLabel}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={runGlideDemo}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors whitespace-nowrap"
                  title="Watch live glide typing demo"
                >
                  <Play className="w-3 h-3" />
                  Demo
                </button>
                <button
                  type="button"
                  onClick={copyOutput}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Copy & save to clipboard manager"
                  aria-label="Copy text"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    pushHistory('');
                    setCursorPos(0);
                    setSelectionEnd(0);
                    setGlideCandidates(null);
                  }}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Clear text"
                  aria-label="Clear text"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Sent Emoji Kitchen Stickers & Animated GIFs Strip */}
            {sentMedia.length > 0 && (
              <div className="flex items-center gap-2 pt-2 overflow-x-auto tc-scroll">
                {sentMedia.map((item) => (
                  <div key={item.id} className="relative shrink-0 group">
                    {item.kind === 'sticker' ? (
                      <img
                        src={item.url}
                        alt={item.label}
                        className="w-12 h-12 rounded-xl object-contain bg-slate-100 dark:bg-slate-800/60 p-0.5"
                      />
                    ) : item.kind === 'webgif' ? (
                      <div className="relative w-16 h-12 rounded-xl overflow-hidden bg-slate-900 shadow-sm">
                        <img
                          src={item.url}
                          alt={item.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-0.5 left-0.5 px-1 py-[1px] rounded bg-black/60 text-[6.5px] font-bold text-white leading-none">
                          GIF
                        </span>
                      </div>
                    ) : (
                      <div
                        className="relative w-16 h-12 rounded-xl overflow-hidden flex flex-col items-center justify-center shadow-sm"
                        style={{
                          background: `linear-gradient(135deg, ${item.gif.bgFrom}, ${item.gif.bgTo})`,
                        }}
                      >
                        <span className={`text-xl leading-none ${getGifMotionClass(item.gif.motion)}`}>
                          {item.gif.emoji}
                        </span>
                        <span className="mt-0.5 text-[7.5px] font-extrabold tracking-wide text-white leading-none drop-shadow">
                          {item.gif.label}
                        </span>
                        <span className="absolute top-0.5 left-0.5 px-1 py-[1px] rounded bg-black/55 text-[6.5px] font-bold text-white leading-none">
                          GIF
                        </span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setSentMedia((prev) => prev.filter((x) => x.id !== item.id))}
                      className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Remove media"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <textarea
              ref={textareaRef}
              value={text}
              dir={activeLang.rtl ? 'rtl' : 'ltr'}
              onChange={(e) => {
                pushHistory(e.target.value);
                setCursorPos(e.target.selectionStart ?? e.target.value.length);
                setSelectionEnd(e.target.selectionEnd ?? e.target.value.length);
              }}
              onClick={(e) => {
                const el = e.target as HTMLTextAreaElement;
                setCursorPos(el.selectionStart ?? text.length);
                setSelectionEnd(el.selectionEnd ?? text.length);
              }}
              onKeyUp={(e) => {
                const el = e.target as HTMLTextAreaElement;
                setCursorPos(el.selectionStart ?? text.length);
                setSelectionEnd(el.selectionEnd ?? text.length);
              }}
              placeholder="Tap keys, glide letters, dictate, or open AI / Kitchen / Clipboard..."
              className="mt-2 flex-1 w-full resize-none bg-transparent text-[14.5px] leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none min-h-[76px]"
            />

            <div className="flex items-center justify-between gap-2 min-h-[18px] pt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {voice.isListening ? (
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium truncate">
                  <span className="truncate">{voice.interimText || `Listening (${activeLang.speechLocale})...`}</span>
                </div>
              ) : voice.error ? (
                <button type="button" onClick={voice.clearError} className="text-amber-600 dark:text-amber-400 truncate text-left">
                  {voice.error}
                </button>
              ) : lastGestureNote ? (
                <span className="text-blue-600 dark:text-blue-400 font-medium truncate">{lastGestureNote}</span>
              ) : (
                <span className="truncate">
                  {config.outputTextStyle !== 'normal' ? `Font style: ${config.outputTextStyle}` : 'Tap More for features · tap a suggestion'}
                </span>
              )}
              <span className="font-mono-tech shrink-0">{text.length} ch</span>
            </div>
          </div>

          {/* LIVE TYPECRAFT KEYBOARD DOCK */}
          <div
            className="relative overflow-hidden select-none no-select transition-colors duration-150"
            style={{
              backgroundColor: config.colors.canvasBg,
              paddingBottom: `${config.bottomPadding}px`,
            }}
          >
            {config.backgroundImage && (
              <>
                <img
                  src={config.backgroundImage}
                  alt="Keyboard background theme"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover pointer-events-none"
                  style={{
                    filter: config.backgroundBlur > 0 ? `blur(${config.backgroundBlur}px)` : undefined,
                  }}
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ backgroundColor: `rgba(0, 0, 0, ${config.backgroundDim / 100})` }}
                />
              </>
            )}

            {/* Minimal Top Bar: More Button + Word Suggestions Only */}
            {(config.showToolbar || config.showPredictions || liveGlidePreview) && (
              <div
                className="relative z-10"
                style={{
                  backgroundColor: config.backgroundImage
                    ? hexToRgba(config.colors.toolbarBg, 0.78)
                    : config.colors.toolbarBg,
                  borderBottom: `1px solid ${hexToRgba(config.colors.borderColor, 0.45)}`,
                }}
              >
                <div className="flex items-center h-10 px-2 gap-1.5">
                  {/* More button (all features drop from here) */}
                  {config.showToolbar && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowAllSuggestions(false);
                        setPage(page === 'more' ? 'alpha' : 'more');
                      }}
                      className="inline-flex items-center gap-1 h-8 px-2 rounded-lg shrink-0 text-[11px] font-semibold hover:bg-white/10 transition-colors"
                      style={{
                        backgroundColor: page === 'more' ? config.colors.accentBg : hexToRgba(config.colors.modifierBg, 0.75),
                        color: page === 'more' ? config.colors.accentText : config.colors.keyText,
                      }}
                      title="More features"
                      aria-label="More features"
                      aria-expanded={page === 'more'}
                    >
                      <LayoutGrid className="w-[14px] h-[14px]" />
                      <span>More</span>
                    </button>
                  )}

                  {/* Center Area: Word Suggestions when typing, or active drawer title */}
                  {isDrawerPage ? (
                    <div className="flex-1 flex items-center justify-between gap-2 min-w-0 pl-1">
                      <span
                        className="text-xs font-semibold truncate"
                        style={{ color: config.colors.keyText }}
                      >
                        {drawerTitle}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPage('alpha')}
                        className="px-2.5 py-1 text-[11px] font-semibold rounded-md shrink-0 hover:opacity-90 transition-opacity"
                        style={{ backgroundColor: hexToRgba(config.colors.modifierBg, 0.9), color: config.colors.keyText }}
                      >
                        ABC
                      </button>
                    </div>
                  ) : liveGlidePreview ? (
                    <div className="flex-1 flex items-center justify-center min-w-0">
                      <span
                        className="text-xs font-semibold px-2.5 py-0.5 rounded-md truncate"
                        style={{ backgroundColor: config.colors.accentBg, color: config.colors.accentText }}
                      >
                        {liveGlidePreview}
                      </span>
                    </div>
                  ) : config.showPredictions ? (
                    <>
                      <div className="flex-1 flex items-center overflow-x-auto no-scrollbar divide-x divide-white/10 min-w-0">
                        {suggestions.slice(0, 6).map((word, idx) => (
                          <button
                            key={`${word}-${idx}`}
                            type="button"
                            onClick={() => {
                              applySuggestion(word);
                              setShowAllSuggestions(false);
                            }}
                            className="shrink-0 flex-1 min-w-[60px] px-2 h-7 text-[12px] truncate hover:bg-white/10 rounded transition-colors"
                            style={{
                              color:
                                idx === 0 && (glideCandidates || config.autoCorrect)
                                  ? config.colors.trailColor
                                  : config.colors.keyText,
                              fontWeight: idx === 0 ? 600 : 400,
                              fontFamily: keycapFontFamily,
                            }}
                            title={`Insert "${word}"`}
                          >
                            {word}
                          </button>
                        ))}
                      </div>
                      {suggestions.length > 3 && (
                        <button
                          type="button"
                          onClick={() => setShowAllSuggestions((v) => !v)}
                          className="shrink-0 flex items-center justify-center w-7 h-7 rounded-md hover:bg-white/10 transition-colors"
                          style={{ color: showAllSuggestions ? config.colors.trailColor : config.colors.hintText }}
                          title={showAllSuggestions ? 'Hide extra suggestions' : 'Show more word suggestions'}
                          aria-label={showAllSuggestions ? 'Hide extra suggestions' : 'Show more word suggestions'}
                        >
                          {showAllSuggestions ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="flex-1" />
                  )}
                </div>

                {/* Expanded Word Suggestions Dropdown */}
                {!isDrawerPage && showAllSuggestions && !liveGlidePreview && suggestions.length > 0 && (
                  <div
                    className="grid grid-cols-3 gap-1.5 p-2 border-t"
                    style={{
                      borderColor: hexToRgba(config.colors.borderColor, 0.35),
                      backgroundColor: hexToRgba(config.colors.canvasBg, 0.94),
                    }}
                  >
                    {suggestions.map((word, idx) => (
                      <button
                        key={`exp-${word}-${idx}`}
                        type="button"
                        onClick={() => {
                          applySuggestion(word);
                          setShowAllSuggestions(false);
                        }}
                        className="h-8 px-2 rounded-lg text-xs truncate text-center active:scale-[0.97] transition-transform"
                        style={{
                          backgroundColor: idx === 0 ? hexToRgba(config.colors.accentBg, 0.22) : hexToRgba(config.colors.keyBg, 0.92),
                          color: idx === 0 ? config.colors.trailColor : config.colors.keyText,
                          border: `1px solid ${hexToRgba(idx === 0 ? config.colors.trailColor : config.colors.borderColor, 0.55)}`,
                          fontWeight: idx === 0 ? 600 : 500,
                          fontFamily: keycapFontFamily,
                        }}
                      >
                        {word}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ALL FEATURES DROPDOWN DRAWER ("More" Button) */}
            {page === 'more' && (
              <div className="relative z-10 p-2.5 space-y-2.5 min-h-[238px]" style={{ color: config.colors.keyText }}>
                <div className="flex items-center justify-between px-0.5">
                  <span className="text-[11px] font-semibold tracking-wide uppercase opacity-75" style={{ color: config.colors.hintText }}>
                    All Features
                  </span>
                  <span className="text-[10.5px] font-mono-tech opacity-70" style={{ color: config.colors.hintText }}>
                    {activeLang.name}
                  </span>
                </div>

                {/* Feature Tiles Grid */}
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      {
                        label: 'Emoji',
                        icon: <Smile className="w-4 h-4" />,
                        onClick: () => {
                          setEmojiTab('emoji');
                          setPage('emoji');
                        },
                      },
                      {
                        label: 'Stickers',
                        icon: <Sticker className="w-4 h-4" />,
                        onClick: () => {
                          setEmojiTab('stickers');
                          setPage('emoji');
                        },
                      },
                      {
                        label: 'GIFs',
                        icon: <Film className="w-4 h-4" />,
                        onClick: () => {
                          setEmojiTab('gifs');
                          setPage('emoji');
                        },
                      },
                      {
                        label: 'Kitchen',
                        icon: <Sparkles className="w-4 h-4" />,
                        onClick: () => setPage('kitchen'),
                      },
                      {
                        label: clips.length > 0 ? `Clip (${clips.length})` : 'Clipboard',
                        icon: <Clipboard className="w-4 h-4" />,
                        onClick: () => setPage('clipboard'),
                      },
                      {
                        label: 'Edit Pad',
                        icon: <Move className="w-4 h-4" />,
                        onClick: () => setPage('editing'),
                      },
                      {
                        label: 'AI Writer',
                        icon: <Wand2 className="w-4 h-4" />,
                        onClick: () => setPage('ai'),
                      },
                      {
                        label: voice.isListening ? 'Stop Mic' : 'Voice',
                        icon: voice.isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />,
                        active: voice.isListening,
                        onClick: () => {
                          voice.toggle();
                          setPage('alpha');
                        },
                      },
                    ] as { label: string; icon: React.ReactNode; active?: boolean; onClick: () => void }[]
                  ).map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.onClick}
                      className="flex flex-col items-center justify-center gap-1 h-[58px] rounded-xl px-1 text-[10.5px] font-medium active:scale-[0.96] transition-transform"
                      style={{
                        backgroundColor: item.active ? config.colors.accentBg : hexToRgba(config.colors.keyBg, 0.94),
                        color: item.active ? config.colors.accentText : config.colors.keyText,
                        border: `1px solid ${hexToRgba(config.colors.borderColor, item.active ? 0.9 : 0.55)}`,
                      }}
                    >
                      {item.icon}
                      <span className="truncate w-full text-center">{item.label}</span>
                    </button>
                  ))}
                </div>

                {/* Quick Mode & Toggle Strip */}
                <div className="pt-1 border-t space-y-1.5" style={{ borderColor: hexToRgba(config.colors.borderColor, 0.35) }}>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onConfigChange({ showPredictions: !config.showPredictions })}
                      className="flex items-center justify-between gap-1.5 h-8 px-2.5 rounded-lg text-[11px] font-medium"
                      style={{
                        backgroundColor: config.showPredictions ? hexToRgba(config.colors.accentBg, 0.2) : hexToRgba(config.colors.modifierBg, 0.9),
                        color: config.showPredictions ? config.colors.trailColor : config.colors.hintText,
                        border: `1px solid ${hexToRgba(config.showPredictions ? config.colors.trailColor : config.colors.borderColor, 0.5)}`,
                      }}
                    >
                      <span className="truncate">Suggestions</span>
                      <span className="text-[10px] font-semibold">{config.showPredictions ? 'ON' : 'OFF'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onConfigChange({ glideEnabled: !config.glideEnabled })}
                      className="flex items-center justify-between gap-1.5 h-8 px-2.5 rounded-lg text-[11px] font-medium"
                      style={{
                        backgroundColor: config.glideEnabled ? hexToRgba(config.colors.accentBg, 0.2) : hexToRgba(config.colors.modifierBg, 0.9),
                        color: config.glideEnabled ? config.colors.trailColor : config.colors.hintText,
                        border: `1px solid ${hexToRgba(config.glideEnabled ? config.colors.trailColor : config.colors.borderColor, 0.5)}`,
                      }}
                    >
                      <span className="inline-flex items-center gap-1 truncate">
                        <Zap className="w-3 h-3" /> Glide
                      </span>
                      <span className="text-[10px] font-semibold">{config.glideEnabled ? 'ON' : 'OFF'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onConfigChange({ autoCorrect: !config.autoCorrect })}
                      className="flex items-center justify-between gap-1.5 h-8 px-2.5 rounded-lg text-[11px] font-medium"
                      style={{
                        backgroundColor: config.autoCorrect ? hexToRgba(config.colors.accentBg, 0.2) : hexToRgba(config.colors.modifierBg, 0.9),
                        color: config.autoCorrect ? config.colors.trailColor : config.colors.hintText,
                        border: `1px solid ${hexToRgba(config.autoCorrect ? config.colors.trailColor : config.colors.borderColor, 0.5)}`,
                      }}
                    >
                      <span className="truncate">Auto-Correct</span>
                      <span className="text-[10px] font-semibold">{config.autoCorrect ? 'ON' : 'OFF'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (config.showNumberRow) {
                          onConfigChange({ showNumberRow: false, showSymbolHints: true });
                          showTransientNote('Numbers · Corner Hints');
                        } else if (config.showSymbolHints) {
                          onConfigChange({ showNumberRow: false, showSymbolHints: false });
                          showTransientNote('Numbers · Hidden');
                        } else {
                          onConfigChange({ showNumberRow: true, showSymbolHints: false });
                          showTransientNote('Numbers · Top Row');
                        }
                      }}
                      className="flex items-center justify-between gap-1.5 h-8 px-2.5 rounded-lg text-[11px] font-medium"
                      style={{
                        backgroundColor:
                          config.showNumberRow || config.showSymbolHints
                            ? hexToRgba(config.colors.accentBg, 0.2)
                            : hexToRgba(config.colors.modifierBg, 0.9),
                        color:
                          config.showNumberRow || config.showSymbolHints
                            ? config.colors.trailColor
                            : config.colors.hintText,
                        border: `1px solid ${hexToRgba(
                          config.showNumberRow || config.showSymbolHints ? config.colors.trailColor : config.colors.borderColor,
                          0.5
                        )}`,
                      }}
                    >
                      <span className="truncate">Top Numbers</span>
                      <span className="text-[10px] font-semibold">
                        {config.showNumberRow ? 'ROW' : config.showSymbolHints ? 'HINTS' : 'OFF'}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onConfigChange({
                          soundProfile: config.soundProfile === 'off' ? 'soft' : 'off',
                        })
                      }
                      className="h-8 px-1.5 rounded-lg flex items-center justify-center gap-1 text-[10.5px] font-medium"
                      style={{ backgroundColor: hexToRgba(config.colors.modifierBg, 0.95), color: config.colors.keyText }}
                    >
                      {config.soundProfile === 'off' ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      <span>{config.soundProfile === 'off' ? 'Muted' : 'Sound'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={cycleHandedMode}
                      className="h-8 px-1.5 rounded-lg flex items-center justify-center gap-1 text-[10.5px] font-medium truncate"
                      style={{ backgroundColor: hexToRgba(config.colors.modifierBg, 0.95), color: config.colors.keyText }}
                    >
                      <span className="truncate capitalize">{config.handedMode}</span>
                    </button>
                    <button
                      type="button"
                      onClick={cycleLanguage}
                      className="h-8 px-1.5 rounded-lg flex items-center justify-center gap-1 text-[10.5px] font-medium truncate"
                      style={{ backgroundColor: hexToRgba(config.colors.modifierBg, 0.95), color: config.colors.keyText }}
                    >
                      <Globe className="w-3 h-3 shrink-0" />
                      <span className="truncate uppercase">{activeLang.code}</span>
                    </button>
                    <button
                      type="button"
                      onClick={cycleOutputStyle}
                      className="h-8 px-1.5 rounded-lg flex items-center justify-center gap-1 text-[10.5px] font-medium truncate"
                      style={{ backgroundColor: hexToRgba(config.colors.modifierBg, 0.95), color: config.colors.keyText }}
                    >
                      <Type className="w-3 h-3 shrink-0" />
                      <span className="truncate">Style</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SHORT TEXT AI GENERATOR DRAWER (Offline Default + Cloud Option) */}
            {page === 'ai' && (
              <div className="relative z-10 p-3 space-y-2 min-h-[238px]" style={{ color: config.colors.keyText }}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {AI_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setAiMode(m.id)}
                        className="px-2 py-0.5 text-[10.5px] font-medium rounded-md transition-colors"
                        style={{
                          backgroundColor: aiMode === m.id ? config.colors.accentBg : hexToRgba(config.colors.modifierBg, 0.95),
                          color: aiMode === m.id ? config.colors.accentText : config.colors.keyText,
                        }}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex shrink-0 rounded-md p-0.5" style={{ backgroundColor: config.colors.modifierBg }}>
                    <button
                      type="button"
                      onClick={() => setAiEngine('offline')}
                      className="px-1.5 py-0.5 text-[10px] font-semibold rounded"
                      style={{
                        backgroundColor: aiEngine === 'offline' ? config.colors.accentBg : 'transparent',
                        color: aiEngine === 'offline' ? config.colors.accentText : config.colors.hintText,
                      }}
                    >
                      Offline
                    </button>
                    <button
                      type="button"
                      onClick={() => setAiEngine('cloud')}
                      className="px-1.5 py-0.5 text-[10px] font-semibold rounded"
                      style={{
                        backgroundColor: aiEngine === 'cloud' ? config.colors.accentBg : 'transparent',
                        color: aiEngine === 'cloud' ? config.colors.accentText : config.colors.hintText,
                      }}
                    >
                      Cloud
                    </button>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') runAiGenerate();
                    }}
                    placeholder={aiMode === 'reply' ? 'Optional incoming msg (or blank)...' : 'Leave blank to rewrite composer text'}
                    className="flex-1 h-9 px-2.5 text-xs rounded-lg focus:outline-none"
                    style={{
                      backgroundColor: hexToRgba(config.colors.keyBg, 0.95),
                      color: config.colors.keyText,
                      border: `1px solid ${config.colors.borderColor}`,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => runAiGenerate()}
                    disabled={aiLoading}
                    className="inline-flex items-center gap-1 h-9 px-3 text-xs font-semibold rounded-lg disabled:opacity-60 shrink-0"
                    style={{ backgroundColor: config.colors.accentBg, color: config.colors.accentText }}
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    {aiLoading ? '...' : 'Go'}
                  </button>
                </div>

                {aiError && (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-amber-300 bg-black/30 rounded-md px-2.5 py-1.5">
                    <span className="truncate">{aiError}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setAiEngine('offline');
                        runAiGenerate('offline');
                      }}
                      className="px-2 py-0.5 rounded bg-white/15 text-white font-medium shrink-0"
                    >
                      Use Offline
                    </button>
                  </div>
                )}

                <div className="space-y-1.5 max-h-[128px] overflow-y-auto tc-scroll">
                  {aiResults.map((res, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg text-xs"
                      style={{
                        backgroundColor: hexToRgba(config.colors.keyBg, 0.9),
                        border: `1px solid ${hexToRgba(config.colors.borderColor, 0.7)}`,
                      }}
                    >
                      <span className="flex-1 leading-snug">{res}</span>
                      <div className="flex gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            insertAtCursor(res + ' ', false);
                            showTransientNote('Inserted AI text');
                          }}
                          className="px-2 py-1 text-[10px] font-semibold rounded"
                          style={{ backgroundColor: config.colors.accentBg, color: config.colors.accentText }}
                        >
                          Insert
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            pushHistory(res);
                            setCursorPos(res.length);
                            setSelectionEnd(res.length);
                            showTransientNote('Replaced text');
                          }}
                          className="px-2 py-1 text-[10px] font-medium rounded"
                          style={{ backgroundColor: config.colors.modifierBg, color: config.colors.keyText }}
                        >
                          Replace
                        </button>
                      </div>
                    </div>
                  ))}
                  {!aiLoading && aiResults.length === 0 && !aiError && (
                    <p className="text-[11px] text-center py-5 opacity-70" style={{ color: config.colors.hintText }}>
                      {aiEngine === 'offline'
                        ? `On-device offline AI ready for ${activeLang.name}—works with zero internet.`
                        : `Cloud AI ready for ${activeLang.name}.`}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* EMOJI KITCHEN MASHUP DRAWER */}
            {page === 'kitchen' && (
              <div className="relative z-10 p-2.5 space-y-2 min-h-[238px]" style={{ color: config.colors.keyText }}>
                <div className="flex items-center gap-3">
                  <img
                    src={kitchenPreviewUrl}
                    alt={`${kitchenA} + ${kitchenB}`}
                    className="w-16 h-16 rounded-2xl shrink-0 bg-black/20 p-1"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap gap-1">
                      {KITCHEN_MODES.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setKitchenMode(m.id)}
                          className="px-1.5 py-0.5 text-[10px] font-medium rounded"
                          style={{
                            backgroundColor: kitchenMode === m.id ? config.colors.accentBg : config.colors.modifierBg,
                            color: kitchenMode === m.id ? config.colors.accentText : config.colors.keyText,
                          }}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSentMedia((prev) => [
                            { id: `stk-${Date.now()}`, kind: 'sticker' as const, url: kitchenPreviewUrl, label: `${kitchenA}+${kitchenB}` },
                            ...prev,
                          ].slice(0, 8));
                          showTransientNote(`Sticker ${kitchenA}+${kitchenB}`);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md"
                        style={{ backgroundColor: config.colors.accentBg, color: config.colors.accentText }}
                      >
                        <Send className="w-3 h-3" />
                        Send
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const a = document.createElement('a');
                          a.href = kitchenPreviewUrl;
                          a.download = `emoji-kitchen-${kitchenMode}.png`;
                          a.click();
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md"
                        style={{ backgroundColor: config.colors.modifierBg, color: config.colors.keyText }}
                      >
                        <Download className="w-3 h-3" />
                        PNG
                      </button>
                    </div>
                  </div>
                </div>

                {/* Popular Recipes */}
                <div className="flex gap-1 overflow-x-auto tc-scroll pb-0.5">
                  {POPULAR_KITCHEN_COMBOS.map((c) => (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => {
                        setKitchenA(c.a);
                        setKitchenB(c.b);
                        setKitchenMode(c.mode);
                      }}
                      className="px-2 py-1 text-[12px] rounded-md shrink-0 whitespace-nowrap"
                      style={{ backgroundColor: hexToRgba(config.colors.keyBg, 0.85) }}
                      title={c.label}
                    >
                      {c.a}+{c.b}
                    </button>
                  ))}
                </div>

                {/* Base + Mixer Pickers */}
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="space-y-1">
                    <span className="text-[10px] opacity-70" style={{ color: config.colors.hintText }}>Base</span>
                    <div className="grid grid-cols-6 gap-0.5 max-h-[82px] overflow-y-auto tc-scroll">
                      {KITCHEN_BASE_EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setKitchenA(em)}
                          className="h-7 text-base rounded flex items-center justify-center"
                          style={{ backgroundColor: kitchenA === em ? config.colors.accentBg : 'transparent' }}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] opacity-70" style={{ color: config.colors.hintText }}>Mixer</span>
                    <div className="grid grid-cols-6 gap-0.5 max-h-[82px] overflow-y-auto tc-scroll">
                      {KITCHEN_MIX_EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setKitchenB(em)}
                          className="h-7 text-base rounded flex items-center justify-center"
                          style={{ backgroundColor: kitchenB === em ? config.colors.accentBg : 'transparent' }}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CLIPBOARD MANAGER DRAWER */}
            {page === 'clipboard' && (
              <div className="relative z-10 p-2.5 space-y-2 min-h-[238px]" style={{ color: config.colors.keyText }}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!clipInput.trim()) return;
                    addClip(clipInput);
                    setClipInput('');
                  }}
                  className="flex gap-1.5"
                >
                  <input
                    type="text"
                    value={clipInput}
                    onChange={(e) => setClipInput(e.target.value)}
                    placeholder="Save a snippet to clipboard..."
                    className="flex-1 h-8 px-2.5 text-xs rounded-md focus:outline-none"
                    style={{
                      backgroundColor: config.colors.keyBg,
                      color: config.colors.keyText,
                      border: `1px solid ${config.colors.borderColor}`,
                    }}
                  />
                  <button
                    type="submit"
                    className="px-2.5 h-8 rounded-md text-xs font-medium inline-flex items-center"
                    style={{ backgroundColor: config.colors.accentBg, color: config.colors.accentText }}
                    aria-label="Add snippet"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handlePasteSystem}
                    className="px-2.5 h-8 rounded-md text-[11px] font-medium inline-flex items-center gap-1"
                    style={{ backgroundColor: config.colors.modifierBg, color: config.colors.keyText }}
                    title="Paste from system clipboard"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                  </button>
                </form>

                <div className="space-y-1.5 max-h-[172px] overflow-y-auto tc-scroll">
                  {clips.length === 0 ? (
                    <p className="text-[11px] text-center py-8 opacity-65" style={{ color: config.colors.hintText }}>
                      Clipboard empty. Copy text or add a snippet above.
                    </p>
                  ) : (
                    clips.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-1.5 p-2 rounded-lg text-xs"
                        style={{
                          backgroundColor: hexToRgba(config.colors.keyBg, 0.92),
                          border: `1px solid ${hexToRgba(config.colors.borderColor, item.pinned ? 1 : 0.45)}`,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            insertAtCursor(item.text, false);
                            showTransientNote('Inserted clip');
                          }}
                          className="flex-1 text-left truncate"
                        >
                          {item.text}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setClips((prev) =>
                              prev
                                .map((c) => (c.id === item.id ? { ...c, pinned: !c.pinned } : c))
                                .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt - a.createdAt)
                            )
                          }
                          className="p-1 rounded hover:bg-white/10"
                          style={{ color: item.pinned ? config.colors.trailColor : config.colors.hintText }}
                          aria-label="Pin clip"
                        >
                          <Pin className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setClips((prev) => prev.filter((c) => c.id !== item.id))}
                          className="p-1 rounded hover:bg-white/10"
                          style={{ color: config.colors.hintText }}
                          aria-label="Delete clip"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TEXT EDITING D-PAD DRAWER */}
            {page === 'editing' && (
              <div className="relative z-10 p-3 min-h-[238px] flex flex-col justify-between gap-2.5">
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={handleUndo}
                    className="h-9 rounded-lg flex items-center justify-center gap-1 text-[11px] font-medium"
                    style={{ backgroundColor: config.colors.modifierBg, color: config.colors.keyText }}
                  >
                    <Undo2 className="w-3.5 h-3.5" /> Undo
                  </button>
                  <button
                    type="button"
                    onClick={handleRedo}
                    className="h-9 rounded-lg flex items-center justify-center gap-1 text-[11px] font-medium"
                    style={{ backgroundColor: config.colors.modifierBg, color: config.colors.keyText }}
                  >
                    <Redo2 className="w-3.5 h-3.5" /> Redo
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCaret('start')}
                    className="h-9 rounded-lg text-[11px] font-medium"
                    style={{ backgroundColor: config.colors.modifierBg, color: config.colors.keyText }}
                  >
                    Start
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCaret('end')}
                    className="h-9 rounded-lg text-[11px] font-medium"
                    style={{ backgroundColor: config.colors.modifierBg, color: config.colors.keyText }}
                  >
                    End
                  </button>
                </div>

                {/* Directional Pad */}
                <div className="grid grid-cols-3 gap-1.5 items-center">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="h-10 rounded-lg text-xs font-medium"
                    style={{ backgroundColor: config.colors.keyBg, color: config.colors.keyText }}
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCaret('up')}
                    className="h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: config.colors.keyBg, color: config.colors.keyText }}
                    aria-label="Cursor up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCopySelection}
                    className="h-10 rounded-lg flex items-center justify-center gap-1 text-xs font-medium"
                    style={{ backgroundColor: config.colors.keyBg, color: config.colors.keyText }}
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>

                  <button
                    type="button"
                    onClick={() => moveCaret('left')}
                    className="h-11 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: config.colors.keyBg, color: config.colors.keyText }}
                    aria-label="Cursor left"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectMode((s) => !s)}
                    className="h-11 rounded-lg text-xs font-semibold"
                    style={{
                      backgroundColor: selectMode ? config.colors.accentBg : config.colors.modifierBg,
                      color: selectMode ? config.colors.accentText : config.colors.keyText,
                    }}
                  >
                    {selectMode ? 'Selecting' : 'Select'}
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCaret('right')}
                    className="h-11 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: config.colors.keyBg, color: config.colors.keyText }}
                    aria-label="Cursor right"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleCutSelection}
                    className="h-10 rounded-lg flex items-center justify-center gap-1 text-xs font-medium"
                    style={{ backgroundColor: config.colors.keyBg, color: config.colors.keyText }}
                  >
                    <Scissors className="w-3.5 h-3.5" /> Cut
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCaret('down')}
                    className="h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: config.colors.keyBg, color: config.colors.keyText }}
                    aria-label="Cursor down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handlePasteSystem}
                    className="h-10 rounded-lg flex items-center justify-center gap-1 text-xs font-medium"
                    style={{ backgroundColor: config.colors.keyBg, color: config.colors.keyText }}
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" /> Paste
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] px-1" style={{ color: config.colors.hintText }}>
                  <span className="font-mono-tech">Caret: {cursorPos} · Sel: {Math.abs(selectionEnd - cursorPos)}</span>
                  <button
                    type="button"
                    onClick={() => handleBackspace(true)}
                    className="inline-flex items-center gap-1 font-medium hover:underline"
                    style={{ color: config.colors.keyText }}
                  >
                    <Delete className="w-3.5 h-3.5" /> Delete Word
                  </button>
                </div>
              </div>
            )}

            {/* EMOJI, STICKERS & ANIMATED GIFS DRAWER */}
            {page === 'emoji' && (
              <div className="relative z-10 px-2 pt-2 pb-2 space-y-2 min-h-[238px]">
                {/* Mode Switcher: Emoji | Stickers | GIFs | Mix */}
                <div className="flex items-center gap-1 p-0.5 rounded-lg" style={{ backgroundColor: hexToRgba(config.colors.modifierBg, 0.85) }}>
                  {(
                    [
                      { id: 'emoji', label: 'Emoji', icon: <Smile className="w-3.5 h-3.5" /> },
                      { id: 'stickers', label: 'Stickers', icon: <Sticker className="w-3.5 h-3.5" /> },
                      { id: 'gifs', label: 'GIFs', icon: <Film className="w-3.5 h-3.5" /> },
                    ] as const
                  ).map((t) => {
                    const active = emojiTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setEmojiTab(t.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1 h-7 text-[11px] font-semibold rounded-md transition-colors"
                        style={{
                          backgroundColor: active ? config.colors.accentBg : 'transparent',
                          color: active ? config.colors.accentText : config.colors.keyText,
                        }}
                      >
                        {t.icon}
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setPage('kitchen')}
                    className="inline-flex items-center justify-center gap-1 h-7 px-2.5 text-[11px] font-semibold rounded-md transition-colors"
                    style={{ color: config.colors.keyText }}
                    title="Emoji Kitchen Mixer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Mix</span>
                  </button>
                </div>

                {/* FULL GBOARD-STYLE EMOJI TAB */}
                {emojiTab === 'emoji' && (
                  <>
                    <div className="relative">
                      <Search
                        className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-60"
                        style={{ color: config.colors.hintText }}
                      />
                      <input
                        type="text"
                        value={emojiSearch}
                        onChange={(e) => setEmojiSearch(e.target.value)}
                        placeholder="Search emojis (heart, laugh, fire, india...)"
                        className="w-full h-7 pl-6 pr-6 text-[11px] rounded-md focus:outline-none"
                        style={{
                          backgroundColor: config.colors.keyBg,
                          color: config.colors.keyText,
                          border: `1px solid ${hexToRgba(config.colors.borderColor, 0.7)}`,
                        }}
                      />
                      {emojiSearch && (
                        <button
                          type="button"
                          onClick={() => setEmojiSearch('')}
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-white/10"
                          style={{ color: config.colors.hintText }}
                          aria-label="Clear emoji search"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {!emojiSearch && (
                      <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar">
                        <button
                          type="button"
                          onClick={() => setShowRecentEmojis(true)}
                          className="shrink-0 px-2 h-7 text-[11px] font-medium rounded-md whitespace-nowrap"
                          style={{
                            backgroundColor: showRecentEmojis ? hexToRgba(config.colors.accentBg, 0.25) : config.colors.keyBg,
                            color: showRecentEmojis ? config.colors.trailColor : config.colors.keyText,
                          }}
                          title="Recent emojis"
                        >
                          🕘
                        </button>
                        {EMOJI_GROUPS.map((g, i) => {
                          const active = !showRecentEmojis && i === emojiGroupIdx;
                          return (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => {
                                setShowRecentEmojis(false);
                                setEmojiGroupIdx(i);
                              }}
                              className="shrink-0 px-2 h-7 text-[13px] rounded-md whitespace-nowrap"
                              style={{
                                backgroundColor: active ? hexToRgba(config.colors.accentBg, 0.25) : config.colors.keyBg,
                                color: active ? config.colors.trailColor : config.colors.keyText,
                              }}
                              title={g.label}
                              aria-label={g.label}
                            >
                              {g.icon}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="grid grid-cols-8 gap-0.5 max-h-[146px] overflow-y-auto tc-scroll pr-0.5">
                      {(emojiSearch
                        ? emojiSearchResults
                        : showRecentEmojis
                        ? recentEmojis
                        : EMOJI_GROUPS[emojiGroupIdx].emojis
                      ).map((em, idx) => (
                        <button
                          key={`${em}-${idx}`}
                          type="button"
                          onClick={() => {
                            playKeySound(config.soundProfile, config.soundVolume, false);
                            triggerHaptic(config.hapticMs);
                            insertAtCursor(em, false);
                            recordRecentEmoji(em);
                          }}
                          className="flex items-center justify-center h-9 text-xl rounded-md hover:bg-white/10 active:scale-95 transition-transform"
                        >
                          {em}
                        </button>
                      ))}
                      {emojiSearch && emojiSearchResults.length === 0 && (
                        <p
                          className="col-span-8 text-[11px] text-center py-6 opacity-70"
                          style={{ color: config.colors.hintText }}
                        >
                          No emojis match "{emojiSearch}".
                        </p>
                      )}
                    </div>
                  </>
                )}

                {/* DIE-CUT STICKERS TAB */}
                {emojiTab === 'stickers' && (
                  <>
                    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                      {(
                        [
                          { id: 'all', label: 'All' },
                          { id: 'reactions', label: 'Reactions' },
                          { id: 'chat', label: 'Chat' },
                          { id: 'vibes', label: 'Vibes' },
                        ] as { id: StickerCategory; label: string }[]
                      ).map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setStickerCategory(cat.id)}
                          className="px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap"
                          style={{
                            backgroundColor: stickerCategory === cat.id ? hexToRgba(config.colors.accentBg, 0.25) : config.colors.keyBg,
                            color: stickerCategory === cat.id ? config.colors.trailColor : config.colors.keyText,
                          }}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-4 gap-2 max-h-[172px] overflow-y-auto tc-scroll pr-0.5">
                      {filteredStickers.map((stk) => {
                        const url = renderStickerDataUrl(stk);
                        return (
                          <button
                            key={stk.id}
                            type="button"
                            onClick={() => {
                              playKeySound(config.soundProfile, config.soundVolume, false);
                              triggerHaptic(config.hapticMs);
                              setSentMedia((prev) => [
                                { id: `stk-${Date.now()}`, kind: 'sticker' as const, url, label: stk.label },
                                ...prev,
                              ].slice(0, 8));
                              showTransientNote(`Sticker · ${stk.label}`);
                            }}
                            className="flex items-center justify-center p-1 rounded-xl hover:bg-white/10 active:scale-95 transition-transform"
                            title={`Send ${stk.label} sticker`}
                          >
                            <img src={url} alt={stk.label} className="w-[68px] h-[68px] object-contain" />
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* GBOARD-STYLE GIFS TAB (48 Offline Animated GIFs + Live Tenor/GIPHY Proxy) */}
                {emojiTab === 'gifs' && (
                  <>
                    <div className="relative">
                      <Search
                        className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-60"
                        style={{ color: config.colors.hintText }}
                      />
                      <input
                        type="text"
                        value={gifSearch}
                        onChange={(e) => setGifSearch(e.target.value)}
                        placeholder={
                          webGifSource !== 'none'
                            ? `Search live ${webGifSource.toUpperCase()} GIFs...`
                            : 'Search GIFs (laugh, love, happy, hi, party...)'
                        }
                        className="w-full h-7 pl-6 pr-6 text-[11px] rounded-md focus:outline-none"
                        style={{
                          backgroundColor: config.colors.keyBg,
                          color: config.colors.keyText,
                          border: `1px solid ${hexToRgba(config.colors.borderColor, 0.7)}`,
                        }}
                      />
                      {gifSearch && (
                        <button
                          type="button"
                          onClick={() => setGifSearch('')}
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-white/10"
                          style={{ color: config.colors.hintText }}
                          aria-label="Clear GIF search"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                      {GIF_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setGifCategory(cat.id)}
                          className="shrink-0 px-2 h-6 text-[10px] font-medium rounded-md whitespace-nowrap"
                          style={{
                            backgroundColor: gifCategory === cat.id ? hexToRgba(config.colors.accentBg, 0.25) : config.colors.keyBg,
                            color: gifCategory === cat.id ? config.colors.trailColor : config.colors.keyText,
                          }}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-4 gap-1.5 max-h-[146px] overflow-y-auto tc-scroll pr-0.5">
                      {webGifSource !== 'none' && webGifs.length > 0
                        ? webGifs.map((wg) => (
                            <button
                              key={wg.id}
                              type="button"
                              onClick={() => {
                                playKeySound(config.soundProfile, config.soundVolume, false);
                                triggerHaptic(config.hapticMs);
                                setSentMedia((prev) => [
                                  { id: `wgif-${Date.now()}`, kind: 'webgif' as const, url: wg.url, label: wg.title },
                                  ...prev,
                                ].slice(0, 8));
                                showTransientNote(`GIF · ${wg.title}`);
                              }}
                              className="relative h-[62px] rounded-xl overflow-hidden bg-slate-900 active:scale-95 transition-transform shadow-sm"
                              title={wg.title}
                            >
                              <img
                                src={wg.previewUrl}
                                alt={wg.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute top-1 left-1 px-1 py-[1px] rounded bg-black/60 text-[7px] font-bold text-white leading-none">
                                GIF
                              </span>
                            </button>
                          ))
                        : filteredGifs.map((gif) => (
                            <button
                              key={gif.id}
                              type="button"
                              onClick={() => {
                                playKeySound(config.soundProfile, config.soundVolume, false);
                                triggerHaptic(config.hapticMs);
                                setSentMedia((prev) => [
                                  { id: `gif-${Date.now()}`, kind: 'gif' as const, gif, label: gif.label },
                                  ...prev,
                                ].slice(0, 8));
                                showTransientNote(`GIF · ${gif.label}`);
                              }}
                              className="relative h-[62px] rounded-xl overflow-hidden flex flex-col items-center justify-center active:scale-95 transition-transform shadow-sm"
                              style={{
                                background: `linear-gradient(135deg, ${gif.bgFrom}, ${gif.bgTo})`,
                              }}
                              title={`Send ${gif.label} GIF`}
                            >
                              <span className={`text-2xl leading-none ${getGifMotionClass(gif.motion)}`}>
                                {gif.emoji}
                              </span>
                              <span className="mt-1 text-[8.5px] font-extrabold tracking-wide text-white leading-none drop-shadow">
                                {gif.label}
                              </span>
                              <span className="absolute top-1 left-1 px-1 py-[1px] rounded bg-black/55 text-[7px] font-bold text-white leading-none">
                                GIF
                              </span>
                            </button>
                          ))}
                      {!webGifLoading && webGifSource === 'none' && filteredGifs.length === 0 && (
                        <p
                          className="col-span-4 text-[11px] text-center py-6 opacity-70"
                          style={{ color: config.colors.hintText }}
                        >
                          No GIFs match "{gifSearch}".
                        </p>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ALPHA / SYMBOL KEY GRID */}
            {!isDrawerPage && (
              <div className="relative z-10 flex items-stretch w-full">
                {config.handedMode === 'right' && (
                  <div className="w-[16%] flex flex-col items-center justify-center gap-2 px-1">
                    <button
                      type="button"
                      onClick={() => onConfigChange({ handedMode: 'full' })}
                      className="p-2 rounded-full opacity-80 hover:opacity-100"
                      style={{ backgroundColor: config.colors.modifierBg, color: config.colors.keyText }}
                      aria-label="Expand full width"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div
                  ref={gridRef}
                  onPointerDown={handleGridPointerDown}
                  onPointerMove={handleGridPointerMove}
                  onPointerUp={handleGridPointerUp}
                  onPointerCancel={handleGridPointerUp}
                  className="relative flex-1 touch-none"
                  style={{
                    paddingLeft: `${config.horizontalGap}px`,
                    paddingRight: `${config.horizontalGap}px`,
                    paddingTop: `${config.verticalGap}px`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: `${config.verticalGap}px`,
                  }}
                >
                  <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-20 h-full w-full" />

                  {activeKey && config.showKeyPopup && (
                    <div
                      className="pointer-events-none absolute z-30 flex items-center justify-center rounded-lg shadow-lg font-semibold"
                      style={{
                        left: `${activeKey.x}px`,
                        top: `${activeKey.y - 48}px`,
                        width: '40px',
                        height: '44px',
                        transform: 'translateX(-50%)',
                        backgroundColor: config.colors.keyPressedBg,
                        color: config.colors.keyText,
                        border: `1px solid ${config.colors.borderColor}`,
                        fontFamily: keycapFontFamily,
                        fontSize: `${config.keyLabelSize + 6}px`,
                      }}
                    >
                      {activeKey.label}
                    </div>
                  )}

                  {config.showNumberRow && page === 'alpha' && (
                    <div className="flex w-full" style={{ gap: `${config.horizontalGap}px` }}>
                      {activeLang.hintRow.map((num, idx) => (
                        <React.Fragment key={num}>
                          {config.handedMode === 'split' && idx === 5 && <div className="w-5 shrink-0" />}
                          <button
                            type="button"
                            data-key={num}
                            className="flex-1 flex items-center justify-center active:scale-[0.96] transition-transform"
                            style={{
                              ...getKeyVisualStyle('alpha', numRowH),
                              fontSize: `${Math.max(12, config.keyLabelSize - 2)}px`,
                              fontWeight: config.keyFontWeight,
                            }}
                          >
                            {num}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  )}

                  {rows.map((row, rowIdx) => {
                    const isBottomAlpha = rowIdx === 2;
                    const splitIdx = Math.ceil(row.length / 2);
                    return (
                      <div
                        key={`${page}-${rowIdx}`}
                        className={`flex w-full ${rowIdx === 1 && row.length === 9 && config.handedMode !== 'split' ? 'px-[4%]' : ''}`}
                        style={{ gap: `${config.horizontalGap}px` }}
                      >
                        {isBottomAlpha && (
                          <button
                            type="button"
                            data-key={page === 'alpha' ? 'SHIFT' : 'SYM2'}
                            className="flex items-center justify-center shrink-0 active:scale-[0.96] transition-transform"
                            style={{
                              ...getKeyVisualStyle(page === 'alpha' && (shifted || capsLock) ? 'accent' : 'mod', config.keyHeight),
                              width: '13%',
                              fontSize: '11px',
                              fontWeight: 600,
                            }}
                            aria-label={page === 'alpha' ? 'Shift' : 'More symbols'}
                          >
                            {page === 'alpha' ? (
                              <ArrowBigUp className={`w-5 h-5 ${capsLock ? 'fill-current' : ''}`} />
                            ) : page === 'symbols1' ? (
                              '=\\<'
                            ) : (
                              '?123'
                            )}
                          </button>
                        )}

                        {row.map((ch, kIdx) => (
                          <React.Fragment key={`${rowIdx}-${ch}-${kIdx}`}>
                            {config.handedMode === 'split' && kIdx === splitIdx && <div className="w-5 shrink-0" />}
                            <button
                              type="button"
                              data-key={ch}
                              ref={(el) => {
                                if (page === 'alpha' && el) {
                                  keyElsRef.current.set(ch.toLowerCase(), el);
                                }
                              }}
                              className="relative flex-1 min-w-0 flex items-center justify-center active:scale-[0.96] transition-transform"
                              style={{
                                ...getKeyVisualStyle('alpha', config.keyHeight),
                                fontSize: `${config.keyLabelSize}px`,
                                fontWeight: config.keyFontWeight,
                              }}
                            >
                              {config.showSymbolHints && page === 'alpha' && rowIdx === 0 && !config.showNumberRow && kIdx < 10 && (
                                <span
                                  className="absolute top-[2px] right-[4px] text-[9px] leading-none opacity-65"
                                  style={{ color: config.colors.hintText }}
                                >
                                  {activeLang.hintRow[kIdx]}
                                </span>
                              )}
                              {ch}
                            </button>
                          </React.Fragment>
                        ))}

                        {isBottomAlpha && (
                          <button
                            type="button"
                            data-key="DEL"
                            className="flex items-center justify-center shrink-0 active:scale-[0.96] transition-transform"
                            style={{ ...getKeyVisualStyle('mod', config.keyHeight), width: '13%' }}
                            aria-label="Backspace (swipe left to delete word)"
                          >
                            <Delete className="w-[18px] h-[18px]" />
                          </button>
                        )}
                      </div>
                    );
                  })}

                  {/* Customizable Bottom Row */}
                  <div className="flex w-full" style={{ gap: `${config.horizontalGap}px` }}>
                    <button
                      type="button"
                      data-key="SYM"
                      className="flex items-center justify-center shrink-0 active:scale-[0.96] transition-transform font-semibold"
                      style={{ ...getKeyVisualStyle('mod', config.keyHeight), width: '14%', fontSize: '12px' }}
                    >
                      {page === 'alpha' ? '?123' : 'ABC'}
                    </button>

                    {config.showEmojiKey && (
                      <button
                        type="button"
                        data-key="EMOJI"
                        className="flex items-center justify-center shrink-0 active:scale-[0.96] transition-transform"
                        style={{ ...getKeyVisualStyle('mod', config.keyHeight), width: '10%' }}
                        aria-label="Emoji"
                      >
                        <Smile className="w-4 h-4" />
                      </button>
                    )}

                    {config.showCommaKey && (
                      <button
                        type="button"
                        data-key=","
                        className="flex items-center justify-center shrink-0 active:scale-[0.96] transition-transform"
                        style={{ ...getKeyVisualStyle('mod', config.keyHeight), width: '9%', fontSize: `${config.keyLabelSize}px` }}
                      >
                        ,
                      </button>
                    )}

                    {config.showGlobeKey && (
                      <button
                        type="button"
                        data-key="LANG"
                        className="flex items-center justify-center shrink-0 active:scale-[0.96] transition-transform"
                        style={{ ...getKeyVisualStyle('mod', config.keyHeight), width: '10%' }}
                        title="Switch language"
                        aria-label="Switch language"
                      >
                        <Globe className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      data-key="SPACE"
                      className="flex-1 flex items-center justify-center active:scale-[0.99] transition-transform truncate px-2"
                      style={{
                        ...getKeyVisualStyle('alpha', config.keyHeight),
                        color: config.colors.hintText,
                        fontSize: '12px',
                        fontWeight: 500,
                      }}
                    >
                      {spacebarText}
                    </button>

                    {config.showPeriodKey && (
                      <button
                        type="button"
                        data-key="."
                        className="flex items-center justify-center shrink-0 active:scale-[0.96] transition-transform"
                        style={{ ...getKeyVisualStyle('mod', config.keyHeight), width: '9%', fontSize: `${config.keyLabelSize}px` }}
                      >
                        .
                      </button>
                    )}

                    <button
                      type="button"
                      data-key="ENTER"
                      className="flex items-center justify-center shrink-0 active:scale-[0.95] transition-transform"
                      style={{ ...getKeyVisualStyle('accent', config.keyHeight), width: '14%' }}
                      aria-label="Enter"
                    >
                      <CornerDownLeft className="w-[18px] h-[18px]" />
                    </button>
                  </div>
                </div>

                {config.handedMode === 'left' && (
                  <div className="w-[16%] flex flex-col items-center justify-center gap-2 px-1">
                    <button
                      type="button"
                      onClick={() => onConfigChange({ handedMode: 'full' })}
                      className="p-2 rounded-full opacity-80 hover:opacity-100"
                      style={{ backgroundColor: config.colors.modifierBg, color: config.colors.keyText }}
                      aria-label="Expand full width"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-center py-2" style={{ backgroundColor: config.colors.canvasBg }}>
            <div className="w-28 h-1 rounded-full bg-white/25" />
          </div>
        </div>
      </div>

      {/* Quick Language Switcher */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 max-w-[404px]">
        {LANGUAGE_LIST.filter((l) => config.enabledLanguages.includes(l.code)).map((lang) => {
          const active = lang.code === config.primaryLanguage;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => onConfigChange({ primaryLanguage: lang.code })}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {lang.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
