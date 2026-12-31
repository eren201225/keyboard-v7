import type { LanguageCode, LanguageDefinition } from '../types/keyboard';

export const SYMBOLS_PAGE_1: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['@', '#', '$', '_', '&', '-', '+', '(', ')', '/'],
  ['*', '"', "'", ':', ';', '!', '?'],
];

export const SYMBOLS_PAGE_2: string[][] = [
  ['~', '`', '|', '•', '√', 'π', '÷', '×', '¶', '∆'],
  ['£', '¢', '€', '¥', '^', '°', '=', '{', '}', '\\'],
  ['%', '©', '®', '™', '✓', '[', ']'],
];

export { FULL_EMOJI_GROUPS as EMOJI_GROUPS } from './emojiCatalog';

const ENGLISH_WORDS = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it', 'for', 'not', 'on', 'with',
  'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she',
  'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out',
  'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time', 'no',
  'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them',
  'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also',
  'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new',
  'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'hello', 'world', 'keyboard',
  'android', 'custom', 'theme', 'glide', 'gesture', 'typing', 'voice', 'language', 'dictionary',
  'quick', 'brown', 'fox', 'jumps', 'lazy', 'dog', 'fast', 'smooth', 'great', 'awesome', 'love',
  'today', 'tomorrow', 'morning', 'night', 'please', 'thanks', 'thank', 'sorry', 'happy', 'build',
  'export', 'download', 'project', 'design', 'style', 'font', 'sound', 'haptic', 'color', 'dark',
  'light', 'mobile', 'phone', 'screen', 'message', 'send', 'friend', 'family', 'home', 'music',
  'photo', 'video', 'write', 'read', 'learn', 'smart', 'simple', 'clean', 'fresh', 'magic',
  'focus', 'craft', 'studio', 'ready', 'welcome', 'settings', 'system', 'input', 'space', 'shift',
  'enter', 'delete', 'search', 'share', 'notes', 'meeting', 'call', 'later', 'soon', 'always',
  'never', 'maybe', 'really', 'very', 'much', 'more', 'best', 'better', 'life', 'live', 'play',
  'start', 'stop', 'open', 'close', 'save', 'next', 'done', 'right', 'left', 'here', 'where',
];

const HINDI_WORDS = [
  'namaste', 'dhanyawad', 'kaise', 'aap', 'main', 'theek', 'hoon', 'bahut', 'accha', 'pyaar',
  'dost', 'ghar', 'kaam', 'samay', 'subah', 'raat', 'shaam', 'din', 'aaj', 'kal', 'kya', 'kyun',
  'kahan', 'kab', 'haan', 'nahi', 'chalo', 'aao', 'jao', 'dekho', 'suno', 'likho', 'bharat',
  'hindi', 'bhasha', 'shabd', 'sandesh', 'namaskar', 'shukriya', 'kripya', 'maaf', 'khushi',
  'नमस्ते', 'धन्यवाद', 'कैसे', 'आप', 'मैं', 'ठीक', 'हूँ', 'बहुत', 'अच्छा', 'प्यार', 'दोस्त',
  'घर', 'काम', 'समय', 'सुबह', 'रात', 'शाम', 'दिन', 'आज', 'कल', 'क्या', 'क्यों', 'कहाँ',
  'हाँ', 'नहीं', 'चलो', 'आओ', 'देखो', 'सुनो', 'लिखो', 'भारत', 'हिंदी', 'भाषा', 'शब्द', 'संदेश',
];

const SPANISH_WORDS = [
  'hola', 'gracias', 'por', 'favor', 'buenos', 'dias', 'buenas', 'noches', 'como', 'estas',
  'estoy', 'bien', 'muy', 'amigo', 'casa', 'tiempo', 'trabajo', 'siempre', 'nunca', 'ahora',
  'manana', 'hoy', 'ayer', 'porque', 'donde', 'cuando', 'quien', 'todo', 'nada', 'mucho',
  'poco', 'grande', 'pequeno', 'nuevo', 'viejo', 'teclado', 'mensaje', 'idioma', 'voz', 'tema',
  'rapido', 'facil', 'bonito', 'perfecto', 'claro', 'vamos', 'quiero', 'puedo', 'tengo', 'para',
  'con', 'sin', 'sobre', 'entre', 'hasta', 'desde', 'adios', 'feliz', 'vida', 'amor', 'musica',
];

const FRENCH_WORDS = [
  'bonjour', 'merci', 'salut', 'bonsoir', 'comment', 'allez', 'vous', 'tres', 'bien', 'avec',
  'pour', 'dans', 'plus', 'tout', 'rien', 'mais', 'comme', 'nous', 'elle', 'sont', 'etre',
  'avoir', 'faire', 'dire', 'temps', 'jour', 'nuit', 'matin', 'demain', 'aujourd', 'hui',
  'maison', 'travail', 'clavier', 'theme', 'langue', 'voix', 'message', 'rapide', 'facile',
  'beau', 'magnifique', 'parfait', 'toujours', 'jamais', 'encore', 'aussi', 'monde', 'ami',
  'amour', 'musique', 'ecrire', 'lire', 'envoyer', 'partager', 'nouveau', 'petit', 'grand',
];

const GERMAN_WORDS = [
  'hallo', 'danke', 'bitte', 'guten', 'morgen', 'abend', 'nacht', 'wie', 'geht', 'sehr',
  'gut', 'nicht', 'auch', 'aber', 'oder', 'und', 'mit', 'von', 'fur', 'auf', 'das', 'der',
  'die', 'ein', 'eine', 'ich', 'du', 'wir', 'sie', 'sind', 'haben', 'werden', 'kann', 'will',
  'muss', 'zeit', 'tag', 'heute', 'morgen', 'haus', 'arbeit', 'freund', 'welt', 'tastatur',
  'design', 'sprache', 'stimme', 'nachricht', 'schnell', 'einfach', 'schon', 'immer', 'noch',
  'jetzt', 'hier', 'dort', 'alles', 'nichts', 'mehr', 'wenig', 'gross', 'klein', 'neu', 'gut',
];

const ARABIC_WORDS = [
  'مرحبا', 'شكرا', 'كيف', 'حالك', 'بخير', 'جدا', 'صباح', 'الخير', 'مساء', 'نعم', 'لا',
  'من', 'فضلك', 'صديقي', 'البيت', 'العمل', 'الوقت', 'اليوم', 'غدا', 'الان', 'دائما',
  'رسالة', 'لوحة', 'مفاتيح', 'لغة', 'صوت', 'سريع', 'جميل', 'ممتاز', 'حب', 'سلام', 'عالم',
  'salam', 'marhaba', 'shukran', 'habibi', 'sabah', 'masa', 'kifak', 'maktab', 'kalima',
];

const PORTUGUESE_WORDS = [
  'ola', 'obrigado', 'obrigada', 'bom', 'dia', 'boa', 'tarde', 'noite', 'como', 'voce',
  'esta', 'tudo', 'bem', 'muito', 'amigo', 'casa', 'trabalho', 'tempo', 'hoje', 'amanha',
  'agora', 'sempre', 'nunca', 'quero', 'posso', 'tenho', 'para', 'com', 'sem', 'mais',
  'menos', 'teclado', 'idioma', 'voz', 'tema', 'rapido', 'facil', 'lindo', 'perfeito',
  'mensagem', 'escrever', 'enviar', 'amor', 'vida', 'musica', 'mundo', 'feliz', 'novo',
];

const JAPANESE_ROMAJI_WORDS = [
  'konnichiwa', 'arigatou', 'ohayou', 'konbanwa', 'genki', 'desu', 'hai', 'iie', 'sumimasen',
  'onegai', 'shimasu', 'sayounara', 'mata', 'ashita', 'kyou', 'ima', 'jikan', 'tomodachi',
  'ie', 'shigoto', 'sugoi', 'kawaii', 'tanoshii', 'ureshii', 'yasashii', 'hayai', 'kotoba',
  'nihongo', 'koe', 'teema', 'messeeji', 'okuru', 'kaku', 'yomu', 'sekai', 'ongaku', 'ai',
];

export const LANGUAGES: Record<LanguageCode, LanguageDefinition> = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    speechLocale: 'en-US',
    layoutLabel: 'QWERTY',
    hintRow: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    rows: [
      ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
      ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
      ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
    ],
    shiftedRows: [
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
      ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
    ],
    words: ENGLISH_WORDS,
    bigrams: {
      hello: ['world', 'there', 'friend'],
      good: ['morning', 'night', 'work'],
      thank: ['you', 'so', 'much'],
      how: ['are', 'is', 'about'],
      on: ['my', 'the', 'time'],
      my: ['way', 'phone', 'keyboard'],
      custom: ['theme', 'font', 'keyboard'],
      glide: ['typing', 'trail', 'smooth'],
      voice: ['typing', 'input', 'search'],
      android: ['keyboard', 'app', 'system'],
    },
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी / Hinglish',
    speechLocale: 'hi-IN',
    layoutLabel: 'Devanagari',
    hintRow: ['१', '२', '३', '४', '५', '६', '७', '८', '९', '०'],
    rows: [
      ['ौ', 'ै', 'ा', 'ी', 'ू', 'ब', 'ह', 'ग', 'द', 'ज'],
      ['ो', 'े', '्', 'ि', 'ु', 'प', 'र', 'क', 'त', 'च'],
      ['ं', 'म', 'न', 'व', 'ल', 'स', 'य'],
    ],
    shiftedRows: [
      ['औ', 'ऐ', 'आ', 'ई', 'ऊ', 'भ', 'ङ', 'घ', 'ध', 'झ'],
      ['ओ', 'ए', 'अ', 'इ', 'उ', 'फ', 'ऱ', 'ख', 'थ', 'छ'],
      ['ँ', 'ण', 'ऩ', 'ळ', 'श', 'ष', 'ड'],
    ],
    words: HINDI_WORDS,
    bigrams: {
      नमस्ते: ['कैसे', 'आप', 'दोस्त'],
      namaste: ['kaise', 'aap', 'dost'],
      kaise: ['ho', 'aap', 'hain'],
      bahut: ['accha', 'dhanyawad', 'shukriya'],
    },
  },
  es: {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    speechLocale: 'es-ES',
    layoutLabel: 'QWERTY + Ñ',
    hintRow: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    rows: [
      ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
      ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ñ'],
      ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
    ],
    shiftedRows: [
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'],
      ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
    ],
    words: SPANISH_WORDS,
    bigrams: {
      hola: ['como', 'amigo', 'buenos'],
      buenos: ['dias', 'amigos', 'noches'],
      por: ['favor', 'que', 'eso'],
      muchas: ['gracias', 'veces'],
    },
  },
  fr: {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    speechLocale: 'fr-FR',
    layoutLabel: 'AZERTY',
    hintRow: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    rows: [
      ['a', 'z', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
      ['q', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm'],
      ['w', 'x', 'c', 'v', 'b', 'n', 'é'],
    ],
    shiftedRows: [
      ['A', 'Z', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['Q', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M'],
      ['W', 'X', 'C', 'V', 'B', 'N', 'É'],
    ],
    words: FRENCH_WORDS,
    bigrams: {
      bonjour: ['comment', 'tout', 'merci'],
      merci: ['beaucoup', 'pour', 'bien'],
      tres: ['bien', 'beau', 'rapide'],
    },
  },
  de: {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    speechLocale: 'de-DE',
    layoutLabel: 'QWERTZ',
    hintRow: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    rows: [
      ['q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p', 'ü'],
      ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ö', 'ä'],
      ['y', 'x', 'c', 'v', 'b', 'n', 'm'],
    ],
    shiftedRows: [
      ['Q', 'W', 'E', 'R', 'T', 'Z', 'U', 'I', 'O', 'P', 'Ü'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ö', 'Ä'],
      ['Y', 'X', 'C', 'V', 'B', 'N', 'M'],
    ],
    words: GERMAN_WORDS,
    bigrams: {
      guten: ['morgen', 'abend', 'tag'],
      wie: ['geht', 'immer', 'bitte'],
      vielen: ['dank', 'danke'],
    },
  },
  ar: {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    speechLocale: 'ar-SA',
    layoutLabel: 'Arabic RTL',
    rtl: true,
    hintRow: ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '٠'],
    rows: [
      ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح'],
      ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك'],
      ['ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز'],
    ],
    shiftedRows: [
      ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح'],
      ['ش', 'س', 'ي', 'ب', 'ل', 'أ', 'ت', 'ن', 'م', 'ك'],
      ['ئ', 'ء', 'ؤ', 'ر', 'لأ', 'آ', 'ة', 'و', 'ظ'],
    ],
    words: ARABIC_WORDS,
    bigrams: {
      صباح: ['الخير', 'العمل'],
      مساء: ['الخير', 'السلام'],
      كيف: ['حالك', 'اليوم'],
    },
  },
  pt: {
    code: 'pt',
    name: 'Portuguese',
    nativeName: 'Português',
    speechLocale: 'pt-BR',
    layoutLabel: 'QWERTY + Ç',
    hintRow: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    rows: [
      ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
      ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ç'],
      ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
    ],
    shiftedRows: [
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ç'],
      ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
    ],
    words: PORTUGUESE_WORDS,
    bigrams: {
      bom: ['dia', 'trabalho', 'amigo'],
      boa: ['noite', 'tarde'],
      tudo: ['bem', 'certo', 'novo'],
    },
  },
  ja: {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語 (Romaji)',
    speechLocale: 'ja-JP',
    layoutLabel: 'Romaji',
    hintRow: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    rows: [
      ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
      ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
      ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
    ],
    shiftedRows: [
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
      ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
    ],
    words: JAPANESE_ROMAJI_WORDS,
    bigrams: {
      konnichiwa: ['genki', 'desu', 'tomodachi'],
      arigatou: ['gozaimasu', 'ashita'],
      onegai: ['shimasu'],
    },
  },
};

export const LANGUAGE_LIST: LanguageDefinition[] = Object.values(LANGUAGES);
