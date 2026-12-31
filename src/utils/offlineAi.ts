export type OfflineAiMode = 'reply' | 'polish' | 'shorten' | 'casual' | 'formal' | 'translate' | 'expand';

const TYPO_MAP: Record<string, string> = {
  teh: 'the',
  recieve: 'receive',
  seperate: 'separate',
  definately: 'definitely',
  ocured: 'occurred',
  dont: "don't",
  cant: "can't",
  wont: "won't",
  didnt: "didn't",
  isnt: "isn't",
  arent: "aren't",
  wasnt: "wasn't",
  wouldnt: "wouldn't",
  shouldnt: "shouldn't",
  couldnt: "couldn't",
  im: "I'm",
  ive: "I've",
  ill: "I'll",
  id: "I'd",
  u: 'you',
  ur: 'your',
  r: 'are',
  plz: 'please',
  pls: 'please',
  thx: 'thanks',
  ty: 'thank you',
  bcz: 'because',
  cuz: 'because',
  msg: 'message',
  msgs: 'messages',
  idk: "I don't know",
  omw: 'on my way',
  brb: 'be right back',
  tbh: 'to be honest',
  ngl: 'not gonna lie',
  btw: 'by the way',
  gr8: 'great',
  gud: 'good',
  tmrw: 'tomorrow',
  tday: 'today',
  ya: 'yeah',
};

const FORMAL_REPLACEMENTS: [RegExp, string][] = [
  [/\bhey\b/gi, 'Hello'],
  [/\bhi\b/gi, 'Hello'],
  [/\bthanks\b/gi, 'Thank you'],
  [/\bthx\b/gi, 'Thank you'],
  [/\bsorry\b/gi, 'My apologies'],
  [/\bcan't\b/gi, 'cannot'],
  [/\bwon't\b/gi, 'will not'],
  [/\bdon't\b/gi, 'do not'],
  [/\bdidn't\b/gi, 'did not'],
  [/\bi'm\b/gi, 'I am'],
  [/\bi'll\b/gi, 'I will'],
  [/\bwe're\b/gi, 'we are'],
  [/\basap\b/gi, 'at your earliest convenience'],
  [/\bgonna\b/gi, 'going to'],
  [/\bwanna\b/gi, 'would like to'],
  [/\bgotta\b/gi, 'need to'],
  [/\byeah\b/gi, 'Yes'],
  [/\byep\b/gi, 'Yes'],
  [/\bnope\b/gi, 'No'],
  [/\bawesome\b/gi, 'excellent'],
  [/\bcool\b/gi, 'great'],
  [/\bplz\b/gi, 'please'],
];

const CASUAL_REPLACEMENTS: [RegExp, string][] = [
  [/\bhello\b/gi, 'Hey'],
  [/\bgreetings\b/gi, 'Hey there'],
  [/\bthank you very much\b/gi, 'thanks so much'],
  [/\bthank you\b/gi, 'thanks'],
  [/\bmy apologies\b/gi, 'sorry about that'],
  [/\bi am\b/gi, "I'm"],
  [/\bcannot\b/gi, "can't"],
  [/\bwill not\b/gi, "won't"],
  [/\bdo not\b/gi, "don't"],
  [/\bdid not\b/gi, "didn't"],
  [/\bat your earliest convenience\b/gi, 'when you get a sec'],
  [/\bplease be advised\b/gi, 'just a heads up'],
  [/\bi would like to\b/gi, "I'd love to"],
  [/\bregards\b/gi, 'take care'],
];

const SHORTEN_REPLACEMENTS: [RegExp, string][] = [
  [/\bin order to\b/gi, 'to'],
  [/\bat this point in time\b/gi, 'now'],
  [/\bdue to the fact that\b/gi, 'because'],
  [/\bfor the purpose of\b/gi, 'for'],
  [/\bi would like to know if\b/gi, 'can'],
  [/\bjust wanted to let you know that\b/gi, 'heads up:'],
  [/\bplease let me know\b/gi, 'LMK'],
  [/\b(really|actually|basically|literally|very|quite|kind of|sort of|just)\s+/gi, ''],
];

const OFFLINE_PHRASEBOOK: Record<string, Record<string, string>> = {
  hello: {
    Hindi: 'नमस्ते (Namaste)',
    Spanish: '¡Hola!',
    French: 'Bonjour !',
    German: 'Hallo!',
    Arabic: 'مرحباً!',
    Portuguese: 'Olá!',
    Japanese: 'こんにちは (Konnichiwa)',
  },
  'thank you': {
    Hindi: 'धन्यवाद (Dhanyawad)',
    Spanish: '¡Muchas gracias!',
    French: 'Merci beaucoup !',
    German: 'Vielen Dank!',
    Arabic: 'شكراً جزيلاً!',
    Portuguese: 'Muito obrigado!',
    Japanese: 'ありがとうございます (Arigatou gozaimasu)',
  },
  thanks: {
    Hindi: 'शुक्रिया (Shukriya)',
    Spanish: '¡Gracias!',
    French: 'Merci !',
    German: 'Danke!',
    Arabic: 'شكراً!',
    Portuguese: 'Obrigado!',
    Japanese: 'ありがとう (Arigatou)',
  },
  'how are you': {
    Hindi: 'आप कैसे हैं? (Aap kaise hain?)',
    Spanish: '¿Cómo estás?',
    French: 'Comment allez-vous ?',
    German: 'Wie geht es dir?',
    Arabic: 'كيف حالك؟',
    Portuguese: 'Como você está?',
    Japanese: 'お元気ですか？ (Ogenki desu ka?)',
  },
  'good morning': {
    Hindi: 'सुप्रभात (Suprabhat)',
    Spanish: '¡Buenos días!',
    French: 'Bonjour !',
    German: 'Guten Morgen!',
    Arabic: 'صباح الخير!',
    Portuguese: 'Bom dia!',
    Japanese: 'おはよう (Ohayou)',
  },
  'good night': {
    Hindi: 'शुभ रात्रि (Shubh ratri)',
    Spanish: '¡Buenas noches!',
    French: 'Bonne nuit !',
    German: 'Gute Nacht!',
    Arabic: 'تصبح على خير!',
    Portuguese: 'Boa noite!',
    Japanese: 'おやすみ (Oyasumi)',
  },
  'on my way': {
    Hindi: 'मैं रास्ते में हूँ (Main raste mein hoon)',
    Spanish: 'Estoy en camino.',
    French: "J'arrive !",
    German: 'Ich bin unterwegs.',
    Arabic: 'أنا في الطريق.',
    Portuguese: 'Estou a caminho.',
    Japanese: '今向かっています (Ima mukatte imasu)',
  },
  sorry: {
    Hindi: 'माफ़ कीजिए (Maaf kijiye)',
    Spanish: 'Lo siento.',
    French: 'Désolé(e).',
    German: 'Entschuldigung.',
    Arabic: 'آسف.',
    Portuguese: 'Desculpe.',
    Japanese: 'ごめんなさい (Gomen nasai)',
  },
  'see you later': {
    Hindi: 'फिर मिलते हैं (Phir milte hain)',
    Spanish: '¡Nos vemos luego!',
    French: 'À plus tard !',
    German: 'Bis später!',
    Arabic: 'أراك لاحقاً!',
    Portuguese: 'Até mais!',
    Japanese: 'また後で (Mata ato de)',
  },
  yes: {
    Hindi: 'हाँ (Haan)',
    Spanish: 'Sí',
    French: 'Oui',
    German: 'Ja',
    Arabic: 'نعم',
    Portuguese: 'Sim',
    Japanese: 'はい (Hai)',
  },
  no: {
    Hindi: 'नहीं (Nahi)',
    Spanish: 'No',
    French: 'Non',
    German: 'Nein',
    Arabic: 'لا',
    Portuguese: 'Não',
    Japanese: 'いいえ (Iie)',
  },
};

function fixPunctuation(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').replace(/\s+([,.!?;:])/g, '$1').trim();
  if (!cleaned) return '';
  const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  if (/[.!?।؟]$/.test(capitalized)) return capitalized;
  return capitalized + '.';
}

function polishText(input: string): string {
  const tokens = input.split(/(\s+)/);
  const corrected = tokens.map((tok) => {
    const match = tok.match(/^([A-Za-z']+)([.,!?;:]*)$/);
    if (!match) return tok;
    const lower = match[1].toLowerCase();
    if (lower === 'i') return 'I' + match[2];
    const replacement = TYPO_MAP[lower];
    if (replacement) return replacement + match[2];
    return tok;
  });
  return fixPunctuation(corrected.join('')).replace(/([.!?]\s+)([a-z])/g, (_, p, c) => p + c.toUpperCase());
}

function applyRules(text: string, rules: [RegExp, string][]): string {
  let out = text;
  for (const [pattern, replacement] of rules) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

function generateReplies(source: string, language: string): string[] {
  const lower = source.toLowerCase();

  if (language === 'Hindi') {
    if (lower.includes('thank') || lower.includes('धन्यवाद') || lower.includes('shukriya')) {
      return ['आपका स्वागत है!', 'कोई बात नहीं, कभी भी पूछें।', 'खुशी हुई मदद करके!'];
    }
    if (lower.includes('?') || lower.includes('कैसे') || lower.includes('kaise')) {
      return ['मैं ठीक हूँ, आप कैसे हैं?', 'हाँ, बिल्कुल!', 'थोड़ी देर में बताता हूँ।'];
    }
    return ['नमस्ते! कैसे हैं आप?', 'जी, बिल्कुल ठीक है।', 'जल्दी बात करते हैं!'];
  }

  if (language === 'Spanish') {
    if (lower.includes('gracias')) return ['¡De nada!', '¡Con mucho gusto!', 'Avísame si necesitas algo más.'];
    if (lower.includes('?')) return ['¡Sí, claro!', 'Déjame revisar y te digo.', 'En unos minutos te confirmo.'];
    return ['¡Hola! ¿Todo bien?', 'Perfecto, gracias por avisar.', '¡Nos vemos pronto!'];
  }

  if (lower.match(/\b(thank|thanks|thx|appreciate)\b/)) {
    return ["You're welcome!", 'Anytime! Happy to help.', 'No problem at all.'];
  }
  if (lower.match(/\b(sorry|apologize|my bad|late)\b/)) {
    return ['No worries at all!', "It's totally fine, take your time.", 'Thanks for letting me know.'];
  }
  if (lower.match(/\b(where|eta|arrive|coming|reach)\b/)) {
    return ['On my way, be there soon!', 'About 10 minutes out.', 'Leaving now, see you shortly!'];
  }
  if (lower.match(/\b(meet|meeting|call|schedule|time|today|tomorrow)\b/)) {
    return ['Works for me! See you then.', 'Can we push it by 15 minutes?', "I'll check my calendar and confirm."];
  }
  if (lower.match(/\b(food|lunch|dinner|coffee|eat)\b/)) {
    return ['Sounds great, count me in!', 'What place are you thinking?', "I'm free in about 20 minutes."];
  }
  if (lower.match(/\b(happy birthday|congrats|congratulations|great job)\b/)) {
    return ['Thank you so much!', 'Really appreciate it!', 'That means a lot, thanks!'];
  }
  if (lower.includes('?')) {
    return ['Yes, sounds good to me!', 'Let me check and get back to you.', 'Sure thing, give me a moment.'];
  }
  if (lower.match(/\b(hi|hello|hey|morning|evening)\b/)) {
    return ['Hey! How are you doing?', 'Hi there! Hope your day is going well.', 'Hey, good to hear from you!'];
  }
  return ['Sounds good, thanks!', 'Got it—talk soon!', 'Awesome, let me know if anything changes.'];
}

function translateOffline(input: string, targetLanguage: string): string {
  if (targetLanguage === 'English') {
    return polishText(input);
  }
  const lower = input.toLowerCase().replace(/[.!?]+$/, '').trim();
  if (OFFLINE_PHRASEBOOK[lower]?.[targetLanguage]) {
    return OFFLINE_PHRASEBOOK[lower][targetLanguage];
  }
  for (const [phrase, translations] of Object.entries(OFFLINE_PHRASEBOOK)) {
    if (lower.includes(phrase) && translations[targetLanguage]) {
      return translations[targetLanguage];
    }
  }
  return `[Offline ${targetLanguage}] ${polishText(input)}`;
}

export function runOfflineAi(
  mode: OfflineAiMode,
  rawText: string,
  targetLanguage = 'English'
): string[] {
  const input = rawText.trim();

  switch (mode) {
    case 'reply':
      return generateReplies(input, targetLanguage);

    case 'polish':
      if (!input) return ['Type or paste a message first to polish it offline.'];
      return [polishText(input)];

    case 'shorten': {
      if (!input) return ['Type a longer message to shorten it offline.'];
      const tightened = applyRules(polishText(input), SHORTEN_REPLACEMENTS);
      const words = tightened.split(/\s+/).filter(Boolean);
      const compact = words.length > 14 ? words.slice(0, 14).join(' ').replace(/[,;:]+$/, '') + '.' : tightened;
      return [fixPunctuation(compact)];
    }

    case 'casual': {
      if (!input) return ['Hey! Just checking in—hope your day is going great.'];
      const casual = applyRules(polishText(input), CASUAL_REPLACEMENTS)
        .replace(/\.$/, '')
        .trim();
      return [`${casual}!`, `Hey, ${casual.charAt(0).toLowerCase() + casual.slice(1)}.`];
    }

    case 'formal': {
      if (!input) return ['Hello, I hope you are doing well. Please let me know how I can assist.'];
      const formal = fixPunctuation(applyRules(polishText(input), FORMAL_REPLACEMENTS));
      const withClose = formal.length < 70 && !formal.toLowerCase().includes('thank')
        ? `${formal} Thank you.`
        : formal;
      return [withClose];
    }

    case 'translate':
      if (!input) return [OFFLINE_PHRASEBOOK.hello[targetLanguage] ?? 'Hello!'];
      return [translateOffline(input, targetLanguage)];

    case 'expand': {
      if (!input) return ['Just wanted to follow up quickly and make sure everything is on track on your end.'];
      const core = polishText(input).replace(/\.$/, '');
      return [
        `${core}. Please let me know if you need anything else or would like to adjust the timing.`,
        `Hi! ${core}. Happy to chat more whenever you're free.`,
      ];
    }

    default:
      return [polishText(input)];
  }
}
