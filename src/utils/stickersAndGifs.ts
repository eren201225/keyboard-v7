export type StickerCategory = 'all' | 'reactions' | 'chat' | 'vibes';
export type GifCategory =
  | 'all'
  | 'hype'
  | 'laugh'
  | 'love'
  | 'react'
  | 'happy'
  | 'sad'
  | 'angry'
  | 'party'
  | 'chill'
  | 'greet';

export type GifMotion =
  | 'bounce'
  | 'shake'
  | 'pulse'
  | 'spin'
  | 'float'
  | 'zoom'
  | 'pop'
  | 'wobble';

export interface StickerItem {
  id: string;
  emoji: string;
  label: string;
  category: Exclude<StickerCategory, 'all'>;
  bgFrom: string;
  bgTo: string;
  textColor?: string;
}

export interface GifItem {
  id: string;
  emoji: string;
  label: string;
  category: Exclude<GifCategory, 'all'>;
  motion: GifMotion;
  bgFrom: string;
  bgTo: string;
  tags: string[];
}

export interface WebGifItem {
  id: string;
  title: string;
  url: string;
  previewUrl: string;
}

export const STICKER_ITEMS: StickerItem[] = [
  { id: 'st-yes', emoji: '🙌', label: 'YES!', category: 'reactions', bgFrom: '#2563EB', bgTo: '#06B6D4' },
  { id: 'st-lol', emoji: '😂', label: 'LOL', category: 'reactions', bgFrom: '#F59E0B', bgTo: '#EF4444' },
  { id: 'st-fire', emoji: '🔥', label: 'FIRE', category: 'reactions', bgFrom: '#EA580C', bgTo: '#DC2626' },
  { id: 'st-wow', emoji: '🤯', label: 'WOW', category: 'reactions', bgFrom: '#7C3AED', bgTo: '#EC4899' },
  { id: 'st-nope', emoji: '🙅', label: 'NOPE', category: 'reactions', bgFrom: '#475569', bgTo: '#0F172A' },
  { id: 'st-nice', emoji: '👌', label: 'NICE!', category: 'reactions', bgFrom: '#10B981', bgTo: '#0D9488' },
  { id: 'st-omg', emoji: '😱', label: 'OMG', category: 'reactions', bgFrom: '#DB2777', bgTo: '#9333EA' },
  { id: 'st-cry', emoji: '😭', label: 'SO SAD', category: 'reactions', bgFrom: '#2563EB', bgTo: '#1E3A8A' },

  { id: 'st-omw', emoji: '🏃', label: 'OMW', category: 'chat', bgFrom: '#0284C7', bgTo: '#4F46E5' },
  { id: 'st-brb', emoji: '⏳', label: 'BRB', category: 'chat', bgFrom: '#6366F1', bgTo: '#8B5CF6' },
  { id: 'st-thx', emoji: '🙏', label: 'THANKS', category: 'chat', bgFrom: '#059669', bgTo: '#16A34A' },
  { id: 'st-wait', emoji: '👀', label: 'WAIT...', category: 'chat', bgFrom: '#D97706', bgTo: '#B45309' },
  { id: 'st-ok', emoji: '👍', label: 'OKAY', category: 'chat', bgFrom: '#2563EB', bgTo: '#3B82F6' },
  { id: 'st-gg', emoji: '🎮', label: 'GG!', category: 'chat', bgFrom: '#9333EA', bgTo: '#4F46E5' },
  { id: 'st-hi', emoji: '👋', label: 'HI!', category: 'chat', bgFrom: '#0891B2', bgTo: '#2563EB' },
  { id: 'st-sorry', emoji: '🥺', label: 'SORRY', category: 'chat', bgFrom: '#64748B', bgTo: '#334155' },

  { id: 'st-love', emoji: '💖', label: 'LOVE IT', category: 'vibes', bgFrom: '#EC4899', bgTo: '#E11D48' },
  { id: 'st-party', emoji: '🥳', label: 'PARTY', category: 'vibes', bgFrom: '#F97316', bgTo: '#EAB308' },
  { id: 'st-coffee', emoji: '☕', label: 'COFFEE', category: 'vibes', bgFrom: '#78350F', bgTo: '#B45309' },
  { id: 'st-sleep', emoji: '😴', label: 'SLEEPY', category: 'vibes', bgFrom: '#1E3A8A', bgTo: '#312E81' },
  { id: 'st-cool', emoji: '😎', label: 'COOL', category: 'vibes', bgFrom: '#0F766E', bgTo: '#0284C7' },
  { id: 'st-music', emoji: '🎧', label: 'VIBES', category: 'vibes', bgFrom: '#4F46E5', bgTo: '#06B6D4' },
  { id: 'st-food', emoji: '🍕', label: 'HUNGRY', category: 'vibes', bgFrom: '#EA580C', bgTo: '#F59E0B' },
  { id: 'st-win', emoji: '🏆', label: 'WINNER', category: 'vibes', bgFrom: '#CA8A04', bgTo: '#EA580C' },
];

export const GIF_CATEGORIES: { id: GifCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'hype', label: 'Hype' },
  { id: 'laugh', label: 'Laugh' },
  { id: 'love', label: 'Love' },
  { id: 'react', label: 'React' },
  { id: 'happy', label: 'Happy' },
  { id: 'sad', label: 'Sad' },
  { id: 'angry', label: 'Angry' },
  { id: 'party', label: 'Party' },
  { id: 'chill', label: 'Chill' },
  { id: 'greet', label: 'Greet' },
];

export const GIF_ITEMS: GifItem[] = [
  // Hype
  { id: 'gif-boom', emoji: '💥', label: 'BOOM!', category: 'hype', motion: 'pop', bgFrom: '#DC2626', bgTo: '#F97316', tags: ['boom', 'explosion', 'wow', 'hype', 'fire'] },
  { id: 'gif-letsgo', emoji: '🚀', label: "LET'S GO", category: 'hype', motion: 'bounce', bgFrom: '#2563EB', bgTo: '#7C3AED', tags: ['lets go', 'rocket', 'win', 'hype', 'fast'] },
  { id: 'gif-hype', emoji: '⚡', label: 'HYPE', category: 'hype', motion: 'zoom', bgFrom: '#0EA5E9', bgTo: '#4F46E5', tags: ['hype', 'energy', 'lit', 'fast'] },
  { id: 'gif-fire', emoji: '🔥', label: 'ON FIRE', category: 'hype', motion: 'pulse', bgFrom: '#EA580C', bgTo: '#B91C1C', tags: ['fire', 'lit', 'hot', 'amazing', 'hype'] },
  { id: 'gif-goat', emoji: '👑', label: 'KING!', category: 'hype', motion: 'float', bgFrom: '#D97706', bgTo: '#9333EA', tags: ['king', 'queen', 'goat', 'best', 'crown'] },

  // Laugh
  { id: 'gif-haha', emoji: '🤣', label: 'HAHA', category: 'laugh', motion: 'shake', bgFrom: '#F59E0B', bgTo: '#EA580C', tags: ['haha', 'lol', 'funny', 'laugh', 'rofl'] },
  { id: 'gif-dead', emoji: '💀', label: 'DEAD', category: 'laugh', motion: 'wobble', bgFrom: '#334155', bgTo: '#0F172A', tags: ['dead', 'funny', 'lmao', 'skull'] },
  { id: 'gif-lmao', emoji: '😂', label: 'LMAO', category: 'laugh', motion: 'bounce', bgFrom: '#F97316', bgTo: '#EF4444', tags: ['lmao', 'lol', 'haha', 'crying laughing'] },
  { id: 'gif-clown', emoji: '🤡', label: 'BRUH', category: 'laugh', motion: 'wobble', bgFrom: '#9333EA', bgTo: '#475569', tags: ['bruh', 'clown', 'funny', 'joke'] },
  { id: 'gif-tears', emoji: '😹', label: 'SO FUNNY', category: 'laugh', motion: 'shake', bgFrom: '#EAB308', bgTo: '#F97316', tags: ['funny', 'cat', 'lol', 'haha'] },

  // Love
  { id: 'gif-love', emoji: '❤️', label: 'LOVE U', category: 'love', motion: 'pulse', bgFrom: '#E11D48', bgTo: '#EC4899', tags: ['love', 'heart', 'miss', 'cute'] },
  { id: 'gif-hug', emoji: '🤗', label: 'HUGS', category: 'love', motion: 'bounce', bgFrom: '#F43F5E', bgTo: '#FB923C', tags: ['hug', 'warm', 'care', 'sweet'] },
  { id: 'gif-tysm', emoji: '✨', label: 'TYSM', category: 'love', motion: 'spin', bgFrom: '#8B5CF6', bgTo: '#06B6D4', tags: ['thanks', 'thank you', 'tysm', 'sparkle'] },
  { id: 'gif-kiss', emoji: '😘', label: 'XOXO', category: 'love', motion: 'float', bgFrom: '#DB2777', bgTo: '#F43F5E', tags: ['kiss', 'xoxo', 'love', 'cute'] },
  { id: 'gif-hearteyes', emoji: '😍', label: 'OBSESSED', category: 'love', motion: 'zoom', bgFrom: '#BE185D', bgTo: '#E11D48', tags: ['love', 'cute', 'obsessed', 'adore'] },

  // React
  { id: 'gif-what', emoji: '😳', label: 'WHAT?!', category: 'react', motion: 'pop', bgFrom: '#7C3AED', bgTo: '#DB2777', tags: ['what', 'shock', 'omg', 'whoa'] },
  { id: 'gif-oops', emoji: '😬', label: 'OOPS', category: 'react', motion: 'shake', bgFrom: '#E11D48', bgTo: '#9333EA', tags: ['oops', 'awkward', 'sorry', 'fail'] },
  { id: 'gif-yes', emoji: '✅', label: 'YES!', category: 'react', motion: 'pop', bgFrom: '#059669', bgTo: '#10B981', tags: ['yes', 'agree', 'ok', 'done', 'approved'] },
  { id: 'gif-no', emoji: '🙅', label: 'NOPE', category: 'react', motion: 'shake', bgFrom: '#475569', bgTo: '#1E293B', tags: ['no', 'nope', 'never', 'stop'] },
  { id: 'gif-mindblown', emoji: '🤯', label: 'WHOA!', category: 'react', motion: 'zoom', bgFrom: '#6D28D9', bgTo: '#EC4899', tags: ['mind blown', 'wow', 'whoa', 'omg'] },
  { id: 'gif-eyes', emoji: '👀', label: 'SPILL IT', category: 'react', motion: 'wobble', bgFrom: '#D97706', bgTo: '#78350F', tags: ['tea', 'gossip', 'eyes', 'watch', 'wait'] },

  // Happy
  { id: 'gif-smile', emoji: '😄', label: 'SO HAPPY', category: 'happy', motion: 'bounce', bgFrom: '#10B981', bgTo: '#06B6D4', tags: ['happy', 'smile', 'joy', 'great'] },
  { id: 'gif-star', emoji: '🤩', label: 'AMAZING', category: 'happy', motion: 'pop', bgFrom: '#F59E0B', bgTo: '#EC4899', tags: ['amazing', 'wow', 'happy', 'star'] },
  { id: 'gif-clap', emoji: '👏', label: 'BRAVO', category: 'happy', motion: 'pulse', bgFrom: '#2563EB', bgTo: '#10B981', tags: ['clap', 'bravo', 'applause', 'congrats', 'good job'] },
  { id: 'gif-rainbow', emoji: '🌈', label: 'GOOD VIBES', category: 'happy', motion: 'float', bgFrom: '#06B6D4', bgTo: '#A855F7', tags: ['happy', 'vibes', 'rainbow', 'hope'] },

  // Sad
  { id: 'gif-cry', emoji: '😭', label: 'CRYING', category: 'sad', motion: 'shake', bgFrom: '#1D4ED8', bgTo: '#1E3A8A', tags: ['cry', 'sad', 'tears', 'upset'] },
  { id: 'gif-miss', emoji: '🥺', label: 'MISS YOU', category: 'sad', motion: 'pulse', bgFrom: '#4338CA', bgTo: '#6D28D9', tags: ['miss', 'please', 'sad', 'sorry'] },
  { id: 'gif-broken', emoji: '💔', label: 'HEARTBREAK', category: 'sad', motion: 'wobble', bgFrom: '#881337', bgTo: '#312E81', tags: ['heartbreak', 'sad', 'hurt', 'broken'] },
  { id: 'gif-rain', emoji: '🌧️', label: 'MEH...', category: 'sad', motion: 'float', bgFrom: '#334155', bgTo: '#0F172A', tags: ['sad', 'rain', 'meh', 'bored', 'blue'] },

  // Angry
  { id: 'gif-mad', emoji: '😡', label: 'SO MAD', category: 'angry', motion: 'shake', bgFrom: '#B91C1C', bgTo: '#7F1D1D', tags: ['angry', 'mad', 'furious', 'rage'] },
  { id: 'gif-ugh', emoji: '😤', label: 'UGH!', category: 'angry', motion: 'pop', bgFrom: '#DC2626', bgTo: '#EA580C', tags: ['ugh', 'annoyed', 'angry', 'frustrated'] },
  { id: 'gif-stop', emoji: '🛑', label: 'STOP IT', category: 'angry', motion: 'zoom', bgFrom: '#991B1B', bgTo: '#450A0A', tags: ['stop', 'enough', 'angry', 'no'] },
  { id: 'gif-eyeroll', emoji: '🙄', label: 'SERIOUSLY?', category: 'angry', motion: 'wobble', bgFrom: '#475569', bgTo: '#7F1D1D', tags: ['really', 'eyeroll', 'annoyed', 'seriously'] },

  // Party
  { id: 'gif-party', emoji: '🎉', label: 'YAY!', category: 'party', motion: 'wobble', bgFrom: '#EC4899', bgTo: '#F59E0B', tags: ['yay', 'party', 'celebrate', 'congrats', 'happy'] },
  { id: 'gif-bday', emoji: '🎂', label: 'HBD!', category: 'party', motion: 'bounce', bgFrom: '#F43F5E', bgTo: '#A855F7', tags: ['birthday', 'hbd', 'cake', 'party', 'happy birthday'] },
  { id: 'gif-dance', emoji: '💃', label: 'DANCE!', category: 'party', motion: 'wobble', bgFrom: '#DB2777', bgTo: '#4F46E5', tags: ['dance', 'party', 'fun', 'music'] },
  { id: 'gif-toast', emoji: '🥂', label: 'CHEERS!', category: 'party', motion: 'pop', bgFrom: '#CA8A04', bgTo: '#D97706', tags: ['cheers', 'congrats', 'toast', 'party', 'celebrate'] },

  // Chill
  { id: 'gif-chill', emoji: '😎', label: 'CHILL', category: 'chill', motion: 'float', bgFrom: '#0D9488', bgTo: '#2563EB', tags: ['chill', 'cool', 'relax', 'mood'] },
  { id: 'gif-vibe', emoji: '🎧', label: 'VIBING', category: 'chill', motion: 'bounce', bgFrom: '#4F46E5', bgTo: '#0891B2', tags: ['vibe', 'music', 'chill', 'good'] },
  { id: 'gif-coffee', emoji: '☕', label: 'NEED COFFEE', category: 'chill', motion: 'float', bgFrom: '#78350F', bgTo: '#B45309', tags: ['coffee', 'morning', 'tired', 'chill'] },
  { id: 'gif-sleep', emoji: '😴', label: 'SLEEPY', category: 'chill', motion: 'pulse', bgFrom: '#1E293B', bgTo: '#312E81', tags: ['sleep', 'tired', 'nap', 'bored'] },

  // Greet
  { id: 'gif-hi', emoji: '👋', label: 'HEY!', category: 'greet', motion: 'wobble', bgFrom: '#0284C7', bgTo: '#2563EB', tags: ['hi', 'hey', 'hello', 'wave', 'greet'] },
  { id: 'gif-namaste', emoji: '🙏', label: 'NAMASTE', category: 'greet', motion: 'pulse', bgFrom: '#EA580C', bgTo: '#D97706', tags: ['namaste', 'hello', 'india', 'thanks', 'greet'] },
  { id: 'gif-gm', emoji: '☀️', label: 'GOOD DAY', category: 'greet', motion: 'spin', bgFrom: '#F59E0B', bgTo: '#10B981', tags: ['morning', 'sun', 'hello', 'good day', 'good morning'] },
  { id: 'gif-gn', emoji: '🌙', label: 'GOODNIGHT', category: 'greet', motion: 'float', bgFrom: '#1E293B', bgTo: '#4338CA', tags: ['night', 'sleep', 'moon', 'bye', 'good night'] },
  { id: 'gif-bye', emoji: '✌️', label: 'BYE!', category: 'greet', motion: 'bounce', bgFrom: '#0D9488', bgTo: '#4F46E5', tags: ['bye', 'later', 'see ya', 'peace'] },
  { id: 'gif-brb', emoji: '⏳', label: 'BRB', category: 'greet', motion: 'spin', bgFrom: '#6366F1', bgTo: '#7C3AED', tags: ['brb', 'wait', 'soon', 'away'] },
  { id: 'gif-omw', emoji: '🏃', label: 'ON MY WAY', category: 'greet', motion: 'bounce', bgFrom: '#2563EB', bgTo: '#06B6D4', tags: ['omw', 'on my way', 'coming', 'fast'] },
];

const stickerCache = new Map<string, string>();

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function renderStickerDataUrl(sticker: StickerItem): string {
  if (typeof document === 'undefined') return '';
  const cached = stickerCache.get(sticker.id);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.clearRect(0, 0, size, size);

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  roundRectPath(ctx, 20, 20, size - 40, size - 40, 54);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  const grad = ctx.createLinearGradient(28, 28, size - 28, size - 28);
  grad.addColorStop(0, sticker.bgFrom);
  grad.addColorStop(1, sticker.bgTo);
  roundRectPath(ctx, 32, 32, size - 64, size - 64, 44);
  ctx.fillStyle = grad;
  ctx.fill();

  const gloss = ctx.createLinearGradient(0, 32, 0, 128);
  gloss.addColorStop(0, 'rgba(255, 255, 255, 0.30)');
  gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
  roundRectPath(ctx, 38, 38, size - 76, 84, 36);
  ctx.fillStyle = gloss;
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '106px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  ctx.fillText(sticker.emoji, size / 2, 108);

  ctx.save();
  roundRectPath(ctx, 42, 166, size - 84, 46, 23);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.fill();
  ctx.restore();

  ctx.font = '800 28px "DM Sans", system-ui, sans-serif';
  ctx.fillStyle = sticker.textColor ?? sticker.bgFrom;
  ctx.fillText(sticker.label, size / 2, 190);

  const url = canvas.toDataURL('image/png');
  stickerCache.set(sticker.id, url);
  return url;
}

export function getGifMotionClass(motion: GifMotion): string {
  switch (motion) {
    case 'bounce':
      return 'mk-gif-bounce';
    case 'shake':
      return 'mk-gif-shake';
    case 'pulse':
      return 'mk-gif-pulse';
    case 'spin':
      return 'mk-gif-spin';
    case 'float':
      return 'mk-gif-float';
    case 'zoom':
      return 'mk-gif-zoom';
    case 'pop':
      return 'mk-gif-pop';
    case 'wobble':
      return 'mk-gif-wobble';
  }
}
