import { useEffect, useRef, useState } from "react";
import { api } from "../api";

export default function ChatWindow({ chatId, onMessageSent }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [regenOpen, setRegenOpen] = useState(false);
  const [regenNote, setRegenNote] = useState("");
  const [regenerating, setRegenerating] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!chatId) {
      setMessages([]);
      return;
    }
    api.getMessages(chatId).then(setMessages).catch(() => setMessages([]));
  }, [chatId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Closing the feedback box whenever the chat changes, so it doesn't linger
  // and get submitted against the wrong conversation.
  useEffect(() => {
    setRegenOpen(false);
    setRegenNote("");
  }, [chatId]);

  const send = async () => {
    const content = draft.trim();
    if (!content || !chatId || sending) return;

    setSending(true);
    setError(null);
    setMessages((m) => [...m, { role: "user", content }]);
    setDraft("");

    try {
      const { reply } = await api.sendMessage(chatId, content);
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
      onMessageSent?.({ reply, userMessage: content });
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const regenerate = async () => {
    if (!chatId || regenerating) return;

    setRegenerating(true);
    setError(null);

    try {
      const { reply } = await api.regenerate(chatId, regenNote.trim());
      let lastUserContent = "";
      setMessages((m) => {
        const next = [...m];
        const lastUser = [...next].reverse().find((msg) => msg.role === "user");
        if (lastUser) lastUserContent = lastUser.content;
        if (next.length && next[next.length - 1].role === "assistant") {
          next[next.length - 1] = { role: "assistant", content: reply };
        } else {
          next.push({ role: "assistant", content: reply });
        }
        return next;
      });
      onMessageSent?.({ reply, userMessage: lastUserContent });
      setRegenNote("");
      setRegenOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setRegenerating(false);
    }
  };

  const lastIsAssistant = messages.length > 0 && messages[messages.length - 1].role === "assistant";

  if (!chatId) {
    return (
      <div className="chat-window chat-empty-state">
        <p>Start a new chat to talk with Haru.</p>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`}>
            {m.content}
          </div>
        ))}
        {sending && <div className="bubble assistant typing">...</div>}
        <div ref={bottomRef} />
      </div>

      {lastIsAssistant && !sending && (
        <div className="regenerate-row">
          {!regenOpen ? (
            <button
              className="regenerate-toggle"
              onClick={() => setRegenOpen(true)}
              disabled={regenerating}
            >
              ↻ That felt out of character
            </button>
          ) : (
            <div className="regenerate-panel">
              <textarea
                value={regenNote}
                onChange={(e) => setRegenNote(e.target.value)}
                placeholder="Optional: what felt off? (leave blank to just retry)"
                rows={2}
                disabled={regenerating}
              />
              <div className="regenerate-actions">
                <button onClick={regenerate} disabled={regenerating}>
                  {regenerating ? "Regenerating..." : "Regenerate"}
                </button>
                <button
                  type="button"
                  className="regenerate-cancel"
                  onClick={() => {
                    setRegenOpen(false);
                    setRegenNote("");
                  }}
                  disabled={regenerating}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {error && <div className="chat-error">{error}</div>}

      <div className="chat-input-row">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder="Say something to Haru..."
          rows={1}
        />
        <button onClick={send} disabled={sending || !draft.trim()}>
          Send
        </button>
      </div>
    </div>
  );
}
