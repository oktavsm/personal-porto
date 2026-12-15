import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { chatSuggestions, getLocalPortfolioAnswer, type SuggestedLink } from "../../data/portfolioKnowledge";
import { useStage } from "../engine/StageContext";
import { gsap } from "../motion/gsap";
import { durationScale } from "../motion/reducedMotion";
import { EASE } from "../motion/tokens";
import { Magnetic } from "../ui/Magnetic";
import styles from "./ChatButton.module.css";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  content: string;
  links?: SuggestedLink[];
};

type WebhookResponse = {
  answer?: string;
  suggestedLinks?: SuggestedLink[];
};

const webhookUrl = import.meta.env.VITE_PORTFOLIO_CHAT_WEBHOOK_URL as string | undefined;

function createSessionId() {
  try {
    const existing = window.localStorage.getItem("portfolio-chat-session");
    if (existing) return existing;
    const next = crypto.randomUUID();
    window.localStorage.setItem("portfolio-chat-session", next);
    return next;
  } catch {
    return crypto.randomUUID();
  }
}

export function ChatButton() {
  const location = useLocation();
  const { menuOpen, loaderActive } = useStage();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi, I can help you explore Okta's portfolio. Ask about projects, Android work, TELADAN, core server, resume, or where to go next.",
      links: [
        { label: "Projects", href: "/projects" },
        { label: "Lead Self", href: "/lead-self" },
      ],
    },
  ]);

  const sessionIdRef = useRef<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  useEffect(() => {
    if (!isOpen) return undefined;

    if (panelRef.current) {
      gsap.fromTo(
        panelRef.current,
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.38 * durationScale(), ease: EASE.in },
      );
    }

    inputRef.current?.focus();

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        fabRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen]);

  if (menuOpen || loaderActive) return null;

  async function askPortfolio(message: string): Promise<WebhookResponse> {
    if (!webhookUrl) return getLocalPortfolioAnswer(message);
    sessionIdRef.current ??= createSessionId();

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: sessionIdRef.current,
        message,
        pageContext: `${location.pathname}${location.hash}`,
        visitorType: "unknown",
      }),
    });

    if (!response.ok) throw new Error("Portfolio chat webhook failed");
    return response.json() as Promise<WebhookResponse>;
  }

  async function handleSubmit(event?: FormEvent<HTMLFormElement>, quickPrompt?: string) {
    event?.preventDefault();
    const message = (quickPrompt ?? input).trim();
    if (!message || isSending) return;

    setInput("");
    setIsSending(true);
    setMessages((curr) => [...curr, { id: crypto.randomUUID(), role: "user", content: message }]);

    try {
      const response = await askPortfolio(message);
      setMessages((curr) => [
        ...curr,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            response.answer ??
            "I could not find a grounded answer yet. Try asking about Okta's projects, mission, resume, or Lead Self journey.",
          links: response.suggestedLinks,
        },
      ]);
    } catch {
      const fallback = getLocalPortfolioAnswer(message);
      setMessages((curr) => [
        ...curr,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `The live AI workflow is temporarily unavailable, so I answered from the local portfolio context. ${fallback.answer}`,
          links: fallback.suggestedLinks,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className={styles.wrap} data-no-swipe>
      {isOpen ? (
        <div
          ref={panelRef}
          id="xp-chat-panel"
          className={styles.panel}
          role="dialog"
          aria-label="Ask about Okta's portfolio"
          data-no-swipe
        >
          <div className={styles.head}>
            <div>
              <span className={styles.headTitle}>Ask my portfolio</span>
              <span className={styles.headSub}>{webhookUrl ? "Portfolio guide" : "Preview guide"}</span>
            </div>
            <button
              type="button"
              className={styles.closeBtn}
              aria-label="Close portfolio chat"
              onClick={() => {
                setIsOpen(false);
                fabRef.current?.focus();
              }}
            >
              ×
            </button>
          </div>

          <div className={styles.messages}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={[styles.msg, msg.role === "user" ? styles.msgUser : styles.msgAssistant].join(" ")}
              >
                <div>{msg.content}</div>
                {msg.links?.length ? (
                  <div className={styles.msgLinks}>
                    {msg.links.map((link) =>
                      link.href.startsWith("http") ? (
                        <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                          {link.label}
                        </a>
                      ) : (
                        <Link key={link.href} to={link.href} onClick={() => setIsOpen(false)}>
                          {link.label}
                        </Link>
                      ),
                    )}
                  </div>
                ) : null}
              </div>
            ))}
            {isSending ? (
              <div className={[styles.msg, styles.msgAssistant].join(" ")}>Thinking with portfolio context...</div>
            ) : null}
            <div ref={messagesEndRef} />
          </div>

          <div className={styles.suggestions}>
            {chatSuggestions.slice(0, 3).map((suggestion) => (
              <button type="button" key={suggestion} onClick={() => void handleSubmit(undefined, suggestion)}>
                {suggestion}
              </button>
            ))}
          </div>

          <form className={styles.form} onSubmit={(e) => void handleSubmit(e)}>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={260}
              placeholder="Which project used on-device ML?"
              aria-label="Ask about Okta"
            />
            <button type="submit" disabled={isSending || !input.trim()}>
              Send
            </button>
          </form>
        </div>
      ) : null}

      <Magnetic radius={55} strength={0.25} max={10}>
        <button
          ref={fabRef}
          type="button"
          className={styles.fab}
          aria-expanded={isOpen}
          aria-controls="xp-chat-panel"
          data-cursor="Ask"
          onClick={() => setIsOpen((v) => !v)}
        >
          <span className={styles.fabLabelLong}>Ask about my work</span>
          <span className={styles.fabLabelShort}>Ask</span>
        </button>
      </Magnetic>
    </div>
  );
}
