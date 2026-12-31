import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { LANGUAGES, LANGUAGE_LIST } from '../data/languages';
import type { KeyboardConfig, LanguageCode } from '../types/keyboard';

interface DictionaryPanelProps {
  config: KeyboardConfig;
  onChange: (patch: Partial<KeyboardConfig>) => void;
}

export const DictionaryPanel: React.FC<DictionaryPanelProps> = ({ config, onChange }) => {
  const [search, setSearch] = useState('');
  const [newWord, setNewWord] = useState('');
  const [newShortcut, setNewShortcut] = useState('');
  const [newLang, setNewLang] = useState<LanguageCode>(config.primaryLanguage);

  const toggleLanguage = (code: LanguageCode) => {
    const exists = config.enabledLanguages.includes(code);
    let next: LanguageCode[];
    if (exists) {
      if (config.enabledLanguages.length <= 1) return;
      next = config.enabledLanguages.filter((l) => l !== code);
    } else {
      next = [...config.enabledLanguages, code];
    }
    const nextPrimary = next.includes(config.primaryLanguage) ? config.primaryLanguage : next[0];
    onChange({ enabledLanguages: next, primaryLanguage: nextPrimary });
  };

  const addCustomWord = (e: React.FormEvent) => {
    e.preventDefault();
    const w = newWord.trim();
    if (!w) return;
    const sc = newShortcut.trim() || undefined;
    const item = {
      id: `cw-${Date.now()}`,
      word: w,
      shortcut: sc,
      language: newLang,
      createdAt: Date.now(),
    };
    onChange({ customWords: [item, ...config.customWords] });
    setNewWord('');
    setNewShortcut('');
  };

  const removeCustomWord = (id: string) => {
    onChange({ customWords: config.customWords.filter((cw) => cw.id !== id) });
  };

  const activeDef = LANGUAGES[config.primaryLanguage] ?? LANGUAGES.en;
  const filteredWords = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base = activeDef.words;
    if (!q) return base.slice(0, 48);
    return base.filter((w) => w.toLowerCase().includes(q)).slice(0, 60);
  }, [activeDef.words, search]);

  return (
    <div className="space-y-8">
      {/* Multilingual Layouts & Voice Locales */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Multilingual Keyboards &amp; Voice
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enable multiple languages for simultaneous glide matching, suggestions, and Android IME subtypes.
          </p>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 overflow-hidden">
          {LANGUAGE_LIST.map((lang) => {
            const enabled = config.enabledLanguages.includes(lang.code);
            const isPrimary = config.primaryLanguage === lang.code;
            return (
              <div
                key={lang.code}
                className="flex items-center justify-between gap-3 px-4 py-3 min-h-[56px]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-slate-100">
                    <span className="truncate">{lang.name}</span>
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400 truncate">
                      {lang.nativeName}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-tech">
                    {lang.layoutLabel} · {lang.speechLocale} · {lang.words.length} words
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {enabled && (
                    <button
                      type="button"
                      onClick={() => onChange({ primaryLanguage: lang.code })}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                        isPrimary
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isPrimary ? 'Active' : 'Use Now'}
                    </button>
                  )}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => toggleLanguage(lang.code)}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                      enabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
                        enabled ? 'translate-x-[18px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Custom Words & Shortcuts */}
      <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Personal Dictionary &amp; Shortcuts
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Shortcuts expand automatically when you tap Space (try typing <span className="font-mono-tech">omw</span> then Space).
          </p>
        </div>

        <form onSubmit={addCustomWord} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input
            type="text"
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
            placeholder="Word or phrase (e.g., On my way!)"
            className="sm:col-span-5 h-10 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
          <input
            type="text"
            value={newShortcut}
            onChange={(e) => setNewShortcut(e.target.value)}
            placeholder="Shortcut (optional)"
            className="sm:col-span-3 h-10 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
          <select
            value={newLang}
            onChange={(e) => setNewLang(e.target.value as LanguageCode)}
            className="sm:col-span-2 h-10 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none"
          >
            {LANGUAGE_LIST.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={!newWord.trim()}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1 h-10 px-3 text-xs font-medium rounded-lg bg-slate-900 dark:bg-blue-600 text-white disabled:opacity-40 hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </form>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60">
          {config.customWords.length === 0 ? (
            <p className="px-4 py-6 text-xs text-center text-slate-500">
              No custom entries yet. Add a word or shortcut above.
            </p>
          ) : (
            config.customWords.map((cw) => (
              <div key={cw.id} className="flex items-center justify-between gap-3 px-4 py-2.5 min-h-[46px]">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-slate-900 dark:text-slate-100 truncate">
                    {cw.word}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {LANGUAGES[cw.language]?.name ?? cw.language}
                    {cw.shortcut ? ` · Shortcut: ${cw.shortcut}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeCustomWord(cw.id)}
                  className="p-2 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                  aria-label={`Remove ${cw.word}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Active Dictionary Explorer */}
      <section className="space-y-3 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {activeDef.name} Dictionary Sample
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeDef.words.length} built-in glide &amp; prediction entries bundled into <span className="font-mono-tech">dictionaries.json</span>.
            </p>
          </div>
          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter words..."
              className="w-full h-9 pl-8 pr-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-1">
          {filteredWords.map((word) => (
            <span key={word} className="font-medium">
              {word}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
};
