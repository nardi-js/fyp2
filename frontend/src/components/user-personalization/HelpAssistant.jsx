import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send, Sparkles, X } from "lucide-react";
import { helpService } from "../../services";

const QUICK_PROMPTS = [
  "How do I start a mission?",
  "Where can I see my XP and level?",
  "How do job recommendations work?",
  "How do I update my profile?",
];

const INITIAL_MESSAGE = {
  role: "assistant",
  content:
    "Hi! I'm the Larvra Learning helper. Ask me about Skills, Missions, Jobs, Profile, or Settings.",
};

const trimHistory = (messages, max = 20) => {
  if (messages.length <= max) return messages;
  return messages.slice(messages.length - max);
};

const HelpAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const canSend = input.trim().length > 0 && !isSending;

  const quickPrompts = useMemo(() => QUICK_PROMPTS, []);

  useEffect(() => {
    if (!isOpen) return;
    const container = scrollRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const history = messages;
    const nextMessages = trimHistory([
      ...messages,
      { role: "user", content: trimmed },
    ]);

    setMessages(nextMessages);
    setInput("");
    setIsSending(true);

    try {
      const response = await helpService.sendMessage({
        message: trimmed,
        history,
      });
      const replyText =
        response?.reply ||
        "I couldn't generate a response right now. Please try again.";

      setMessages((prev) =>
        trimHistory([...prev, { role: "assistant", content: replyText }])
      );
    } catch (error) {
      setMessages((prev) =>
        trimHistory([
          ...prev,
          {
            role: "assistant",
            content:
              "Sorry, I ran into an issue while answering. Please try again.",
          },
        ])
      );
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (canSend) {
        handleSend(input);
      }
    }
  };

  const handlePromptClick = (prompt) => {
    handleSend(prompt);
  };

  return (
    <>
      <motion.button
        onClick={() => setIsOpen((open) => !open)}
        className="fixed bottom-24 right-6 sm:bottom-6 sm:right-24 z-50 w-14 h-14 bg-gradient-to-br from-emerald-500 to-sky-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/40 hover:scale-110 transition-transform"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.96 }}
        aria-label="Open help assistant"
      >
        <MessageCircle className="w-6 h-6 text-white" />
        {!isOpen && (
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-white/50"
            animate={{ scale: [1, 1.3, 1], opacity: [1, 0, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-40 right-6 sm:bottom-24 sm:right-24 z-50 w-[90vw] max-w-sm bg-white/95 backdrop-blur-lg border border-emerald-200/70 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-emerald-500 to-sky-500 text-white">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Larvra Help Assistant</p>
                  <p className="text-xs text-white/80">Ask me anything about the app</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:text-white/80"
                aria-label="Close help assistant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              ref={scrollRef}
              className="max-h-72 overflow-y-auto px-4 py-3 space-y-3 bg-gradient-to-b from-white via-slate-50 to-white"
            >
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`px-3 py-2 rounded-2xl text-sm leading-relaxed shadow-sm max-w-[85%] ${
                      message.role === "user"
                        ? "bg-gradient-to-r from-sky-500 to-emerald-500 text-white"
                        : "bg-white border border-slate-200 text-slate-700"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              {isSending && (
                <div className="flex justify-start">
                  <div className="px-3 py-2 rounded-2xl text-sm bg-white border border-slate-200 text-slate-500">
                    Typing...
                  </div>
                </div>
              )}
            </div>

            {messages.length <= 2 && (
              <div className="px-4 py-3 border-t border-slate-200 bg-white">
                <p className="text-xs text-slate-500 mb-2">Quick questions</p>
                <div className="flex flex-wrap gap-2">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => handlePromptClick(prompt)}
                      className="px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full hover:bg-emerald-100 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-slate-200 bg-white px-3 py-3">
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  rows={2}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about skills, missions, jobs..."
                  className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                />
                <button
                  onClick={() => handleSend(input)}
                  disabled={!canSend}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    canSend
                      ? "bg-gradient-to-r from-emerald-500 to-sky-500 text-white shadow-lg"
                      : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Tip: Press Enter to send, Shift + Enter for a new line.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default HelpAssistant;
