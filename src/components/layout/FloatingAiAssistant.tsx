'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Send, User, X } from 'lucide-react';
import { askAssistant, getAiHistory } from '@/features/ai/actions';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export default function FloatingAiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasLoadedHistory, setHasLoadedHistory] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (!isOpen || hasLoadedHistory) return;

    let cancelled = false;
    getAiHistory()
      .then((history) => {
        if (cancelled) return;
        const loadedMessages = [...history]
          .reverse()
          .flatMap((item) => [
            { role: 'user' as const, content: item.query },
            { role: 'assistant' as const, content: item.response },
          ]);
        setMessages(loadedMessages);
        setHasLoadedHistory(true);
      })
      .catch(() => setHasLoadedHistory(true));

    return () => {
      cancelled = true;
    };
  }, [hasLoadedHistory, isOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = input.trim();
    if (!query || isLoading) return;

    setInput('');
    setMessages((current) => [...current, { role: 'user', content: query }]);
    setIsLoading(true);

    try {
      const response = await askAssistant(query);
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: response.success
            ? response.text || "L'assistant IA n'a pas renvoye de contenu."
            : response.error || "L'assistant IA n'a pas pu repondre.",
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: "L'assistant IA n'a pas pu repondre." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.section
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-24 right-4 z-50 flex h-[min(620px,calc(100vh-8rem))] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-gray-200 dark:border-white/10 bg-[#0d0d14] shadow-2xl shadow-black/40"
          >
            <header className="flex items-center justify-between border-b border-gray-200 dark:border-white/10 bg-white/[0.03] px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white">
                  <img src="/chatbot-logo.png" alt="Assistant IA" className="h-10 w-10 object-contain" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Assistant IA</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Copilote TOTAL-CORE</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Fermer l'assistant IA"
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {messages.length === 0 && !isLoading ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-white">
                    <img src="/chatbot-logo.png" alt="" className="h-16 w-16 object-contain" />
                  </div>
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white">Besoin d'aide ?</h3>
                  <p className="mt-2 max-w-64 text-sm text-gray-500 dark:text-gray-400">
                    Posez une question sur les produits, clients, ventes, stocks ou documents ERP.
                  </p>
                </div>
              ) : (
                messages.map((message, index) => (
                  <div
                    key={`${message.role}-${index}`}
                    className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.role === 'assistant' && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
                        <img src="/chatbot-logo.png" alt="" className="h-7 w-7 object-contain" />
                      </div>
                    )}
                    <div
                      className={`max-w-[78%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                        message.role === 'user'
                          ? 'rounded-tr-sm bg-indigo-600 text-white'
                          : 'rounded-tl-sm border border-gray-200 dark:border-white/10 bg-white/[0.06] text-gray-100'
                      }`}
                    >
                      {message.content}
                    </div>
                    {message.role === 'user' && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                ))
              )}

              {isLoading && (
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
                    <img src="/chatbot-logo.png" alt="" className="h-7 w-7 object-contain" />
                  </div>
                  <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-gray-200 dark:border-white/10 bg-white/[0.06] px-3 py-2 text-sm text-gray-300">
                    <Loader2 className="h-4 w-4 animate-spin text-yellow-400" />
                    Traitement...
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form onSubmit={handleSubmit} className="border-t border-gray-200 dark:border-white/10 bg-white/[0.03] p-3">
              <div className="flex items-center gap-2 rounded-xl border border-gray-200 dark:border-white/10 bg-black/20 p-1">
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  disabled={isLoading}
                  placeholder="Ecrire un message..."
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  aria-label="Envoyer"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-400 text-black transition hover:bg-yellow-300 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.98 }}
        aria-label="Ouvrir l'assistant IA"
        className="fixed bottom-5 right-5 z-50 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-yellow-300/70 bg-white shadow-2xl shadow-black/30 ring-4 ring-yellow-400/20"
      >
        <img src="/chatbot-logo.png" alt="" className="h-14 w-14 object-contain" />
      </motion.button>
    </>
  );
}
