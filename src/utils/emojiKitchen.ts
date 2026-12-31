export type KitchenBlendMode = 'duo' | 'orbit' | 'badge' | 'crown' | 'spark' | 'stack';

export const KITCHEN_BASE_EMOJIS = [
  '😀', '😂', '😍', '😎', '🥳', '😭', '🤔', '😡', '😴', '🤯', '🥶', '🥺',
  '🤖', '👻', '🐱', '🐶', '🐸', '🐼', '🦊', '🐵', '🔥', '❤️', '⭐', '💀',
];

export const KITCHEN_MIX_EMOJIS = [
  '🔥', '❤️', '✨', '👑', '🎉', '🌈', '❄️', '⚡', '💎', '🚀', '🌸', '🍀',
  '🎵', '☕', '🍕', '🕶️', '💫', '🦋', '🌙', '☀️', '💯', '💔', '🎯', '🏆',
];

export const POPULAR_KITCHEN_COMBOS: { a: string; b: string; mode: KitchenBlendMode; label: string }[] = [
  { a: '😂', b: '🔥', mode: 'orbit', label: 'Laughing Fire' },
  { a: '😎', b: '👑', mode: 'crown', label: 'Royal Cool' },
  { a: '😍', b: '✨', mode: 'spark', label: 'Starry Love' },
  { a: '🤖', b: '❤️', mode: 'badge', label: 'Cyber Heart' },
  { a: '🐱', b: '☕', mode: 'duo', label: 'Cozy Cat' },
  { a: '🥳', b: '🎉', mode: 'orbit', label: 'Party Max' },
  { a: '🥶', b: '🔥', mode: 'stack', label: 'Hot & Cold' },
  { a: '💀', b: '💎', mode: 'crown', label: 'Iced Out' },
];

export function renderEmojiMashupDataUrl(
  emojiA: string,
  emojiB: string,
  mode: KitchenBlendMode,
  bgColor = '#1E293B'
): string {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.clearRect(0, 0, size, size);

  // Soft circular sticker backing
  const grad = ctx.createRadialGradient(size * 0.35, size * 0.3, 12, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, bgColor + 'ee');
  grad.addColorStop(1, bgColor + 'bb');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.44, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontStack = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

  if (mode === 'crown') {
    ctx.font = `128px ${fontStack}`;
    ctx.fillText(emojiA, size / 2, size * 0.57);
    ctx.save();
    ctx.translate(size * 0.56, size * 0.25);
    ctx.rotate(0.18);
    ctx.font = `76px ${fontStack}`;
    ctx.fillText(emojiB, 0, 0);
    ctx.restore();
  } else if (mode === 'badge') {
    ctx.font = `134px ${fontStack}`;
    ctx.fillText(emojiA, size * 0.47, size * 0.52);
    ctx.font = `74px ${fontStack}`;
    ctx.fillText(emojiB, size * 0.74, size * 0.72);
  } else if (mode === 'orbit') {
    ctx.font = `118px ${fontStack}`;
    ctx.fillText(emojiA, size / 2, size * 0.53);
    const orbitPositions = [
      [0.24, 0.28, -0.25],
      [0.77, 0.27, 0.22],
      [0.25, 0.76, 0.16],
      [0.76, 0.75, -0.2],
    ];
    for (const [px, py, rot] of orbitPositions) {
      ctx.save();
      ctx.translate(size * px, size * py);
      ctx.rotate(rot);
      ctx.font = `44px ${fontStack}`;
      ctx.fillText(emojiB, 0, 0);
      ctx.restore();
    }
  } else if (mode === 'spark') {
    ctx.font = `122px ${fontStack}`;
    ctx.fillText(emojiA, size / 2, size * 0.53);
    ctx.globalAlpha = 0.92;
    ctx.font = `56px ${fontStack}`;
    ctx.fillText(emojiB, size * 0.24, size * 0.28);
    ctx.fillText(emojiB, size * 0.77, size * 0.26);
    ctx.font = `40px ${fontStack}`;
    ctx.fillText(emojiB, size * 0.78, size * 0.72);
    ctx.globalAlpha = 1;
  } else if (mode === 'stack') {
    ctx.font = `98px ${fontStack}`;
    ctx.fillText(emojiA, size * 0.5, size * 0.37);
    ctx.fillText(emojiB, size * 0.5, size * 0.70);
  } else {
    // duo side-by-side
    ctx.save();
    ctx.translate(size * 0.36, size * 0.53);
    ctx.rotate(-0.12);
    ctx.font = `98px ${fontStack}`;
    ctx.fillText(emojiA, 0, 0);
    ctx.restore();
    ctx.save();
    ctx.translate(size * 0.65, size * 0.53);
    ctx.rotate(0.12);
    ctx.font = `98px ${fontStack}`;
    ctx.fillText(emojiB, 0, 0);
    ctx.restore();
  }

  return canvas.toDataURL('image/png');
}
