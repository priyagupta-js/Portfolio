"use client";
// The chat window itself: header, messages, suggestion chips, input.
// All behaviour (state, answers, positioning) lives in ChatWidget.
import { forwardRef, useEffect, useRef, useState } from "react";
import { ArrowUp, Minus } from "lucide-react";
import { SITE } from "@/data/site";
import { CHAT } from "@/data/chat";
import { MAX_MESSAGE_CHARS } from "@/lib/chatApi";

const ChatPanel = forwardRef(function ChatPanel(
  { inputRef, state, messages, suggestions, onAsk, onMinimise },
  ref,
) {
  const [value, setValue] = useState("");
  const bodyRef = useRef(null);

  // Keep the newest message in view.
  useEffect(() => {
    const body = bodyRef.current;
    body.scrollTop = body.scrollHeight;
  }, [messages]);

  const submit = (e) => {
    e.preventDefault();
    const v = value.trim();
    if (!v) return;
    onAsk(v);
    setValue("");
  };

  const className = ["chat", state === "floating" && "floating", state === "hidden" && "hidden"].filter(Boolean).join(" ");

  return (
    <div className={className} ref={ref} aria-label={CHAT.title}>
      <div className="chat-head">
        <div className="avatar">{SITE.initials}</div>
        <div>
          <strong>{CHAT.title}</strong>
        </div>
        <button
          className="icon-btn"
          onClick={onMinimise}
          aria-label={state === "floating" ? CHAT.minimiseFloatingLabel : CHAT.minimiseLabel}
        >
          <Minus aria-hidden="true" />
        </button>
      </div>

      <div className="chat-body" ref={bodyRef} aria-live="polite">
        {messages.map((m) => <Message key={m.id} msg={m} />)}
      </div>

      <div className="chips">
        {suggestions.map((q) => (
          <button key={q} type="button" className="chip" onClick={() => onAsk(q)}>{q}</button>
        ))}
      </div>

      <form className="chat-form" onSubmit={submit}>
        <label htmlFor="chatIn" className="sr">{CHAT.inputLabel}</label>
        <input
          id="chatIn"
          ref={inputRef}
          autoComplete="off"
          maxLength={MAX_MESSAGE_CHARS}
          placeholder={CHAT.placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button aria-label={CHAT.sendLabel}><ArrowUp aria-hidden="true" /></button>
      </form>
    </div>
  );
});

function Message({ msg }) {
  if (msg.typing) {
    return <div className="msg bot"><span className="typing"><b /><b /><b /></span></div>;
  }
  if (msg.fallback) {
    return (
      <div className="msg bot">
        {CHAT.fallback.before}
        <a href={CHAT.fallback.linkHref} style={{ color: "var(--iris)" }}>{CHAT.fallback.linkText}</a>
        {CHAT.fallback.after}
      </div>
    );
  }
  return (
    <div className={`msg ${msg.who}`}>
      {msg.text}
      {msg.sources && (
        <div className="src">
          {msg.sources.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        </div>
      )}
    </div>
  );
}

export default ChatPanel;
