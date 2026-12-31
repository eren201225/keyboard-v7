import { LANGUAGES } from '../data/languages';
import type { CustomWord, KeyRect, LanguageCode, Point2D } from '../types/keyboard';

const RESAMPLE_COUNT = 18;

function distance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function pathLength(pts: { x: number; y: number }[]): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += distance(pts[i - 1], pts[i]);
  }
  return len;
}

function resamplePolyline(pts: { x: number; y: number }[], n = RESAMPLE_COUNT): { x: number; y: number }[] {
  if (pts.length === 0) return [];
  if (pts.length === 1) return Array.from({ length: n }, () => ({ ...pts[0] }));
  const total = pathLength(pts);
  if (total < 1) return Array.from({ length: n }, () => ({ ...pts[0] }));

  const step = total / (n - 1);
  const out: { x: number; y: number }[] = [{ ...pts[0] }];
  let accum = 0;
  let prev = { ...pts[0] };

  let i = 1;
  while (i < pts.length && out.length < n) {
    const curr = pts[i];
    const d = distance(prev, curr);
    if (accum + d >= step && d > 0) {
      const t = (step - accum) / d;
      const nx = prev.x + t * (curr.x - prev.x);
      const ny = prev.y + t * (curr.y - prev.y);
      const np = { x: nx, y: ny };
      out.push(np);
      prev = np;
      accum = 0;
    } else {
      accum += d;
      prev = curr;
      i++;
    }
  }
  while (out.length < n) {
    out.push({ ...pts[pts.length - 1] });
  }
  return out;
}

export function buildCandidateVocabulary(
  primaryLang: LanguageCode,
  enabledLanguages: LanguageCode[],
  customWords: CustomWord[]
): string[] {
  const langs = Array.from(new Set<LanguageCode>([primaryLang, ...enabledLanguages]));
  const seen = new Set<string>();
  const vocab: string[] = [];

  for (const cw of customWords) {
    const clean = cw.word.trim();
    if (clean && !clean.includes(' ') && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase());
      vocab.push(clean);
    }
  }

  for (const code of langs) {
    const def = LANGUAGES[code];
    if (!def) continue;
    for (const w of def.words) {
      const lower = w.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        vocab.push(w);
      }
    }
  }
  return vocab;
}

export function decodeGlidePath(
  points: Point2D[],
  keys: KeyRect[],
  vocabulary: string[]
): { word: string; score: number }[] {
  if (points.length < 3 || keys.length === 0) return [];
  const totalLen = pathLength(points);
  if (totalLen < 24) return [];

  const keyMap = new Map<string, KeyRect>();
  for (const k of keys) {
    keyMap.set(k.normLabel, k);
  }

  const resampledInput = resamplePolyline(points, RESAMPLE_COUNT);
  const startPt = points[0];
  const endPt = points[points.length - 1];

  // Build rough hit sequence of keys passed over for fast bonus check
  const visitedSequence: string[] = [];
  for (const p of points) {
    const hit = keys.find((k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h);
    if (hit && visitedSequence[visitedSequence.length - 1] !== hit.normLabel) {
      visitedSequence.push(hit.normLabel);
    }
  }

  const avgKeyW = keys.reduce((s, k) => s + k.w, 0) / keys.length;
  const maxEndpointDist = avgKeyW * 2.1;

  const scored: { word: string; score: number }[] = [];

  for (const word of vocabulary) {
    if (word.length < 2) continue;
    const chars = [...word.toLowerCase()];
    // Collapse consecutive duplicate letters for geometric polyline
    const wordPts: { x: number; y: number }[] = [];
    let validCount = 0;
    for (let i = 0; i < chars.length; i++) {
      if (i > 0 && chars[i] === chars[i - 1]) {
        validCount++;
        continue;
      }
      const rect = keyMap.get(chars[i]);
      if (rect) {
        wordPts.push({ x: rect.cx, y: rect.cy });
        validCount++;
      }
    }
    if (validCount / chars.length < 0.85 || wordPts.length === 0) continue;

    const firstKey = wordPts[0];
    const lastKey = wordPts[wordPts.length - 1];
    const dStart = distance(startPt, firstKey);
    const dEnd = distance(endPt, lastKey);
    if (dStart > maxEndpointDist || dEnd > maxEndpointDist) continue;

    const resampledWord = resamplePolyline(wordPts, RESAMPLE_COUNT);
    let shapeSum = 0;
    for (let i = 0; i < RESAMPLE_COUNT; i++) {
      shapeSum += distance(resampledInput[i], resampledWord[i]);
    }
    const avgShapeDist = shapeSum / RESAMPLE_COUNT;

    // Order subsequence match bonus
    let vIdx = 0;
    let hits = 0;
    for (const ch of chars) {
      for (let j = vIdx; j < visitedSequence.length; j++) {
        if (visitedSequence[j] === ch) {
          hits++;
          vIdx = j + 1;
          break;
        }
      }
    }
    const hitRatio = hits / chars.length;
    const lengthPenalty = Math.abs(totalLen - pathLength(wordPts)) * 0.08;

    const score = dStart * 0.55 + dEnd * 0.55 + avgShapeDist * 1.15 + lengthPenalty - hitRatio * 28;
    scored.push({ word, score });
  }

  scored.sort((a, b) => a.score - b.score);
  return scored.slice(0, 5);
}

function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

function matchCase(source: string, suggestion: string): string {
  if (!source) return suggestion;
  if (source.length > 1 && source === source.toUpperCase()) return suggestion.toUpperCase();
  if (source[0] === source[0].toUpperCase() && source[0] !== source[0].toLowerCase()) {
    return suggestion.charAt(0).toUpperCase() + suggestion.slice(1);
  }
  return suggestion;
}

export function getSmartSuggestions(
  textBeforeCursor: string,
  primaryLang: LanguageCode,
  enabledLanguages: LanguageCode[],
  customWords: CustomWord[],
  maxResults = 10
): string[] {
  const langs = Array.from(new Set<LanguageCode>([primaryLang, ...enabledLanguages]));
  const match = textBeforeCursor.match(/([^\s.,!?;:]+)$/);
  const activeWord = match ? match[1] : '';
  const activeLower = activeWord.toLowerCase();

  // If user is mid-word, check shortcuts + prefix matches + fuzzy typo matches
  if (activeWord.length > 0) {
    const results: string[] = [];
    const seen = new Set<string>();
    const addResult = (candidate: string, preserveCase = true) => {
      const formatted = preserveCase ? matchCase(activeWord, candidate) : candidate;
      const key = formatted.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        results.push(formatted);
      }
    };

    // 1. Exact shortcut expansion first
    for (const cw of customWords) {
      if (cw.shortcut && cw.shortcut.toLowerCase() === activeLower) {
        addResult(cw.word, false);
      }
    }
    // 2. Custom word prefix
    for (const cw of customWords) {
      if (cw.word.toLowerCase().startsWith(activeLower)) {
        addResult(cw.word, false);
      }
    }
    // 3. Language dictionary prefix matches
    for (const code of langs) {
      const def = LANGUAGES[code];
      if (!def) continue;
      for (const w of def.words) {
        if (w.toLowerCase().startsWith(activeLower)) {
          addResult(w);
          if (results.length >= maxResults) return results;
        }
      }
    }
    // 4. Fuzzy typo correction for words of length >= 2
    if (results.length < maxResults && activeLower.length >= 2) {
      const maxDist = activeLower.length >= 5 ? 2 : 1;
      const fuzzy: { word: string; dist: number }[] = [];
      for (const code of langs) {
        const def = LANGUAGES[code];
        if (!def) continue;
        for (const w of def.words) {
          const wl = w.toLowerCase();
          if (seen.has(wl) || Math.abs(wl.length - activeLower.length) > maxDist) continue;
          const dist = levenshteinDistance(activeLower, wl);
          if (dist > 0 && dist <= maxDist) {
            fuzzy.push({ word: w, dist });
          }
        }
      }
      fuzzy.sort((a, b) => a.dist - b.dist || a.word.length - b.word.length);
      for (const item of fuzzy) {
        addResult(item.word);
        if (results.length >= maxResults) break;
      }
    }
    // 5. Fallback: include literal typed word if nothing matched
    if (results.length === 0) {
      return [activeWord];
    }
    return results.slice(0, maxResults);
  }

  // Otherwise suggest next words based on previous completed word + top dictionary words
  const results: string[] = [];
  const seen = new Set<string>();
  const addNext = (w: string) => {
    const key = w.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      results.push(w);
    }
  };

  const prevMatch = textBeforeCursor.trimEnd().match(/([^\s.,!?;:]+)$/);
  const prevWord = prevMatch ? prevMatch[1].toLowerCase() : '';
  if (prevWord) {
    for (const code of langs) {
      const next = LANGUAGES[code]?.bigrams[prevWord];
      if (next && next.length > 0) {
        for (const w of next) {
          addNext(w);
          if (results.length >= maxResults) return results;
        }
      }
    }
  }

  // Top up with primary language starter/frequent words so strip stays rich
  const primary = LANGUAGES[primaryLang];
  if (primary) {
    for (const w of primary.words) {
      addNext(w);
      if (results.length >= maxResults) break;
    }
  }

  return results.length > 0 ? results.slice(0, maxResults) : ['the', 'hello', 'thanks', 'good', 'yes'];
}

export function getShortcutExpansion(
  word: string,
  customWords: CustomWord[]
): string | null {
  const lower = word.toLowerCase();
  const hit = customWords.find((cw) => cw.shortcut && cw.shortcut.toLowerCase() === lower);
  return hit ? hit.word : null;
}
